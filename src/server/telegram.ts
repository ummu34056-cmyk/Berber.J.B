import { getSetting, setSetting, SERVICES, type BookingRecord } from '../lib/bookingStore.ts';

/**
 * Booking notifications through a Telegram bot.
 *
 * TELEGRAM_BOT_TOKEN: the token @BotFather gives for the bot.
 * Chats are linked from the admin panel (the owner presses Start in the bot,
 * then "Подключить" in the panel); TELEGRAM_CHAT_ID (comma-separated) can
 * also list chat ids directly.
 */

const API = 'https://api.telegram.org';
const CHATS_SETTING = 'telegram:chats';

export interface LinkedChat {
  id: number;
  name: string;
}

function getToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  return token && /^\d+:[A-Za-z0-9_-]{20,}$/.test(token) ? token : null;
}

export function isTelegramConfigured(): boolean {
  return getToken() !== null;
}

async function call<T>(method: string, body?: Record<string, unknown>): Promise<T> {
  const token = getToken();
  if (!token) throw new Error('TELEGRAM_NOT_CONFIGURED');
  const res = await fetch(`${API}/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
    signal: AbortSignal.timeout(7000),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  if (!data.ok) throw new Error(`Telegram ${method} failed: ${data.description || res.status}`);
  return data.result as T;
}

export async function getLinkedChats(): Promise<LinkedChat[]> {
  const stored = await getSetting(CHATS_SETTING).catch(() => null);
  let chats: LinkedChat[] = [];
  try {
    chats = stored ? (JSON.parse(stored) as LinkedChat[]) : [];
  } catch {
    chats = [];
  }
  const fromEnv = (process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isInteger(v) && v !== 0);
  for (const id of fromEnv) {
    if (!chats.some((c) => c.id === id)) chats.push({ id, name: `чат ${id}` });
  }
  return chats;
}

export async function getBotUsername(): Promise<string | null> {
  try {
    const me = await call<{ username?: string }>('getMe');
    return me.username ?? null;
  } catch (err) {
    console.error('Telegram getMe error:', err);
    return null;
  }
}

interface Update {
  update_id: number;
  message?: {
    text?: string;
    chat: { id: number; type: string; first_name?: string; last_name?: string; username?: string; title?: string };
  };
}

/**
 * Link every private chat that has written to the bot recently (e.g. pressed Start).
 * Returns the chats that were added.
 */
export async function linkChatsFromUpdates(): Promise<LinkedChat[]> {
  const updates = await call<Update[]>('getUpdates', { limit: 100, allowed_updates: ['message'] });
  const current = await getLinkedChats();
  const added: LinkedChat[] = [];
  for (const u of updates) {
    const chat = u.message?.chat;
    if (!chat || chat.type !== 'private') continue;
    if (current.some((c) => c.id === chat.id) || added.some((c) => c.id === chat.id)) continue;
    const name =
      [chat.first_name, chat.last_name].filter(Boolean).join(' ') || (chat.username ? `@${chat.username}` : `чат ${chat.id}`);
    added.push({ id: chat.id, name });
  }
  if (added.length > 0) {
    await setSetting(CHATS_SETTING, JSON.stringify([...current, ...added]));
    for (const chat of added) {
      await sendTo(chat.id, '✅ Уведомления о записях 996 Barbershop подключены.').catch(() => {});
    }
  }
  // Mark the updates as read so they are not processed again.
  const last = updates.at(-1);
  if (last) await call('getUpdates', { offset: last.update_id + 1, limit: 1 }).catch(() => {});
  return added;
}

export async function unlinkChat(id: number): Promise<void> {
  const current = await getLinkedChats();
  await setSetting(CHATS_SETTING, JSON.stringify(current.filter((c) => c.id !== id)));
}

function sendTo(chatId: number, text: string) {
  return call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Send a message to every linked chat. Never throws. */
export async function sendTelegram(text: string): Promise<number> {
  if (!isTelegramConfigured()) return 0;
  let sent = 0;
  try {
    const chats = await getLinkedChats();
    await Promise.all(
      chats.map((c) =>
        sendTo(c.id, text)
          .then(() => {
            sent += 1;
          })
          .catch((err) => console.error('Telegram send error:', err)),
      ),
    );
  } catch (err) {
    console.error('Telegram error:', err);
  }
  return sent;
}

const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

function formatDate(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')} (${WEEKDAYS[d.getUTCDay()]})`;
}

export function bookingMessage(b: BookingRecord, kind: 'new' | 'zelle' | 'paid' | 'cancelled'): string {
  const service = SERVICES[b.serviceId]?.names.ru ?? b.serviceId;
  const title = {
    new: '🗓 <b>Новая запись</b>',
    zelle: '🟣 <b>Новая запись — оплата Zelle</b>',
    paid: '💳 <b>Новая запись — оплачено картой</b>',
    cancelled: '❌ <b>Запись отменена</b>',
  }[kind];
  const payment = {
    new: `$${b.price}, оплата в салоне`,
    zelle: `$${b.price} через Zelle — проверьте перевод с комментарием ${b.referenceCode}`,
    paid: `$${b.price} оплачено`,
    cancelled: `$${b.price}`,
  }[kind];
  return [
    title,
    '',
    `⏰ <b>${formatDate(b.date)} в ${b.time}</b>`,
    `✂️ ${escapeHtml(service)}`,
    `💵 ${escapeHtml(payment)}`,
    `👤 ${escapeHtml(b.clientName)}`,
    b.clientPhone ? `📞 ${escapeHtml(b.clientPhone)}` : '',
    b.referenceCode ? `№ ${b.referenceCode}` : '',
  ]
    .filter((line, i) => line !== '' || i === 1)
    .join('\n');
}

export function notifyBookingTelegram(b: BookingRecord, kind: 'new' | 'zelle' | 'paid' | 'cancelled'): Promise<number> {
  return sendTelegram(bookingMessage(b, kind));
}
