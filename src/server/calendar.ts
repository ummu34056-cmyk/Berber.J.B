import type { BookingRecord } from '../lib/bookingStore.ts';
import { SERVICES } from '../lib/bookingStore.ts';

/**
 * iCalendar (.ics) feed of bookings, for subscribing from the barber's phone
 * (iPhone Calendar, Google Calendar). Times are in America/Chicago.
 */

const SLOT_MINUTES = 30;

const VTIMEZONE_CHICAGO = [
  'BEGIN:VTIMEZONE',
  'TZID:America/Chicago',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:-0600',
  'TZOFFSETTO:-0500',
  'TZNAME:CDT',
  'DTSTART:19700308T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:-0500',
  'TZOFFSETTO:-0600',
  'TZNAME:CST',
  'DTSTART:19701101T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Fold lines longer than 75 octets (RFC 5545), without splitting UTF-8 characters. */
function fold(line: string): string {
  const parts: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = Buffer.byteLength(ch);
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

function localStamp(date: string, time: string, addMinutes = 0): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + addMinutes;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${date.replace(/-/g, '')}T${hh}${mm}00`;
}

function utcStamp(iso: string): string {
  const d = new Date(iso);
  const valid = Number.isNaN(d.getTime()) ? new Date() : d;
  return valid.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function paymentLabel(b: BookingRecord): string {
  switch (b.paymentStatus) {
    case 'paid':
      return b.paidVia === 'zelle' ? 'оплачено (Zelle)' : b.paidVia === 'cash' ? 'оплачено в салоне' : 'оплачено картой';
    case 'zelle_pending':
      return 'ждёт оплаты Zelle';
    default:
      return 'оплата в салоне';
  }
}

export function buildCalendar(bookings: BookingRecord[], siteUrl: string): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//996 Barbershop//Bookings//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:996 Barbershop — записи',
    'X-WR-TIMEZONE:America/Chicago',
    'REFRESH-INTERVAL;VALUE=DURATION:PT15M',
    'X-PUBLISHED-TTL:PT15M',
    ...VTIMEZONE_CHICAGO,
  ];

  for (const b of bookings) {
    // Unpaid card checkouts only hold the slot for a few minutes.
    if (b.paymentStatus === 'pending') continue;
    const blocked = b.kind === 'blocked';
    const service = SERVICES[b.serviceId]?.names.ru ?? b.serviceId;
    const summary = blocked ? 'Закрыто' : `${b.clientName} — ${service}`;
    const description = blocked
      ? 'Время закрыто в админ-панели'
      : [
          `Услуга: ${service} ($${b.price})`,
          `Телефон: ${b.clientPhone || '—'}`,
          `Оплата: ${paymentLabel(b)}`,
          b.referenceCode ? `Номер брони: ${b.referenceCode}` : '',
          `Админ-панель: ${siteUrl}/admin`,
        ]
          .filter(Boolean)
          .join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${b.id}@996barbershop`,
      `DTSTAMP:${utcStamp(b.createdAt)}`,
      `DTSTART;TZID=America/Chicago:${localStamp(b.date, b.time)}`,
      `DTEND;TZID=America/Chicago:${localStamp(b.date, b.time, SLOT_MINUTES)}`,
      `SUMMARY:${escapeText(summary)}`,
      `DESCRIPTION:${escapeText(description)}`,
      'LOCATION:416 W Higgins Rd\\, Schaumburg\\, IL 60195',
      blocked ? 'TRANSP:OPAQUE' : 'STATUS:CONFIRMED',
    );
    if (!blocked) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeText(summary)}`,
        'TRIGGER:-PT30M',
        'END:VALARM',
      );
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
