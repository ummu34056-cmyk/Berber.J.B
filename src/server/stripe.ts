// Minimal Stripe Checkout client (REST API over fetch, no SDK).
// Set STRIPE_SECRET_KEY to a test key (sk_test_...) from the Stripe sandbox.
import type { BookingRecord, LangCode } from '../lib/bookingStore.ts';

const STRIPE_API = 'https://api.stripe.com/v1';

export interface CheckoutSession {
  id: string;
  url: string | null;
  status: 'open' | 'complete' | 'expired';
  payment_status: 'paid' | 'unpaid' | 'no_payment_required';
  client_reference_id: string | null;
  metadata: Record<string, string>;
  customer_email?: string | null;
  customer_details?: { email?: string | null; name?: string | null } | null;
}

function getSecretKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key ? key : null;
}

export function isStripeEnabled(): boolean {
  return getSecretKey() !== null;
}

export function getStripeMode(): 'off' | 'test' | 'live' {
  const key = getSecretKey();
  if (!key) return 'off';
  return key.includes('_test_') ? 'test' : 'live';
}

async function stripeRequest<T>(
  method: 'GET' | 'POST',
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  const key = getSecretKey();
  if (!key) throw new Error('STRIPE_SECRET_KEY is not configured.');
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const res = await fetch(`${STRIPE_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body,
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(`Stripe error ${res.status}: ${data.error?.message || 'unknown'}`);
  }
  return data;
}

const STRIPE_LOCALES: Record<LangCode, string> = { ky: 'ru', ru: 'ru', en: 'en', ar: 'auto' };

export async function createCheckoutSession(
  booking: BookingRecord,
  serviceName: string,
  origin: string,
): Promise<CheckoutSession> {
  const back = (status: string) =>
    `${origin}/?payment=${status}&session_id={CHECKOUT_SESSION_ID}#booking`;
  return stripeRequest<CheckoutSession>('POST', '/checkout/sessions', {
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(Math.round(booking.price * 100)),
    'line_items[0][price_data][product_data][name]': `996 Barbershop — ${serviceName}`,
    'line_items[0][price_data][product_data][description]': `${booking.date} ${booking.time} · ${booking.referenceCode}`,
    success_url: back('success'),
    cancel_url: back('cancel'),
    client_reference_id: booking.id,
    'metadata[bookingId]': booking.id,
    'metadata[date]': booking.date,
    'metadata[time]': booking.time,
    'metadata[referenceCode]': booking.referenceCode,
    'metadata[serviceId]': booking.serviceId,
    'metadata[price]': String(booking.price),
    'metadata[clientName]': booking.clientName.slice(0, 200),
    'metadata[clientPhone]': booking.clientPhone.slice(0, 100),
    'metadata[language]': booking.language,
    'metadata[createdAt]': booking.createdAt,
    locale: STRIPE_LOCALES[booking.language] || 'auto',
    // Stripe's minimum: the slot hold (35 min) outlives the session.
    expires_at: String(Math.floor(Date.now() / 1000) + 31 * 60),
  });
}

export async function retrieveCheckoutSession(sessionId: string): Promise<CheckoutSession> {
  return stripeRequest<CheckoutSession>('GET', `/checkout/sessions/${encodeURIComponent(sessionId)}`);
}

/** Expire an open session so it can no longer be paid. Errors (already expired/complete) are ignored. */
export async function expireCheckoutSession(sessionId: string): Promise<void> {
  try {
    await stripeRequest('POST', `/checkout/sessions/${encodeURIComponent(sessionId)}/expire`, {});
  } catch {
    // Not open any more: nothing to do.
  }
}
