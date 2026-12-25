import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import { buildCalendar } from './calendar.ts';
import {
  getBotUsername,
  getLinkedChats,
  isTelegramConfigured,
  linkChatsFromUpdates,
  sendTelegram,
  unlinkChat,
} from './telegram.ts';
import {
  addDaysToDate,
  adminCancel,
  adminCreateBooking,
  adminMarkPaid,
  countAttempt,
  getTodayChicagoDate,
  isValidDateStr,
  listBookings,
  getActiveContent,
  getService,
  type ServiceId,
} from '../lib/bookingStore.ts';
import { getSiteContent, savePhoto, updateSiteContent } from './content.ts';

/**
 * Admin panel API. Enabled when ADMIN_PASSWORD (at least 8 characters) is set.
 * Login returns a signed token valid for 12 hours; changing the password
 * signs everyone out.
 */

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;
const FAILED_LOGIN_WINDOW_SECONDS = 15 * 60;

function getPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value && value.length >= 8 ? value : null;
}

export function isAdminEnabled(): boolean {
  return getPassword() !== null;
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

function signingKey(password: string): Buffer {
  return sha256(`996-admin-token:${password}`);
}

function sign(payload: string, password: string): string {
  return createHmac('sha256', signingKey(password)).update(payload).digest('base64url');
}

function createToken(password: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ exp: expiresAt })).toString('base64url');
  return { token: `${payload}.${sign(payload, password)}`, expiresAt };
}

function verifyToken(token: string, password: string): boolean {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = Buffer.from(sign(payload, password));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number };
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

/** Secret part of the calendar feed URL (changes when the password changes). */
function calendarToken(password: string): string {
  return createHmac('sha256', signingKey(password)).update('calendar-feed').digest('base64url').slice(0, 32);
}

function siteOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//.test(configured)) return configured.replace(/\/+$/, '');
  const proto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0] || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0] || req.headers.host;
  return `${proto}://${host}`;
}

function clientIp(req: Request): string {
  const forwarded = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim();
  return forwarded || req.socket.remoteAddress || 'unknown';
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const password = getPassword();
  if (!password) {
    res.status(503).json({ error: 'ADMIN_DISABLED' });
    return;
  }
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || !verifyToken(token, password)) {
    res.status(401).json({ error: 'UNAUTHORIZED' });
    return;
  }
  next();
}

