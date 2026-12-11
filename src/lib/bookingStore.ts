export const SERVICE_IDS = [
  'haircut',
  'skinFade',
  'haircutBeard',
  'haircutWashStyling',
  'beard',
  'beardShave',
  'lineUp',
  'shampooStyling',
  'wax',
  'faceCleaning',
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];
export type LangCode = 'ky' | 'ru' | 'en';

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

export const SERVICES: Record<ServiceId, ServiceDef> = {
  haircut: { id: 'haircut', price: 35, names: { ky: 'Эркектер чач кыркуу', ru: 'Мужская стрижка', en: 'Haircut (men)' } },
  skinFade: { id: 'skinFade', price: 40, names: { ky: 'Скин фейд', ru: 'Скин фейд', en: 'Skin Fade' } },
  haircutBeard: { id: 'haircutBeard', price: 50, names: { ky: 'Чач кыркуу + сакал', ru: 'Стрижка + борода', en: 'Haircut + beard' } },
  haircutWashStyling: { id: 'haircutWashStyling', price: 40, names: { ky: 'Чач кыркуу + жуу + укладка', ru: 'Стрижка + мытьё + укладка', en: 'Haircut + wash + styling' } },
  beard: { id: 'beard', price: 20, names: { ky: 'Сакал', ru: 'Борода', en: 'Beard' } },
  beardShave: { id: 'beardShave', price: 25, names: { ky: 'Сакал алуу', ru: 'Бритьё бороды', en: 'Beard shaving' } },
  lineUp: { id: 'lineUp', price: 10, names: { ky: 'Контур (лайн ап)', ru: 'Окантовка (лайн ап)', en: 'Line up' } },
  shampooStyling: { id: 'shampooStyling', price: 10, names: { ky: 'Баш жуу жана укладка', ru: 'Мытьё головы и укладка', en: 'Shampoo & styling' } },
  wax: { id: 'wax', price: 10, names: { ky: 'Воск', ru: 'Воск', en: 'Wax' } },
  faceCleaning: { id: 'faceCleaning', price: 25, names: { ky: 'Бетти тазалоо', ru: 'Чистка лица', en: 'Face cleaning' } },
};

function buildHalfHourSlots(startHour: number, endHour: number): string[] {
  const list: string[] = [];
  for (let h = startHour; h < endHour; h += 1) {
    const hh = String(h).padStart(2, '0');
    list.push(`${hh}:00`, `${hh}:30`);
  }
  return list;
}

// Mon–Sat 10:00–19:00, Sun 10:00–17:00 (last start 30 minutes before closing).
const MON_SAT_SLOTS = buildHalfHourSlots(10, 19);
const SUNDAY_SLOTS = buildHalfHourSlots(10, 17);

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
      referenceCode: 'KC-1042',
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
      referenceCode: 'KC-1043',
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
      referenceCode: 'KC-1044',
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

interface BookingStorage {
  kind: 'redis' | 'memory';
  /** Bookings for the given date and times (missing entries = free slots). */
  getTakenTimes(date: string, times: string[]): Promise<Set<string>>;
  /** Atomically claim a slot. Returns false if it is already taken. */
  claimSlot(record: BookingRecord): Promise<boolean>;
  nextSequence(): Promise<number>;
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
    async claimSlot(record) {
      const result = await command<string | null>([
        'SET',
        slotKey(record.date, record.time),
        JSON.stringify(record),
        'NX',
        'EX',
        SLOT_TTL_SECONDS,
      ]);
      return result === 'OK';
    },
    async nextSequence() {
      return command<number>(['INCR', `${KEY_PREFIX}:refseq`]);
    },
  };
}

function createMemoryStorage(): BookingStorage {
  const slots = new Map<string, BookingRecord>();
  for (const seed of createInitialBookings()) {
    slots.set(slotKey(seed.date, seed.time), seed);
  }
  let sequence = slots.size;
  return {
    kind: 'memory',
    async getTakenTimes(date, times) {
      return new Set(times.filter((t) => slots.has(slotKey(date, t))));
    },
    async claimSlot(record) {
      const key = slotKey(record.date, record.time);
      if (slots.has(key)) return false;
      slots.set(key, record);
      return true;
    },
    async nextSequence() {
      sequence += 1;
      return sequence;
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
  const d = new Date(`${safeDate}T12:00:00Z`);
  const dayOfWeek = d.getUTCDay();
  const isSunday = dayOfWeek === 0;
  const allSlots = isSunday ? SUNDAY_SLOTS : MON_SAT_SLOTS;
  const hoursLabel = isSunday ? '10:00–17:00' : '10:00–19:00';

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
}

export async function createBooking(input: CreateBookingInput): Promise<{
  ok: true;
  booking: BookingRecord;
} | {
  ok: false;
  errorCode: 'INVALID_INPUT' | 'SLOT_UNAVAILABLE' | 'INVALID_DATE';
  message: string;
}> {
  const { serviceId, date, time, clientName, clientPhone, language = 'ky' } = input;

  if (!SERVICES[serviceId]) {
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
    referenceCode: `KC-${numericSuffix}`,
    serviceId,
    price: SERVICES[serviceId].price,
    date,
    time,
    clientName: trimmedName,
    clientPhone: trimmedPhone,
    language,
    createdAt: new Date().toISOString(),
  };

  if (!(await store.claimSlot(record))) {
    return { ok: false, errorCode: 'SLOT_UNAVAILABLE', message: 'Selected time slot is unavailable.' };
  }
  return { ok: true, booking: record };
}

export function getTodayChicagoDate(): string {
  return getChicagoTodayStr();
}
