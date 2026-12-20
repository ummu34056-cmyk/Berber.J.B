// Booking e-mails sent through Resend (https://resend.com) after a successful payment.
//
// Environment:
//   RESEND_API_KEY  – required to send anything.
//   RESEND_FROM     – sender, e.g. "996 Barbershop <booking@your-domain.com>" (domain verified in Resend).
//                     Defaults to Resend's test sender, which can only deliver to the e-mail
//                     address of your own Resend account.
//   NOTIFY_EMAIL    – where the shop receives a copy of every paid booking (optional).
import { SERVICES, type BookingRecord, type LangCode } from '../lib/bookingStore.ts';

const RESEND_API = 'https://api.resend.com/emails';
const DEFAULT_FROM = '996 Barbershop <onboarding@resend.dev>';

const SHOP = {
  name: '996 Barbershop',
  address: '416 W Higgins Rd, Schaumburg, IL 60195',
  phone: '+1 (312) 909-3646',
  whatsapp: 'https://wa.me/13129093646',
  maps: 'https://www.google.com/maps/search/?api=1&query=416+W+Higgins+Rd+Schaumburg+IL+60195',
};

export function isEmailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TEXT: Record<LangCode, {
  subject: (ref: string) => string;
  title: string;
  intro: (name: string) => string;
  service: string;
  date: string;
  time: string;
  paid: string;
  ref: string;
  address: string;
  contact: string;
  footer: string;
}> = {
  ru: {
    subject: (ref) => `Запись подтверждена и оплачена — ${ref}`,
    title: 'Запись подтверждена',
    intro: (name) => `${name}, спасибо! Оплата прошла успешно, ждём вас.`,
    service: 'Услуга',
    date: 'Дата',
    time: 'Время',
    paid: 'Оплачено онлайн',
    ref: 'Номер брони',
    address: 'Адрес',
    contact: 'Если нужно перенести запись, напишите нам в WhatsApp или позвоните',
    footer: 'Это письмо отправлено автоматически после оплаты на сайте.',
  },
  ky: {
    subject: (ref) => `Жазылуу ырасталды жана төлөндү — ${ref}`,
    title: 'Жазылуу ырасталды',
    intro: (name) => `${name}, рахмат! Төлөм ийгиликтүү өттү, сизди күтөбүз.`,
    service: 'Кызмат',
    date: 'Күнү',
    time: 'Убактысы',
    paid: 'Онлайн төлөндү',
    ref: 'Брон номери',
    address: 'Дарек',
    contact: 'Убакытты которуу керек болсо, WhatsApp аркылуу жазыңыз же чалыңыз',
    footer: 'Бул кат сайтта төлөгөндөн кийин автоматтык түрдө жөнөтүлдү.',
  },
  en: {
    subject: (ref) => `Booking confirmed and paid — ${ref}`,
    title: 'Booking confirmed',
    intro: (name) => `Thank you, ${name}! Your payment went through — see you soon.`,
    service: 'Service',
    date: 'Date',
    time: 'Time',
    paid: 'Paid online',
    ref: 'Booking number',
    address: 'Address',
    contact: 'Need to reschedule? Message us on WhatsApp or call',
    footer: 'This e-mail was sent automatically after your payment on our website.',
  },
  ar: {
    subject: (ref) => `تم تأكيد الحجز والدفع — ${ref}`,
    title: 'تم تأكيد الحجز',
    intro: (name) => `شكرًا ${name}! تم الدفع بنجاح، بانتظارك.`,
    service: 'الخدمة',
    date: 'التاريخ',
    time: 'الوقت',
    paid: 'تم الدفع أونلاين',
    ref: 'رقم الحجز',
    address: 'العنوان',
    contact: 'لتغيير الموعد راسلنا على واتساب أو اتصل بنا',
    footer: 'أُرسلت هذه الرسالة تلقائيًا بعد الدفع على موقعنا.',
  },
};

function row(label: string, value: string): string {
  return `<tr><td style="padding:8px 0;color:#9a8f7e;font-size:14px">${label}</td><td style="padding:8px 0;color:#1a1612;font-size:15px;font-weight:600;text-align:right">${value}</td></tr>`;
}

