import {
  DEFAULT_CONTENT,
  DEFAULT_SERVICES,
  hoursLabelFor,
  normalizeContent,
  pickText,
  slotsFor,
  visibleServices,
  type SiteContent,
} from './siteContent';

/** Built-in service ids (the admin can add more). */
export const SERVICE_IDS = DEFAULT_SERVICES.map((s) => s.id);

export type ServiceId = string;
export type LangCode = 'ky' | 'ru' | 'en' | 'ar';

export interface ServiceDef {
  id: ServiceId;
  price: number;
  names: Record<LangCode, string>;
}

export interface BookingRecord {
  id: string;
  referenceCode: string;
  serviceId: ServiceId;
  price: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  clientName: string;
  clientPhone: string;
  language: LangCode;
  createdAt: string;
  /**
   * not_required: pay at the shop; pending: waiting for Stripe; paid: paid online;
   * zelle_pending: confirmed, the client pays by Zelle and the shop checks the transfer.
   */
  paymentStatus?: 'not_required' | 'pending' | 'paid' | 'zelle_pending';
  /** How a paid booking was paid (card when missing: Stripe). */
  paidVia?: 'card' | 'cash' | 'zelle';
  stripeSessionId?: string;
  /** 'blocked': the time was closed by the admin (no client). */
  kind?: 'booking' | 'blocked';
  /** Created from the admin panel. */
  source?: 'site' | 'admin';
}

export interface SlotAvailability {
  time: string;
  available: boolean;
}

export interface DayAvailability {
  date: string;
  dayOfWeek: number;
  isSunday: boolean;
  hoursLabel: string;
  slots: SlotAvailability[];
}

// ---------------------------------------------------------------------------
// Site content (services, prices, hours) edited in the admin panel.
// The server loads it before each API request (see server/content.ts);
// the functions below read the copy loaded last.
// ---------------------------------------------------------------------------

let activeContent: SiteContent = DEFAULT_CONTENT;

export function setActiveContent(content: SiteContent): void {
  activeContent = content;
}

export function getActiveContent(): SiteContent {
  return activeContent;
}

function toServiceDef(s: { id: string; price: number; names: Partial<Record<LangCode, string>> }): ServiceDef {
  const names = {} as Record<LangCode, string>;
  for (const lang of ['ky', 'ru', 'en', 'ar'] as LangCode[]) names[lang] = pickText(s.names, lang);
  return { id: s.id, price: s.price, names };
}

/** A service by id (hidden ones too, so old bookings keep their names). */
export function getService(id: string): ServiceDef | undefined {
  const s = activeContent.services.find((x) => x.id === id) ?? DEFAULT_SERVICES.find((x) => x.id === id);
  return s ? toServiceDef(s) : undefined;
}

/** Services clients can book now. */
export function listServices(): ServiceDef[] {
  return visibleServices(activeContent).map(toServiceDef);
}

export function isBookableService(id: string): boolean {
  return visibleServices(activeContent).some((s) => s.id === id);
}

/** Name of a service in a language (the id when it no longer exists). */
export function serviceName(id: string, lang: LangCode): string {
  return getService(id)?.names[lang] || id;
}

function getChicagoTodayStr(): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function createInitialBookings(): BookingRecord[] {
  const today = getChicagoTodayStr();
  const tomorrow = addDays(today, 1);
  return [
    {
      id: 'seed-1',
      referenceCode: '996-1042',
      serviceId: 'haircut',
      price: 35,
      date: today,
      time: '11:00',
      clientName: 'Timur A.',
      clientPhone: '+13125550112',
      language: 'ky',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-2',
      referenceCode: '996-1043',
      serviceId: 'skinFade',
      price: 40,
      date: today,
      time: '15:00',
      clientName: 'David K.',
      clientPhone: '+13125550148',
      language: 'en',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-3',
      referenceCode: '996-1044',
      serviceId: 'haircut',
      price: 35,
      date: tomorrow,
      time: '13:00',
      clientName: 'Alexei M.',
      clientPhone: '+13125550174',
      language: 'ru',
      createdAt: new Date().toISOString(),
    },
  ];
}