function slotParams(body: unknown): { date: string; time: string } | null {
  const { date, time } = (body ?? {}) as { date?: unknown; time?: unknown };
  if (typeof date !== 'string' || typeof time !== 'string') return null;
  if (!isValidDateStr(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  return { date, time };
}

export function registerAdminRoutes(app: Express): void {
  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    next();
  });

  app.get('/api/admin/status', (_req, res) => {
    res.json({ enabled: isAdminEnabled() });
  });

  app.post('/api/admin/login', async (req, res) => {
    const password = getPassword();
    if (!password) {
      res.status(503).json({ error: 'ADMIN_DISABLED' });
      return;
    }
    // Every attempt counts, so a locked-out client cannot keep guessing.
    try {
      const attempts = await countAttempt(`adminlogin:${clientIp(req)}`, FAILED_LOGIN_WINDOW_SECONDS);
      if (attempts > MAX_LOGIN_ATTEMPTS) {
        res.status(429).json({ error: 'TOO_MANY_ATTEMPTS' });
        return;
      }
    } catch (err) {
      console.error('Login attempt counter error:', err);
    }
    const given = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!timingSafeEqual(sha256(given.trim()), sha256(password))) {
      res.status(401).json({ error: 'WRONG_PASSWORD' });
      return;
    }
    res.json(createToken(password));
  });

  // Telegram notifications: status, linking chats, test message.
  app.get('/api/admin/telegram', requireAdmin, async (_req, res) => {
    if (!isTelegramConfigured()) {
      res.json({ configured: false, chats: [] });
      return;
    }
    const [username, chats] = await Promise.all([getBotUsername(), getLinkedChats().catch(() => [])]);
    res.json({ configured: true, botUsername: username, tokenValid: username !== null, chats });
  });

  app.post('/api/admin/telegram/link', requireAdmin, async (_req, res) => {
    try {
      const added = await linkChatsFromUpdates();
      res.json({ added, chats: await getLinkedChats() });
    } catch (err) {
      console.error('Telegram link error:', err);
      res.status(502).json({ error: 'TELEGRAM_ERROR' });
    }
  });

  app.post('/api/admin/telegram/test', requireAdmin, async (_req, res) => {
    const sent = await sendTelegram('🔔 Тестовое уведомление 996 Barbershop. Всё работает!');
    res.json({ sent });
  });

  app.post('/api/admin/telegram/unlink', requireAdmin, async (req, res) => {
    const id = Number(req.body?.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    await unlinkChat(id);
    res.json({ chats: await getLinkedChats() });
  });

  // Site content editor (services, hours, announcement, master, gallery).
  app.get('/api/admin/content', requireAdmin, async (_req, res) => {
    res.json(await getSiteContent());
  });

  app.put('/api/admin/content', requireAdmin, async (req, res) => {
    try {
      res.json(await updateSiteContent(req.body));
    } catch (err) {
      console.error('Content save error:', err);
      res.status(500).json({ error: 'SAVE_FAILED' });
    }
  });

  app.post('/api/admin/media', requireAdmin, async (req, res) => {
    try {
      const result = await savePhoto(req.body);
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.status(201).json({ src: result.src });
    } catch (err) {
      console.error('Photo upload error:', err);
      res.status(500).json({ error: 'UPLOAD_FAILED' });
    }
  });

  // Calendar subscription link, shown in the admin panel.
  app.get('/api/admin/calendar', requireAdmin, (req, res) => {
    const password = getPassword() as string;
    res.json({ url: `${siteOrigin(req)}/api/calendar/${calendarToken(password)}.ics` });
  });

  app.get('/api/admin/bookings', requireAdmin, async (req, res) => {
    const from =
      typeof req.query.from === 'string' && isValidDateStr(req.query.from)
        ? req.query.from
        : getTodayChicagoDate();
    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 31);
    try {
      res.json({
        today: getTodayChicagoDate(),
        services: getActiveContent().services.map((s) => ({
          id: s.id,
          name: getService(s.id)?.names.ru ?? s.id,
          price: s.price,
          hidden: Boolean(s.hidden),
        })),
        days: await listBookings(from, days),
      });
    } catch (err) {
      console.error('Admin list error:', err);
      res.status(500).json({ error: 'LOAD_FAILED' });
    }
  });

  app.post('/api/admin/bookings', requireAdmin, async (req, res) => {
    const slot = slotParams(req.body);
    if (!slot) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const { blocked, serviceId, clientName, clientPhone } = req.body ?? {};
    const result = await adminCreateBooking({
      ...slot,
      blocked: blocked === true,
      serviceId: typeof serviceId === 'string' && getService(serviceId) ? (serviceId as ServiceId) : undefined,
      clientName: typeof clientName === 'string' ? clientName : '',
      clientPhone: typeof clientPhone === 'string' ? clientPhone : '',
    });
    if (!result.ok) {
      res.status(result.errorCode === 'SLOT_UNAVAILABLE' ? 409 : 400).json({ error: result.errorCode });
      return;
    }
    res.status(201).json({ booking: result.booking });
  });

  app.post('/api/admin/bookings/:id/paid', requireAdmin, async (req, res) => {
    const slot = slotParams(req.body);
    const via = req.body?.via === 'zelle' ? 'zelle' : 'cash';
    if (!slot) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const booking = await adminMarkPaid(slot.date, slot.time, String(req.params.id), via);
    if (!booking) {
      res.status(404).json({ error: 'NOT_FOUND' });
      return;
    }
    res.json({ booking });
  });

  app.post('/api/admin/bookings/:id/cancel', requireAdmin, async (req, res) => {
    const slot = slotParams(req.body);
    if (!slot) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const removed = await adminCancel(slot.date, slot.time, String(req.params.id));
    if (!removed) {
      res.status(404).json({ error: 'NOT_FOUND' });
      return;
    }
    res.json({ ok: true });
  });

  // Calendar feed (iPhone / Google Calendar subscription): bookings from a week ago to 2 months ahead.
  app.get('/api/calendar/:file', async (req, res) => {
    const password = getPassword();
    const given = String(req.params.file || '').replace(/\.ics$/, '');
    const expected = password ? calendarToken(password) : '';
    if (
      !password ||
      given.length !== expected.length ||
      !timingSafeEqual(Buffer.from(given), Buffer.from(expected))
    ) {
      res.status(404).send('Not found');
      return;
    }
    try {
      const from = addDaysToDate(getTodayChicagoDate(), -7);
      const bookings = [
        ...(await listBookings(from, 31)),
        ...(await listBookings(addDaysToDate(from, 31), 31)),
      ].flatMap((d) => d.bookings);
      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.setHeader('Content-Disposition', 'inline; filename="996-barbershop.ics"');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex');
      res.send(buildCalendar(bookings, siteOrigin(req)));
    } catch (err) {
      console.error('Calendar feed error:', err);
      res.status(500).send('Calendar is unavailable');
    }
  });
}
