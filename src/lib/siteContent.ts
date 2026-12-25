/**
 * Site content the admin can edit: services and prices, working hours,
 * closed days, the announcement bar, the master's text and the gallery.
 * Shared by the server (validation, slots, chatbot) and the browser (display).
 */

export type Lang = 'ky' | 'ru' | 'en' | 'ar';
export const LANGS: Lang[] = ['ru', 'ky', 'en', 'ar'];

/** Text in several languages; Russian is the one always filled in. */
export type LocalText = Partial<Record<Lang, string>>;

export interface ServiceItem {
  id: string;
  price: number;
  names: LocalText;
  hidden?: boolean;
}

export interface DayHours {
  closed: boolean;
  /** HH:MM, on the hour or half hour. */
  open: string;
  close: string;
}

export interface GalleryEntry {
  id: string;
  src: string;
  title: LocalText;
  caption: LocalText;
  category: LocalText;
}

export interface SiteContent {
  services: ServiceItem[];
  /** Index 0 = Sunday … 6 = Saturday. */
  hours: DayHours[];
  /** YYYY-MM-DD dates when the shop is closed (holidays, vacation). */
  closedDates: string[];
  announcement: { enabled: boolean; text: LocalText };
  master: { name: LocalText; role: LocalText; bio: LocalText };
  /** null: the built-in gallery. */
  gallery: GalleryEntry[] | null;
  updatedAt?: string;
}

const L = (ky: string, ru: string, en: string, ar: string): LocalText => ({ ky, ru, en, ar });

export const DEFAULT_SERVICES: ServiceItem[] = [
  { id: 'haircut', price: 35, names: L('Эркектер чач кыркуу', 'Мужская стрижка', 'Haircut (men)', 'قصّة شعر رجالية') },
  { id: 'skinFade', price: 40, names: L('Скин фейд', 'Скин фейд', 'Skin Fade', 'سكين فيد') },
  { id: 'haircutBeard', price: 50, names: L('Чач кыркуу + сакал', 'Стрижка + борода', 'Haircut + beard', 'قصّة + لحية') },
  {
    id: 'haircutWashStyling',
    price: 40,
    names: L('Чач кыркуу + жуу + укладка', 'Стрижка + мытьё + укладка', 'Haircut + wash + styling', 'قصّة + غسيل + تصفيف'),
  },
  { id: 'beard', price: 20, names: L('Сакал', 'Борода', 'Beard', 'اللحية') },
  { id: 'beardShave', price: 25, names: L('Сакал алуу', 'Бритьё бороды', 'Beard shaving', 'حلاقة اللحية') },
  { id: 'lineUp', price: 10, names: L('Контур (лайн ап)', 'Окантовка (лайн ап)', 'Line up', 'تحديد الخط (لاين أب)') },
  { id: 'shampooStyling', price: 10, names: L('Баш жуу жана укладка', 'Мытьё головы и укладка', 'Shampoo & styling', 'غسيل الشعر والتصفيف') },
  { id: 'wax', price: 10, names: L('Воск', 'Воск', 'Wax', 'الشمع') },
  { id: 'faceCleaning', price: 25, names: L('Бетти тазалоо', 'Чистка лица', 'Face cleaning', 'تنظيف البشرة') },
];

const WEEKDAY: DayHours = { closed: false, open: '10:00', close: '19:00' };
const SUNDAY: DayHours = { closed: false, open: '10:00', close: '17:00' };