// ---------------------------------------------------------------------------
// Storage
//
// On Vercel (serverless) the file system is not shared between requests, so
// bookings are kept in Upstash Redis when its REST credentials are configured
// (Vercel Marketplace → Upstash Redis sets KV_REST_API_URL / KV_REST_API_TOKEN,
// or set UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN yourself).
// Without them, an in-memory store with demo bookings is used (local dev only).
// ---------------------------------------------------------------------------

const KEY_PREFIX = 'kaichy';
const SLOT_TTL_SECONDS = 60 * 60 * 24 * 120;
/** An unpaid booking holds its slot this long (Stripe Checkout sessions expire after 30 min). */
export const PENDING_TTL_SECONDS = 60 * 35;

interface BookingStorage {
  kind: 'redis' | 'memory';
  /** Bookings for the given date and times (missing entries = free slots). */
  getTakenTimes(date: string, times: string[]): Promise<Set<string>>;
  /** Records stored for the given (date, time) pairs, null for free slots. */
  getSlots(keys: { date: string; time: string }[]): Promise<(BookingRecord | null)[]>;
  /** Increment a counter that expires after ttlSeconds (set when created). */
  bumpCounter(key: string, ttlSeconds: number): Promise<number>;
  /** Atomically claim a slot. Returns false if it is already taken. */
  claimSlot(record: BookingRecord, ttlSeconds: number): Promise<boolean>;
  getSlot(date: string, time: string): Promise<BookingRecord | null>;
  /** Overwrite an existing slot (only if it still exists). */
  updateSlot(record: BookingRecord, ttlSeconds: number): Promise<boolean>;
  releaseSlot(date: string, time: string): Promise<void>;
  /** Set a flag once; returns false if it was already set (used to avoid duplicate e-mails). */
  setOnce(key: string, ttlSeconds: number): Promise<boolean>;
  nextSequence(): Promise<number>;
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string): Promise<void>;
  getMedia(id: string): Promise<string | null>;
  setMedia(id: string, value: string): Promise<void>;
  deleteMedia(ids: string[]): Promise<void>;
}

function slotKey(date: string, time: string): string {
  return `${KEY_PREFIX}:slot:${date}:${time}`;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

function createRedisStorage(config: { url: string; token: string }): BookingStorage {
  async function command<T>(args: (string | number)[]): Promise<T> {
    const res = await fetch(config.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });
    const data = (await res.json()) as { result?: T; error?: string };
    if (!res.ok || data.error) {
      throw new Error(`Redis error: ${data.error || res.status}`);
    }
    return data.result as T;
  }

  return {
    kind: 'redis',
    async getTakenTimes(date, times) {
      if (times.length === 0) return new Set();
      const values = await command<(string | null)[]>([
        'MGET',
        ...times.map((t) => slotKey(date, t)),
      ]);
      return new Set(times.filter((_t, i) => values[i] !== null));
    },
    async getSlots(keys) {
      if (keys.length === 0) return [];
      const values = await command<(string | null)[]>(['MGET', ...keys.map((k) => slotKey(k.date, k.time))]);
      return values.map((raw) => {
        if (!raw) return null;
        try {
          return JSON.parse(raw) as BookingRecord;
        } catch {
          return null;
        }
      });
    },
    async bumpCounter(key, ttlSeconds) {
      const fullKey = `${KEY_PREFIX}:count:${key}`;
      const value = await command<number>(['INCR', fullKey]);
      if (value === 1) await command<number>(['EXPIRE', fullKey, ttlSeconds]);
      return value;
    },
    async claimSlot(record, ttlSeconds) {
      const result = await command<string | null>([
        'SET',
        slotKey(record.date, record.time),
        JSON.stringify(record),
        'NX',
        'EX',
        ttlSeconds,
      ]);
      return result === 'OK';
    },
    async getSlot(date, time) {
      const raw = await command<string | null>(['GET', slotKey(date, time)]);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as BookingRecord;
      } catch {
        return null;
      }
    },
    async updateSlot(record, ttlSeconds) {
      const result = await command<string | null>([
        'SET',
        slotKey(record.date, record.time),
        JSON.stringify(record),
        'XX',
        'EX',
        ttlSeconds,
      ]);
      return result === 'OK';
    },
    async releaseSlot(date, time) {
      await command<number>(['DEL', slotKey(date, time)]);
    },
    async setOnce(key, ttlSeconds) {
      const result = await command<string | null>(['SET', `${KEY_PREFIX}:once:${key}`, '1', 'NX', 'EX', ttlSeconds]);
      return result === 'OK';
    },
    async nextSequence() {
      return command<number>(['INCR', `${KEY_PREFIX}:refseq`]);
    },
    async getSetting(key) {
      return command<string | null>(['GET', `${KEY_PREFIX}:setting:${key}`]);
    },
    async setSetting(key, value) {
      await command<string>(['SET', `${KEY_PREFIX}:setting:${key}`, value]);
    },
    async getMedia(id) {
      return command<string | null>(['GET', `${KEY_PREFIX}:media:${id}`]);
    },
    async setMedia(id, value) {
      await command<string>(['SET', `${KEY_PREFIX}:media:${id}`, value]);
    },
    async deleteMedia(ids) {
      if (ids.length > 0) await command<number>(['DEL', ...ids.map((id) => `${KEY_PREFIX}:media:${id}`)]);
    },
  };
}

