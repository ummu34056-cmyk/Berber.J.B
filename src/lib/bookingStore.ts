import fs from 'fs';
import path from 'path';

export type ServiceId = 'kids' | 'adults';
export type LangCode = 'ky' | 'ru' | 'en';

export interface ServiceDef {
  id: ServiceId;
  price: number;
  durationMinutes: number;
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
  kids: {
    id: 'kids',
    price: 30,
    durationMinutes: 45,
    names: {
      ky: 'Балдарга чач кыркуу',
      ru: 'Детская стрижка',
      en: 'Kids Haircut',
    },
  },
  adults: {
    id: 'adults',
    price: 50,
    durationMinutes: 60,
    names: {
      ky: 'Чоңдорго чач кыркуу',
      ru: 'Мужская стрижка',
      en: 'Adult Haircut',
    },
  },
};

function buildHalfHourSlots(startHour: number, endHour: number): string[] {
  const list: string[] = [];
  for (let h = startHour; h < endHour; h += 1) {
    const hh = String(h).padStart(2, '0');
    list.push(`${hh}:00`, `${hh}:30`);
  }
  return list;
}

const MON_SAT_SLOTS = buildHalfHourSlots(9, 20);
const SUNDAY_SLOTS = buildHalfHourSlots(10, 18);

const STORE_FILE = path.join('/tmp', 'kaichy_bookings.json');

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
      serviceId: 'adults',
      price: 50,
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
      serviceId: 'kids',
      price: 30,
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
      serviceId: 'adults',
      price: 50,
      date: tomorrow,
      time: '13:00',
      clientName: 'Alexei M.',
      clientPhone: '+13125550174',
      language: 'ru',
      createdAt: new Date().toISOString(),
    },
  ];
}

let memoryBookings: BookingRecord[] | null = null;

function loadBookings(): BookingRecord[] {
  if (memoryBookings) {
    return memoryBookings;
  }
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryBookings = parsed;
        return memoryBookings;
      }
    }
  } catch {
    // Fallback to fresh store if temp file cannot be read
  }
  memoryBookings = createInitialBookings();
  saveBookings(memoryBookings);
  return memoryBookings;
}

function saveBookings(bookings: BookingRecord[]): void {
  memoryBookings = bookings;
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(bookings, null, 2), 'utf-8');
  } catch {
    // Keep in-memory state if /tmp write is restricted
  }
}

export function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
}

export function getDayAvailability(dateStr: string): DayAvailability {
  const safeDate = isValidDateStr(dateStr) ? dateStr : getChicagoTodayStr();
  const d = new Date(`${safeDate}T12:00:00Z`);
  const dayOfWeek = d.getUTCDay();
  const isSunday = dayOfWeek === 0;
  const allSlots = isSunday ? SUNDAY_SLOTS : MON_SAT_SLOTS;
  const hoursLabel = isSunday ? '10:00–18:00' : '09:00–20:00';

  const bookings = loadBookings();
  const takenTimes = new Set(
    bookings.filter((b) => b.date === safeDate).map((b) => b.time),
  );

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

export function createBooking(input: CreateBookingInput): {
  ok: true;
  booking: BookingRecord;
} | {
  ok: false;
  errorCode: 'INVALID_INPUT' | 'SLOT_UNAVAILABLE' | 'INVALID_DATE';
  message: string;
} {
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

  const availability = getDayAvailability(date);
  const matchingSlot = availability.slots.find((s) => s.time === time);
  if (!matchingSlot || !matchingSlot.available) {
    return { ok: false, errorCode: 'SLOT_UNAVAILABLE', message: 'Selected time slot is unavailable.' };
  }

  const bookings = loadBookings();
  const numericSuffix = 1050 + bookings.length;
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

  saveBookings([...bookings, record]);
  return { ok: true, booking: record };
}

export function getTodayChicagoDate(): string {
  return getChicagoTodayStr();
}