export const DEFAULT_CONTENT: SiteContent = {
  services: DEFAULT_SERVICES,
  hours: [SUNDAY, WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY],
  closedDates: [],
  announcement: { enabled: false, text: {} },
  master: { name: {}, role: {}, bio: {} },
  gallery: null,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** The text in `lang`, else Russian, else English, else any. */
export function pickText(text: LocalText | undefined, lang: Lang): string {
  if (!text) return '';
  return (text[lang] || text.ru || text.en || text.ky || text.ar || '').trim();
}

export function toMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function fromMinutes(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function dayOfWeekOf(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

/** Working hours of a date (closed on closed weekdays and closed dates). */
export function hoursFor(content: SiteContent, date: string): DayHours {
  const day = content.hours[dayOfWeekOf(date)] ?? WEEKDAY;
  if (content.closedDates.includes(date)) return { ...day, closed: true };
  return day;
}

/** Half-hour start times of a date; the last one is 30 minutes before closing. */
export function slotsFor(content: SiteContent, date: string): string[] {
  const day = hoursFor(content, date);
  if (day.closed) return [];
  const list: string[] = [];
  for (let m = toMinutes(day.open); m + 30 <= toMinutes(day.close); m += 30) list.push(fromMinutes(m));
  return list;
}

export function hoursLabelFor(content: SiteContent, date: string): string {
  const day = hoursFor(content, date);
  return day.closed ? '' : `${day.open}–${day.close}`;
}

export function visibleServices(content: SiteContent): ServiceItem[] {
  return content.services.filter((s) => !s.hidden);
}

const DAY_NAMES: Record<Lang, { short: string[]; long: string[]; closed: string }> = {
  ru: {
    short: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    long: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
    closed: 'Выходной',
  },
  ky: {
    short: ['Жк', 'Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш'],
    long: ['Жекшемби', 'Дүйшөмбү', 'Шейшемби', 'Шаршемби', 'Бейшемби', 'Жума', 'Ишемби'],
    closed: 'Дем алыш',
  },
  en: {
    short: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    long: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    closed: 'Closed',
  },
  ar: {
    short: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    long: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    closed: 'مغلق',
  },
};

export interface HoursGroup {
  shortLabel: string;
  longLabel: string;
  time: string;
  closed: boolean;
}

/** Days with the same hours grouped Monday first, e.g. "Пн–Сб 10:00–19:00", "Вс 10:00–17:00". */
export function hoursGroups(content: SiteContent, lang: Lang): HoursGroup[] {
  const names = DAY_NAMES[lang];
  const order = [1, 2, 3, 4, 5, 6, 0];
  const same = (a: DayHours, b: DayHours) => a.closed === b.closed && (a.closed || (a.open === b.open && a.close === b.close));
  const groups: { from: number; to: number; hours: DayHours }[] = [];
  for (const d of order) {
    const h = content.hours[d] ?? WEEKDAY;
    const last = groups[groups.length - 1];
    if (last && same(last.hours, h)) last.to = d;
    else groups.push({ from: d, to: d, hours: h });
  }
  return groups.map((g) => ({
    shortLabel: g.from === g.to ? names.short[g.from] : `${names.short[g.from]}–${names.short[g.to]}`,
    longLabel: g.from === g.to ? names.long[g.from] : `${names.long[g.from]} – ${names.long[g.to]}`,
    time: g.hours.closed ? names.closed : `${g.hours.open}–${g.hours.close}`,
    closed: g.hours.closed,
  }));
}

/** One line such as "Пн–Сб 10:00–19:00 · Вс 10:00–17:00". */
export function hoursLine(content: SiteContent, lang: Lang): string {
  return hoursGroups(content, lang)
    .map((g) => `${g.shortLabel} ${g.time}`)
    .join(' · ');
}

// ---------------------------------------------------------------------------
// Validation (everything coming from the admin or storage goes through this)
// ---------------------------------------------------------------------------

function cleanText(value: unknown, max: number): LocalText {
  const out: LocalText = {};
  if (!value || typeof value !== 'object') return out;
  for (const lang of LANGS) {
    const v = (value as Record<string, unknown>)[lang];
    if (typeof v === 'string' && v.trim()) out[lang] = v.trim().slice(0, max);
  }
  return out;
}

const TIME_RE = /^([01]\d|2[0-3]):(00|30)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const SRC_RE = /^\/(gallery\/[A-Za-z0-9_.-]+|api\/media\/[A-Za-z0-9_-]+)$/;

function cleanDay(value: unknown, fallback: DayHours): DayHours {
  if (!value || typeof value !== 'object') return fallback;
  const v = value as Record<string, unknown>;
  const open = typeof v.open === 'string' && TIME_RE.test(v.open) ? v.open : fallback.open;
  const close = typeof v.close === 'string' && (TIME_RE.test(v.close) || v.close === '24:00') ? v.close : fallback.close;
  const closed = Boolean(v.closed) || toMinutes(close) - toMinutes(open) < 30;
  return { closed, open, close };
}

export function normalizeContent(raw: unknown): SiteContent {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const seen = new Set<string>();
  const services: ServiceItem[] = [];
  if (Array.isArray(r.services)) {
    for (const s of r.services.slice(0, 40)) {
      if (!s || typeof s !== 'object') continue;
      const v = s as Record<string, unknown>;
      const id = typeof v.id === 'string' && ID_RE.test(v.id) ? v.id : '';
      const price = Math.round(Number(v.price) * 100) / 100;
      const names = cleanText(v.names, 80);
      if (!id || seen.has(id) || !Number.isFinite(price) || price < 0 || price > 10000 || !pickText(names, 'ru')) continue;
      seen.add(id);
      services.push({ id, price, names, ...(v.hidden ? { hidden: true } : {}) });
    }
  }

  const hours = Array.from({ length: 7 }, (_, d) =>
    cleanDay(Array.isArray(r.hours) ? r.hours[d] : undefined, DEFAULT_CONTENT.hours[d]),
  );

  const closedDates = Array.isArray(r.closedDates)
    ? [...new Set(r.closedDates.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d)))].sort().slice(-120)
    : [];

  const a = (r.announcement && typeof r.announcement === 'object' ? r.announcement : {}) as Record<string, unknown>;
  const announcementText = cleanText(a.text, 200);
  const m = (r.master && typeof r.master === 'object' ? r.master : {}) as Record<string, unknown>;

  let gallery: GalleryEntry[] | null = null;
  if (Array.isArray(r.gallery)) {
    gallery = [];
    const ids = new Set<string>();
    for (const g of r.gallery.slice(0, 60)) {
      if (!g || typeof g !== 'object') continue;
      const v = g as Record<string, unknown>;
      const id = typeof v.id === 'string' && ID_RE.test(v.id) ? v.id : '';
      const src = typeof v.src === 'string' && SRC_RE.test(v.src) ? v.src : '';
      if (!id || !src || ids.has(id)) continue;
      ids.add(id);
      gallery.push({ id, src, title: cleanText(v.title, 60), caption: cleanText(v.caption, 120), category: cleanText(v.category, 60) });
    }
  }

  return {
    services: services.length > 0 ? services : DEFAULT_SERVICES,
    hours,
    closedDates,
    announcement: { enabled: Boolean(a.enabled) && Boolean(pickText(announcementText, 'ru')), text: announcementText },
    master: { name: cleanText(m.name, 60), role: cleanText(m.role, 100), bio: cleanText(m.bio, 700) },
    gallery,
    ...(typeof r.updatedAt === 'string' ? { updatedAt: r.updatedAt.slice(0, 40) } : {}),
  };
}

/** Media ids (uploaded photos) referenced by the gallery. */
export function mediaIdsOf(content: SiteContent): string[] {
  return (content.gallery ?? [])
    .map((g) => g.src.match(/^\/api\/media\/([A-Za-z0-9_-]+)$/)?.[1])
    .filter((id): id is string => Boolean(id));
}