function createMemoryStorage(): BookingStorage {
  const slots = new Map<string, { record: BookingRecord; expiresAt: number }>();
  for (const seed of createInitialBookings()) {
    slots.set(slotKey(seed.date, seed.time), {
      record: { ...seed, paymentStatus: 'not_required' },
      expiresAt: Date.now() + SLOT_TTL_SECONDS * 1000,
    });
  }
  let sequence = slots.size;
  const onceFlags = new Set<string>();
  const counters = new Map<string, { value: number; expiresAt: number }>();
  const settings = new Map<string, string>();
  const media = new Map<string, string>();
  const live = (key: string) => {
    const entry = slots.get(key);
    if (entry && entry.expiresAt <= Date.now()) {
      slots.delete(key);
      return undefined;
    }
    return entry;
  };
  return {
    kind: 'memory',
    async getTakenTimes(date, times) {
      return new Set(times.filter((t) => live(slotKey(date, t))));
    },
    async getSlots(keys) {
      return keys.map((k) => live(slotKey(k.date, k.time))?.record ?? null);
    },
    async bumpCounter(key, ttlSeconds) {
      const entry = counters.get(key);
      if (!entry || entry.expiresAt <= Date.now()) {
        counters.set(key, { value: 1, expiresAt: Date.now() + ttlSeconds * 1000 });
        return 1;
      }
      entry.value += 1;
      return entry.value;
    },
    async claimSlot(record, ttlSeconds) {
      const key = slotKey(record.date, record.time);
      if (live(key)) return false;
      slots.set(key, { record, expiresAt: Date.now() + ttlSeconds * 1000 });
      return true;
    },
    async getSlot(date, time) {
      return live(slotKey(date, time))?.record ?? null;
    },
    async updateSlot(record, ttlSeconds) {
      const key = slotKey(record.date, record.time);
      if (!live(key)) return false;
      slots.set(key, { record, expiresAt: Date.now() + ttlSeconds * 1000 });
      return true;
    },
    async releaseSlot(date, time) {
      slots.delete(slotKey(date, time));
    },
    async setOnce(key) {
      if (onceFlags.has(key)) return false;
      onceFlags.add(key);
      return true;
    },
    async nextSequence() {
      sequence += 1;
      return sequence;
    },
    async getSetting(key) {
      return settings.get(key) ?? null;
    },
    async setSetting(key, value) {
      settings.set(key, value);
    },
    async getMedia(id) {
      return media.get(id) ?? null;
    },
    async setMedia(id, value) {
      media.set(id, value);
    },
    async deleteMedia(ids) {
      for (const id of ids) media.delete(id);
    },
  };
}

let storage: BookingStorage | null = null;