function clientEmailHtml(b: BookingRecord): { subject: string; html: string; text: string } {
  const t = TEXT[b.language] ?? TEXT.ru;
  const service = escapeHtml(SERVICES[b.serviceId]?.names[b.language] ?? b.serviceId);
  const name = escapeHtml(b.clientName);
  const html = `<!doctype html><html><body style="margin:0;background:#f5f1ea;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1ea;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e8dfcf">
<tr><td style="background:#0b0907;padding:22px 28px;color:#dfb456;font-size:22px;font-weight:700;letter-spacing:2px">996 <span style="font-size:12px;letter-spacing:4px;color:#f6f1e7">BARBERSHOP</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 8px;font-size:24px;color:#1a1612">${t.title} ✓</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#4a4339">${t.intro(name)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee5d6;border-bottom:1px solid #eee5d6">
${row(t.service, service)}
${row(t.date, escapeHtml(b.date))}
${row(t.time, escapeHtml(b.time))}
${row(t.paid, `$${b.price}`)}
${row(t.ref, escapeHtml(b.referenceCode))}
</table>
<p style="margin:20px 0 4px;font-size:14px;color:#9a8f7e">${t.address}</p>
<p style="margin:0 0 20px;font-size:15px"><a href="${SHOP.maps}" style="color:#1a1612">${SHOP.address}</a></p>
<p style="margin:0;font-size:14px;line-height:1.5;color:#4a4339">${t.contact}: <a href="${SHOP.whatsapp}" style="color:#b8862f;font-weight:600">WhatsApp</a> · <a href="tel:+13129093646" style="color:#b8862f;font-weight:600">${SHOP.phone}</a></p>
</td></tr>
<tr><td style="padding:16px 28px;background:#faf7f1;color:#9a8f7e;font-size:12px">${t.footer}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    `${t.title}`,
    t.intro(b.clientName),
    `${t.service}: ${SERVICES[b.serviceId]?.names[b.language] ?? b.serviceId}`,
    `${t.date}: ${b.date}`,
    `${t.time}: ${b.time}`,
    `${t.paid}: $${b.price}`,
    `${t.ref}: ${b.referenceCode}`,
    `${t.address}: ${SHOP.address}`,
    `WhatsApp: ${SHOP.whatsapp} · ${SHOP.phone}`,
  ].join('\n');
  return { subject: t.subject(b.referenceCode), html, text };
}

function shopEmail(
  b: BookingRecord,
  clientEmail: string | null,
  kind: 'paid' | 'zelle' | 'shop' = 'paid',
): { subject: string; html: string; text: string } {
  const service = SERVICES[b.serviceId]?.names.ru ?? b.serviceId;
  const lines: [string, string][] = [
    ['Услуга', service],
    ['Дата', b.date],
    ['Время', b.time],
    kind === 'zelle'
      ? ['Оплата', `Zelle — $${b.price}, проверьте перевод с комментарием ${b.referenceCode}`]
      : kind === 'shop'
        ? ['Цена', `$${b.price}, оплата в салоне`]
        : ['Оплачено', `$${b.price}`],
    ['Клиент', b.clientName],
    ['Телефон', b.clientPhone],
    ['Email', clientEmail || '—'],
    ['Номер брони', b.referenceCode],
  ];
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1a1612">
<h2 style="margin:0 0 12px">${
    kind === 'zelle' ? 'Новая запись — оплата через Zelle' : kind === 'shop' ? 'Новая запись' : 'Новая оплаченная запись'
  }</h2>
<table cellpadding="6" style="border-collapse:collapse">${lines
    .map(([k, v]) => `<tr><td style="color:#8a7f6e">${k}</td><td><b>${escapeHtml(v)}</b></td></tr>`)
    .join('')}</table></div>`;
  return {
    subject:
      kind === 'zelle'
        ? `Zelle: проверьте перевод $${b.price} — ${service}, ${b.date} ${b.time} (${b.referenceCode})`
        : kind === 'shop'
          ? `Новая запись: ${b.clientName}, ${service}, ${b.date} ${b.time} (${b.referenceCode})`
          : `Новая запись: ${service}, ${b.date} ${b.time} — $${b.price}`,
    html,
    text: lines.map(([k, v]) => `${k}: ${v}`).join('\n'),
  };
}

async function sendEmail(to: string, message: { subject: string; html: string; text: string }, replyTo?: string) {
  const res = await fetch(RESEND_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM?.trim() || DEFAULT_FROM,
      to: [to],
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Resend error ${res.status}: ${body.slice(0, 300)}`);
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Send the confirmation to the client and a notification to the shop.
 * Never throws: a failed e-mail must not break the payment confirmation.
 */
export async function sendPaidBookingEmails(
  booking: BookingRecord,
  clientEmail: string | null,
): Promise<{ client: 'sent' | 'skipped' | 'failed'; shop: 'sent' | 'skipped' | 'failed' }> {
  const result = { client: 'skipped' as 'sent' | 'skipped' | 'failed', shop: 'skipped' as 'sent' | 'skipped' | 'failed' };
  if (!isEmailEnabled()) return result;

  const shopTo = process.env.NOTIFY_EMAIL?.trim();
  const tasks: Promise<void>[] = [];

  if (clientEmail && EMAIL_RE.test(clientEmail)) {
    tasks.push(
      sendEmail(clientEmail, clientEmailHtml(booking), shopTo && EMAIL_RE.test(shopTo) ? shopTo : undefined)
        .then(() => { result.client = 'sent'; })
        .catch((err) => { result.client = 'failed'; console.error('Client e-mail failed:', err); }),
    );
  }
  if (shopTo && EMAIL_RE.test(shopTo)) {
    tasks.push(
      sendEmail(shopTo, shopEmail(booking, clientEmail), clientEmail && EMAIL_RE.test(clientEmail) ? clientEmail : undefined)
        .then(() => { result.shop = 'sent'; })
        .catch((err) => { result.shop = 'failed'; console.error('Shop e-mail failed:', err); }),
    );
  }
  await Promise.all(tasks);
  return result;
}

async function notifyShop(booking: BookingRecord, kind: 'zelle' | 'shop'): Promise<'sent' | 'skipped' | 'failed'> {
  const shopTo = process.env.NOTIFY_EMAIL?.trim();
  if (!isEmailEnabled() || !shopTo || !EMAIL_RE.test(shopTo)) return 'skipped';
  try {
    await sendEmail(shopTo, shopEmail(booking, null, kind));
    return 'sent';
  } catch (err) {
    console.error('Shop e-mail failed:', err);
    return 'failed';
  }
}

/** Tell the shop about a booking the client will pay by Zelle. Never throws. */
export function sendZelleBookingEmail(booking: BookingRecord): Promise<'sent' | 'skipped' | 'failed'> {
  return notifyShop(booking, 'zelle');
}

/** Tell the shop about a new booking paid at the shop. Never throws. */
export function sendNewBookingEmail(booking: BookingRecord): Promise<'sent' | 'skipped' | 'failed'> {
  return notifyShop(booking, 'shop');
}