function getStorage(): BookingStorage {
  if (!storage) {
    const redis = getRedisConfig();
    storage = redis ? createRedisStorage(redis) : createMemoryStorage();
  }
  return storage;
}

export function getStorageKind(): 'redis' | 'memory' {
  return getStorage().kind;
}

export function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
}

export async function getDayAvailability(dateStr: string): Promise<DayAvailability> {
  const safeDate = isValidDateStr(dateStr) ? dateStr : getChicagoTodayStr();
  const { dayOfWeek, isSunday, slots: allSlots, hoursLabel } = getSchedule(safeDate);

  const takenTimes = await getStorage().getTakenTimes(safeDate, allSlots);

  // If date is today in Chicago, filter out past time slots
  const todayStr = getChicagoTodayStr();
  let currentChicagoMinutes = -1;
  if (safeDate === todayStr) {
    const chicagoParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const h = Number.parseInt(chicagoParts.find((p) => p.type === 'hour')?.value || '0', 10);
    const m = Number.parseInt(chicagoParts.find((p) => p.type === 'minute')?.value || '0', 10);
    currentChicagoMinutes = h * 60 + m;
  }

  const slots: SlotAvailability[] = allSlots.map((time) => {
    const slotH = Number.parseInt(time.slice(0, 2), 10);
    const slotM = Number.parseInt(time.slice(3, 5), 10);
    const slotMinutes = slotH * 60 + slotM;
    const isPastToday = safeDate === todayStr && slotMinutes <= currentChicagoMinutes;
    const isPastDate = safeDate < todayStr;
    return {
      time,
      available: !takenTimes.has(time) && !isPastToday && !isPastDate,
    };
  });

  return {
    date: safeDate,
    dayOfWeek,
    isSunday,
    hoursLabel,
    slots,
  };
}

export interface CreateBookingInput {
  serviceId: ServiceId;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  language?: LangCode;
  /** Hold the slot for a short time until the online payment is completed. */
  holdForPayment?: boolean;
  /** The client will pay by Zelle (booking confirmed right away). */
  payByZelle?: boolean;
}

export async function createBooking(input: CreateBookingInput): Promise<{
  ok: true;
  booking: BookingRecord;
} | {
  ok: false;
  errorCode: 'INVALID_INPUT' | 'SLOT_UNAVAILABLE' | 'INVALID_DATE';
  message: string;
}> {
  const { serviceId, date, time, clientName, clientPhone, language = 'ky', holdForPayment = false, payByZelle = false } = input;

  if (!isBookableService(serviceId)) {
    return { ok: false, errorCode: 'INVALID_INPUT', message: 'Invalid service selected.' };
  }
  if (!isValidDateStr(date)) {
    return { ok: false, errorCode: 'INVALID_DATE', message: 'Invalid date format (YYYY-MM-DD).' };
  }
  const trimmedName = clientName.trim();
  const trimmedPhone = clientPhone.trim();
  if (trimmedName.length < 2 || trimmedPhone.length < 6) {
    return { ok: false, errorCode: 'INVALID_INPUT', message: 'Please provide valid name and phone number.' };
  }

  const availability = await getDayAvailability(date);
  const matchingSlot = availability.slots.find((s) => s.time === time);
  if (!matchingSlot || !matchingSlot.available) {
    return { ok: false, errorCode: 'SLOT_UNAVAILABLE', message: 'Selected time slot is unavailable.' };
  }

  const store = getStorage();
  const numericSuffix = 1050 + (await store.nextSequence());
  const record: BookingRecord = {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceCode: `996-${numericSuffix}`,
    serviceId,
    price: getService(serviceId)?.price ?? 0,
    date,
    time,
    clientName: trimmedName,
    clientPhone: trimmedPhone,
    language,
    createdAt: new Date().toISOString(),
    paymentStatus: holdForPayment ? 'pending' : payByZelle ? 'zelle_pending' : 'not_required',
  };

  if (!(await store.claimSlot(record, holdForPayment ? PENDING_TTL_SECONDS : SLOT_TTL_SECONDS))) {
    return { ok: false, errorCode: 'SLOT_UNAVAILABLE', message: 'Selected time slot is unavailable.' };
  }
  return { ok: true, booking: record };
}

/** The booking stored for a slot, if its id matches (null if it expired or was replaced). */
export async function getBooking(date: string, time: string, id: string): Promise<BookingRecord | null> {
  if (!isValidDateStr(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const record = await getStorage().getSlot(date, time);
  return record && record.id === id ? record : null;
}

/** Remember the Stripe Checkout session of a pending booking (keeps the short hold). */
export async function attachPaymentSession(record: BookingRecord, sessionId: string): Promise<void> {
  await getStorage().updateSlot({ ...record, stripeSessionId: sessionId }, PENDING_TTL_SECONDS);
}

/**
 * Confirm a booking once its payment succeeded: the slot is kept for good.
 * Returns null if the hold expired and someone else has taken the slot since.
 */
export async function markBookingPaid(
  record: BookingRecord,
  sessionId: string,
): Promise<BookingRecord | null> {
  const paid: BookingRecord = { ...record, paymentStatus: 'paid', stripeSessionId: sessionId };
  const store = getStorage();
  const current = await store.getSlot(record.date, record.time);
  if (current && current.id === record.id) {
    if (await store.updateSlot(paid, SLOT_TTL_SECONDS)) return paid;
  }
  // The hold expired before confirmation: claim the slot again if it is still free.
  return (await store.claimSlot(paid, SLOT_TTL_SECONDS)) ? paid : null;
}

/** Free the slot of a booking whose payment was cancelled. */
export async function releasePendingBooking(record: BookingRecord): Promise<void> {
  if (record.paymentStatus !== 'pending') return;
  await getStorage().releaseSlot(record.date, record.time);
}

/** True the first time it is called for a key (within the TTL), false afterwards. */
export async function runOnce(key: string, ttlSeconds = SLOT_TTL_SECONDS): Promise<boolean> {
  return getStorage().setOnce(key, ttlSeconds);
}

export function getTodayChicagoDate(): string {
  return getChicagoTodayStr();
}

/** Working hours and half-hour slots of a date (from the hours set in the admin panel). */
export function getSchedule(date: string): {
  dayOfWeek: number;
  isSunday: boolean;
  slots: string[];
  hoursLabel: string;
} {
  const dayOfWeek = new Date(`${date}T12:00:00Z`).getUTCDay();
  return {
    dayOfWeek,
    isSunday: dayOfWeek === 0,
    slots: slotsFor(activeContent, date),
    hoursLabel: hoursLabelFor(activeContent, date),
  };
}

export function addDaysToDate(date: string, days: number): string {
  return addDays(date, days);
}

// ---------------------------------------------------------------------------
// Admin panel
// ---------------------------------------------------------------------------

export interface AdminDay {
  date: string;
  dayOfWeek: number;
  hoursLabel: string;
  slots: string[];
  bookings: BookingRecord[];
}

const ALL_DAY_TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

/** All bookings (and closed times) for `days` days starting at `from`. */
export async function listBookings(from: string, days: number): Promise<AdminDay[]> {
  const result: AdminDay[] = [];
  const keys: { date: string; time: string }[] = [];
  for (let i = 0; i < days; i += 1) {
    const date = addDays(from, i);
    const schedule = getSchedule(date);
    result.push({ date, dayOfWeek: schedule.dayOfWeek, hoursLabel: schedule.hoursLabel, slots: schedule.slots, bookings: [] });
    // Every half hour of the day, so bookings stay visible after the hours change.
    for (const time of ALL_DAY_TIMES) keys.push({ date, time });
  }
  const records = await getStorage().getSlots(keys);
  records.forEach((record, i) => {
    if (!record) return;
    const day = result.find((d) => d.date === keys[i].date);
    if (!day) return;
    day.bookings.push(record);
    if (!day.slots.includes(record.time)) day.slots = [...day.slots, record.time].sort();
  });
  return result;
}

function isScheduledSlot(date: string, time: string): boolean {
  return isValidDateStr(date) && getSchedule(date).slots.includes(time);
}

/** A booking made by the admin (phone call, walk-in) or a closed time. */
export async function adminCreateBooking(input: {
  date: string;
  time: string;
  blocked?: boolean;
  serviceId?: ServiceId;
  clientName?: string;
  clientPhone?: string;
}): Promise<{ ok: true; booking: BookingRecord } | { ok: false; errorCode: 'INVALID_INPUT' | 'SLOT_UNAVAILABLE' }> {
  const { date, time, blocked = false } = input;
  if (!isScheduledSlot(date, time)) return { ok: false, errorCode: 'INVALID_INPUT' };
  const serviceId = input.serviceId && getService(input.serviceId) ? input.serviceId : null;
  const clientName = (input.clientName || '').trim().slice(0, 80);
  const clientPhone = (input.clientPhone || '').trim().slice(0, 40);
  if (!blocked && (!serviceId || clientName.length < 2)) return { ok: false, errorCode: 'INVALID_INPUT' };

  const store = getStorage();
  const record: BookingRecord = {
    id: `${blocked ? 'bl' : 'bk'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceCode: blocked ? '' : `996-${1050 + (await store.nextSequence())}`,
    serviceId: serviceId ?? '',
    price: blocked || !serviceId ? 0 : (getService(serviceId)?.price ?? 0),
    date,
    time,
    clientName: blocked ? '' : clientName,
    clientPhone: blocked ? '' : clientPhone,
    language: 'ru',
    createdAt: new Date().toISOString(),
    paymentStatus: 'not_required',
    kind: blocked ? 'blocked' : 'booking',
    source: 'admin',
  };
  if (!(await store.claimSlot(record, SLOT_TTL_SECONDS))) return { ok: false, errorCode: 'SLOT_UNAVAILABLE' };
  return { ok: true, booking: record };
}

/** Mark a booking as paid at the shop (cash/card terminal) or by a received Zelle transfer. */
export async function adminMarkPaid(
  date: string,
  time: string,
  id: string,
  via: 'cash' | 'zelle',
): Promise<BookingRecord | null> {
  const record = await getBooking(date, time, id);
  if (!record || record.kind === 'blocked' || record.paymentStatus === 'paid') return record;
  const paid: BookingRecord = { ...record, paymentStatus: 'paid', paidVia: via };
  return (await getStorage().updateSlot(paid, SLOT_TTL_SECONDS)) ? paid : null;
}

/** Cancel a booking (or reopen a closed time): the slot becomes free again. */
export async function adminCancel(date: string, time: string, id: string): Promise<boolean> {
  const record = await getBooking(date, time, id);
  if (!record) return false;
  await getStorage().releaseSlot(date, time);
  return true;
}

/** Count attempts per key within a window (used to slow down password guessing). */
export async function countAttempt(key: string, windowSeconds: number): Promise<number> {
  return getStorage().bumpCounter(key, windowSeconds);
}

/** Small persistent settings (e.g. linked Telegram chats). */
export function getSetting(key: string): Promise<string | null> {
  return getStorage().getSetting(key);
}

export function setSetting(key: string, value: string): Promise<void> {
  return getStorage().setSetting(key, value);
}

// ---------------------------------------------------------------------------
// Site content and uploaded photos
// ---------------------------------------------------------------------------

const CONTENT_KEY = 'site-content';

export async function loadSiteContent(): Promise<SiteContent> {
  const raw = await getStorage().getSetting(CONTENT_KEY);
  if (!raw) return DEFAULT_CONTENT;
  try {
    return normalizeContent(JSON.parse(raw));
  } catch {
    return DEFAULT_CONTENT;
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  await getStorage().setSetting(CONTENT_KEY, JSON.stringify(content));
}

/** Stored as "<mime type>;<base64>". */
export function getMedia(id: string): Promise<string | null> {
  return getStorage().getMedia(id);
}

export function setMedia(id: string, value: string): Promise<void> {
  return getStorage().setMedia(id, value);
}

export function deleteMedia(ids: string[]): Promise<void> {
  return getStorage().deleteMedia(ids);
}
