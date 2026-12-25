import express, { type Express, type Request } from 'express';
import {
  Content,
  FunctionDeclaration,
  GenerateContentConfig,
  GenerateContentResponse,
  GoogleGenAI,
  ThinkingLevel,
  Type,
} from '@google/genai';
import {
  createBooking,
  attachPaymentSession,
  getBooking,
  getDayAvailability,
  getStorageKind,
  markBookingPaid,
  releasePendingBooking,
  runOnce,
  type BookingRecord,
  getTodayChicagoDate,
  LangCode,
  ServiceId,
  getActiveContent,
  getService,
  isBookableService,
  listServices,
  serviceName,
} from '../lib/bookingStore.ts';
import { hoursGroups } from '../lib/siteContent.ts';
import { contentMiddleware, registerContentRoutes } from './content.ts';
import { fallbackConciergeReply } from './fallbackConcierge.ts';
import { isEmailEnabled, sendNewBookingEmail, sendPaidBookingEmails, sendZelleBookingEmail } from './email.ts';
import { isZelleEnabled, zelleInstructions } from './zelle.ts';
import { isAdminEnabled, registerAdminRoutes } from './admin.ts';
import { isTelegramConfigured, notifyBookingTelegram } from './telegram.ts';
import {
  createCheckoutSession,
  expireCheckoutSession,
  getStripeMode,
  isStripeEnabled,
  retrieveCheckoutSession,
  type CheckoutSession,
} from './stripe.ts';

/**
 * Online payments (Stripe card checkout and Zelle) are switched off: clients
 * book and pay at the shop. Set ONLINE_PAYMENTS=on in the environment to
 * bring the payment buttons back (the Stripe / Zelle settings are kept).
 */
function onlinePaymentsOn(): boolean {
  return process.env.ONLINE_PAYMENTS?.trim().toLowerCase() === 'on';
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const getAvailabilityDeclaration: FunctionDeclaration = {
  name: 'get_available_slots',
  description:
    'Check real-time available appointment times at 996 Barbershop on a specific date (Schaumburg, IL; Chicago time zone).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      date: {
        type: Type.STRING,
        description: 'Target date in YYYY-MM-DD format.',
      },
    },
    required: ['date'],
  },
};

const bookAppointmentDeclaration = (): FunctionDeclaration => ({
  name: 'book_appointment',
  description:
    'Book a confirmed appointment at 996 Barbershop once the client has explicitly chosen a service, date, time, full name, and phone number.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      serviceId: {
        type: Type.STRING,
        description: `Service id, one of: ${listServices().map((s) => `"${s.id}" (${s.names.en}, $${s.price})`).join(', ')}.`,
      },
      date: {
        type: Type.STRING,
        description: 'Appointment date in YYYY-MM-DD format.',
      },
      time: {
        type: Type.STRING,
        description: 'Appointment start time in HH:MM 24-hour format (e.g., "14:00").',
      },
      clientName: {
        type: Type.STRING,
        description: 'Client full name.',
      },
      clientPhone: {
        type: Type.STRING,
        description: 'Client phone number.',
      },
    },
    required: ['serviceId', 'date', 'time', 'clientName', 'clientPhone'],
  },
});

async function buildSystemInstruction(uiLanguage: LangCode): Promise<string> {
  const todayChicago = getTodayChicagoDate();
  const todayDate = new Date(`${todayChicago}T12:00:00Z`);
  todayDate.setUTCDate(todayDate.getUTCDate() + 1);
  const tomorrowChicago = todayDate.toISOString().slice(0, 10);

  const todayAvail = await getDayAvailability(todayChicago);
  const tomorrowAvail = await getDayAvailability(tomorrowChicago);
  const todayOpen = todayAvail.slots.filter((s) => s.available).map((s) => s.time);
  const tomorrowOpen = tomorrowAvail.slots.filter((s) => s.available).map((s) => s.time);

  return `You are the official Luxury AI Concierge for 996 Barbershop — Premium Barbershop in Schaumburg, IL.

STUDIO FACTS (ABSOLUTE TRUTH — NEVER CONTRADICT):
- Brand: 996 Barbershop — ПРЕМИУМ БАРБЕРШОП (996 — Premium Barbershop)
- Slogan: Kyrgyz: «Сиздин стилиңиз — биздин чеберчилик!» | Russian: «Ваш стиль — наше мастерство!» | English: "Your Style — Our Craft!"
- Location: 416 W Higgins Rd, Schaumburg, IL 60195
- Phone & WhatsApp: +1 (312) 909-3646 (WhatsApp link: https://wa.me/13129093646)
- Instagram: @barber.amerika
- E-mail: 996barber@gmail.com
- Master Barber: ONLY ONE master barber works at this studio (do not invent a name for him; 10+ years of experience, 5,000+ regular clients, bespoke scissor work, precision fades, individualized care for men).
- Services & Prices:
${listServices().map((s, i) => `  ${i + 1}. ${s.names.en} (${s.names.ky} / ${s.names.ru}): $${s.price} [serviceId: ${s.id}]`).join('\n')}
- Working Hours:
${hoursGroups(getActiveContent(), 'en').map((g) => `  - ${g.longLabel}: ${g.time}`).join('\n')}${getActiveContent().closedDates.length > 0 ? `\n  - Closed on these dates: ${getActiveContent().closedDates.join(', ')}` : ''}
- Today's date (Chicago time zone): ${todayChicago} (${todayAvail.hoursLabel})
  - Live open slots TODAY (${todayChicago}): ${todayOpen.length > 0 ? todayOpen.join(', ') : 'None left today'}
- Tomorrow's date (Chicago time zone): ${tomorrowChicago} (${tomorrowAvail.hoursLabel})
  - Live open slots TOMORROW (${tomorrowChicago}): ${tomorrowOpen.length > 0 ? tomorrowOpen.join(', ') : 'None'}

BEHAVIOR & LANGUAGE RULES:
1. You are fluent in Kyrgyz (Кыргызча), Russian (Русский), English and Arabic (العربية). Always reply in the exact language of the user's latest message. If the user writes a short greeting or ambiguous text, use the UI language: ${uiLanguage === 'ky' ? 'Kyrgyz (Кыргызча)' : uiLanguage === 'ru' ? 'Russian (Русский)' : uiLanguage === 'ar' ? 'Arabic (العربية)' : 'English'}.
2. Keep answers concise, refined, polite, and clear—like a luxury five-star concierge.
3. Today's and tomorrow's exact live open slots are ALREADY provided above. Answer questions about today or tomorrow directly from those lists WITHOUT calling get_available_slots. Only call get_available_slots if the client asks about a different future date.
4. When a user wants to book an appointment, either guide them through choosing a Service from the list above, Date, Time, Name, and Phone, and if they give all 5 details in chat, call book_appointment to confirm it live! You can also remind them they can use the Online Booking form on the page or message directly on WhatsApp.
5. Whenever the user asks to speak directly with the barber, has special requests, or wants WhatsApp contact, provide the WhatsApp link clearly and encourage reaching out via WhatsApp.`;
}

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

const CONCIERGE_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(err: unknown): number {
  const e = err as { status?: number; code?: number; message?: string };
  if (typeof e?.status === 'number') return e.status;
  if (typeof e?.code === 'number') return e.code;
  if (typeof e?.message === 'string') {
    try {
      const parsed = JSON.parse(e.message) as { error?: { code?: number } };
      if (typeof parsed?.error?.code === 'number') return parsed.error.code;
    } catch {
      // Ignore non-JSON error message
    }
  }
  return 500;
}

function extractCleanErrorMessage(err: unknown): string {
  const e = err as { message?: string };
  const raw = e?.message || 'Unable to reach AI Concierge right now.';
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Plain text error
  }
  return raw;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function callModelWithTimeout(
  ai: GoogleGenAI,
  model: string,
  contents: Content[],
  config: GenerateContentConfig,
  timeoutMs: number,
): Promise<GenerateContentResponse> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      ai.models.generateContent({ model, contents, config }),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error('Model request timed out.') as Error & { status?: number };
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function buildConfigForModel(
  model: string,
  systemInstruction: string,
  tools: { functionDeclarations: FunctionDeclaration[] }[],
): GenerateContentConfig {
  return {
    systemInstruction,
    tools,
    thinkingConfig: {
      thinkingLevel:
        model === 'gemini-3.1-flash-lite'
          ? ThinkingLevel.MINIMAL
          : ThinkingLevel.LOW,
    },
  };
}

function getOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//.test(configured)) return configured.replace(/\/+$/, '');
  const proto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0] || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0] || req.headers.host;
  return `${proto}://${host}`;
}

function bookingView(record: BookingRecord, lang: LangCode) {
  return { ...record, serviceName: serviceName(record.serviceId, lang) };
}

/** Find the booking a Checkout session was created for. */
async function bookingForSession(sessionId: string) {
  const session = await retrieveCheckoutSession(sessionId);
  const { bookingId, date, time } = session.metadata ?? {};
  const booking = bookingId && date && time ? await getBooking(date, time, bookingId) : null;
  return { session, booking };
}

/** Rebuild a booking from the session metadata (used when the slot hold has expired). */
function bookingFromSession(session: CheckoutSession): BookingRecord | null {
  const m = session.metadata ?? {};
  if (!m.bookingId || !m.date || !m.time || !m.serviceId || !getService(m.serviceId)) {
    return null;
  }
  return {
    id: m.bookingId,
    referenceCode: m.referenceCode || '',
    serviceId: m.serviceId as ServiceId,
    price: Number(m.price) || getService(m.serviceId)?.price || 0,
    date: m.date,
    time: m.time,
    clientName: m.clientName || '',
    clientPhone: m.clientPhone || '',
    language: m.language === 'ru' || m.language === 'en' || m.language === 'ar' ? m.language : 'ky',
    createdAt: m.createdAt || new Date().toISOString(),
    paymentStatus: 'pending',
    stripeSessionId: session.id,
  };
}

export function createApp(): Express {
  const app = express();
  // 2 MB: photos uploaded from the admin panel (resized in the browser first).
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', contentMiddleware);

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      studio: '996 Barbershop',
      city: 'Schaumburg',
      storage: getStorageKind(),
      payments: onlinePaymentsOn() ? getStripeMode() : 'off',
      emails: isEmailEnabled() ? 'on' : 'off',
      zelle: onlinePaymentsOn() && isZelleEnabled() ? 'on' : 'off',
      admin: isAdminEnabled() ? 'on' : 'off',
      telegram: isTelegramConfigured() ? 'on' : 'off',
    });
  });

  registerContentRoutes(app);
  registerAdminRoutes(app);

  // Live availability endpoint
  app.get('/api/availability', async (req, res) => {
    const requestedDate =
      typeof req.query.date === 'string' && req.query.date
        ? req.query.date
        : getTodayChicagoDate();
    try {
      res.json(await getDayAvailability(requestedDate));
    } catch (err) {
      console.error('Availability error:', err);
      res.status(500).json({ error: 'Unable to load availability.' });
    }
  });

  // Create online booking endpoint
  app.post('/api/bookings', async (req, res) => {
    const { serviceId, date, time, clientName, clientPhone, language, payOnline, paymentMethod } = req.body ?? {};
    const payByZelle = onlinePaymentsOn() && paymentMethod === 'zelle' && isZelleEnabled();
    if (
      typeof serviceId !== 'string' ||
      typeof date !== 'string' ||
      typeof time !== 'string' ||
      typeof clientName !== 'string' ||
      typeof clientPhone !== 'string'
    ) {
      res.status(400).json({ error: 'Missing required booking fields.' });
      return;
    }

    const lang: LangCode =
      language === 'ru' || language === 'en' || language === 'ky' || language === 'ar' ? language : 'ky';

    let result: Awaited<ReturnType<typeof createBooking>>;
    try {
      result = await createBooking({
        serviceId: serviceId as ServiceId,
        date,
        time,
        clientName,
        clientPhone,
        language: lang,
        // Online payment only when Stripe is configured and the client chose it.
        holdForPayment:
          onlinePaymentsOn() && !payByZelle && isStripeEnabled() && (payOnline === true || paymentMethod === 'card'),
        payByZelle,
      });
    } catch (err) {
      console.error('Booking error:', err);
      res.status(500).json({ error: 'Unable to save booking right now.' });
      return;
    }

    if (!result.ok) {
      const status = result.errorCode === 'SLOT_UNAVAILABLE' ? 409 : 400;
      res.status(status).json({ error: result.message, code: result.errorCode });
      return;
    }

    const booking = result.booking;

    // Online payment: send the client to Stripe Checkout; the slot is held meanwhile.
    if (booking.paymentStatus === 'pending') {
      try {
        const session = await createCheckoutSession(
          booking,
          serviceName(booking.serviceId, lang),
          getOrigin(req),
        );
        await attachPaymentSession(booking, session.id);
        res.status(201).json({ booking: bookingView(booking, lang), checkoutUrl: session.url });
      } catch (err) {
        console.error('Stripe checkout error:', err);
        await releasePendingBooking(booking);
        res.status(502).json({ error: 'Online payment is unavailable right now. Please try again or message us on WhatsApp.', code: 'PAYMENT_UNAVAILABLE' });
      }
      return;
    }

    if (booking.paymentStatus === 'zelle_pending') {
      await Promise.all([sendZelleBookingEmail(booking), notifyBookingTelegram(booking, 'zelle')]);
      res.status(201).json({
        booking: bookingView(booking, lang),
        zelle: zelleInstructions(booking.price, booking.referenceCode),
      });
      return;
    }

    await Promise.all([sendNewBookingEmail(booking), notifyBookingTelegram(booking, 'new')]);
    res.status(201).json({ booking: bookingView(booking, lang) });
  });

  // Called after returning from Stripe Checkout: confirms a paid booking.
  app.get('/api/payments/confirm', async (req, res) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id : '';
    const lang: LangCode =
      req.query.lang === 'ru' || req.query.lang === 'en' || req.query.lang === 'ar' ? req.query.lang : 'ky';
    if (!isStripeEnabled() || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
      res.status(400).json({ error: 'Invalid payment session.' });
      return;
    }
    try {
      const { session, booking } = await bookingForSession(sessionId);
      if (session.payment_status !== 'paid') {
        res.json({ status: 'unpaid', booking: booking ? bookingView(booking, lang) : null });
        return;
      }
      if (booking?.paymentStatus === 'paid') {
        res.json({ status: 'paid', booking: bookingView(booking, lang) });
        return;
      }
      // If the hold expired, rebuild the booking and take the slot again when it is still free.
      const toConfirm = booking ?? bookingFromSession(session);
      const paid = toConfirm ? await markBookingPaid(toConfirm, session.id) : null;
      if (!paid) {
        res.status(409).json({ status: 'conflict', error: 'Payment received, but this time was taken meanwhile. Please contact us on WhatsApp.' });
        return;
      }
      // Confirmation e-mails (Resend): once per booking, even if this page is opened twice.
      if (isEmailEnabled() && (await runOnce(`email:${paid.id}`))) {
        const clientEmail = session.customer_details?.email || session.customer_email || null;
        const sent = await sendPaidBookingEmails(paid, clientEmail);
        console.log('Booking e-mails', paid.referenceCode, sent);
      }
      if (isTelegramConfigured() && (await runOnce(`telegram:${paid.id}`))) {
        await notifyBookingTelegram(paid, 'paid');
      }
      res.json({ status: 'paid', booking: bookingView(paid, lang) });
    } catch (err) {
      console.error('Payment confirm error:', err);
      res.status(502).json({ error: 'Unable to check the payment right now.' });
    }
  });

  // Called when the client cancels on the Stripe page: frees the held slot.
  app.post('/api/payments/cancel', async (req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
    if (!isStripeEnabled() || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
      res.status(400).json({ error: 'Invalid payment session.' });
      return;
    }
    try {
      const { session, booking } = await bookingForSession(sessionId);
      if (session.payment_status === 'paid') {
        res.json({ status: 'paid' });
        return;
      }
      await expireCheckoutSession(session.id);
      if (booking && booking.stripeSessionId === session.id) {
        await releasePendingBooking(booking);
      }
      res.json({ status: 'cancelled' });
    } catch (err) {
      console.error('Payment cancel error:', err);
      res.status(502).json({ error: 'Unable to cancel the payment right now.' });
    }
  });

  // Trilingual Gemini AI Concierge endpoint
  app.post('/api/chat', async (req, res) => {
    const ai = getGeminiClient();

    const { message, history = [], uiLanguage = 'ky' } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const lang: LangCode =
      uiLanguage === 'ru' || uiLanguage === 'en' || uiLanguage === 'ky' || uiLanguage === 'ar'
        ? uiLanguage
        : 'ky';

    // Without a Gemini key, answer with the rule-based concierge.
    if (!ai) {
      try {
        const fallback = await fallbackConciergeReply(message.trim(), lang);
        res.json({ ...fallback, createdBooking: null, source: 'rules' });
      } catch (err) {
        console.error('Fallback concierge error:', err);
        res.status(500).json({ error: 'Unable to answer right now.' });
      }
      return;
    }

    const safeHistory: Content[] = Array.isArray(history)
      ? history
          .filter(
            (m: unknown): m is ChatMessageInput =>
              Boolean(m) &&
              typeof (m as ChatMessageInput).text === 'string' &&
              ((m as ChatMessageInput).role === 'user' ||
                (m as ChatMessageInput).role === 'model'),
          )
          .slice(-12)
          .map((m) => ({
            role: m.role,
            parts: [{ text: m.text }],
          }))
      : [];

    const contents: Content[] = [
      ...safeHistory,
      { role: 'user', parts: [{ text: message.trim() }] },
    ];

    try {
      const tools = [
        {
          functionDeclarations: [
            getAvailabilityDeclaration,
            bookAppointmentDeclaration(),
          ],
        },
      ];

      const systemInstruction = await buildSystemInstruction(lang);
      const attemptPlan: { model: string; timeoutMs: number }[] = [
        { model: 'gemini-4-hydrogen', timeoutMs: 12000 },
        { model: 'gemini-3.1-flash-lite', timeoutMs: 12000 },
        { model: 'gemini-4-hydrogen', timeoutMs: 12000 },
      ];

      let finalResponse: GenerateContentResponse | null = null;
      let createdBooking = null;
      let suggestedSlots: { date: string; times: string[] } | null = null;
      let lastError: unknown;
      let saw429Count = 0;

      for (let idx = 0; idx < attemptPlan.length; idx += 1) {
        const { model, timeoutMs } = attemptPlan[idx];
        // If both distinct models already hit 429 quota, stop immediately
        if (idx === 2 && saw429Count >= 2) break;

        const modelConfig = buildConfigForModel(model, systemInstruction, tools);
        const turnContents: Content[] = [...contents];
        let attemptBooking = null;
        let attemptSlots: { date: string; times: string[] } | null = null;

        try {
          let response = await callModelWithTimeout(
            ai,
            model,
            turnContents,
            modelConfig,
            timeoutMs,
          );

          let loops = 0;
          while (
            response.functionCalls &&
            response.functionCalls.length > 0 &&
            loops < 3
          ) {
            loops += 1;
            const modelContent = response.candidates?.[0]?.content;
            if (!modelContent) break;
            turnContents.push(modelContent);

            const toolResponseParts = [];
            for (const call of response.functionCalls) {
              if (call.name === 'get_available_slots') {
                const args = (call.args ?? {}) as { date?: string };
                const targetDate = args.date || getTodayChicagoDate();
                const avail = await getDayAvailability(targetDate);
                const openTimes = avail.slots
                  .filter((s) => s.available)
                  .map((s) => s.time);
                attemptSlots = { date: avail.date, times: openTimes.slice(0, 6) };
                toolResponseParts.push({
                  functionResponse: {
                    id: call.id,
                    name: call.name,
                    response: {
                      date: avail.date,
                      hours: avail.hoursLabel,
                      availableTimes: openTimes,
                    },
                  },
                });
              } else if (call.name === 'book_appointment') {
                const args = (call.args ?? {}) as {
                  serviceId?: string;
                  date?: string;
                  time?: string;
                  clientName?: string;
                  clientPhone?: string;
                };
                const svc: ServiceId = isBookableService(args.serviceId ?? '')
                  ? (args.serviceId as ServiceId)
                  : (listServices()[0]?.id ?? '');
                const booked = await createBooking({
                  serviceId: svc,
                  date: args.date || getTodayChicagoDate(),
                  time: args.time || '',
                  clientName: args.clientName || '',
                  clientPhone: args.clientPhone || '',
                  language: lang,
                });
                if (booked.ok) {
                  await Promise.all([
                    sendNewBookingEmail(booked.booking),
                    notifyBookingTelegram(booked.booking, 'new'),
                  ]);
                  attemptBooking = {
                    ...booked.booking,
                    serviceName: serviceName(booked.booking.serviceId, lang),
                  };
                }
                toolResponseParts.push({
                  functionResponse: {
                    id: call.id,
                    name: call.name,
                    response: booked.ok
                      ? { success: true, booking: booked.booking }
                      : { success: false, error: booked.message },
                  },
                });
              }
            }

            turnContents.push({
              role: 'user',
              parts: toolResponseParts,
            });

            response = await callModelWithTimeout(
              ai,
              model,
              turnContents,
              modelConfig,
              timeoutMs,
            );
          }

          finalResponse = response;
          createdBooking = attemptBooking;
          suggestedSlots = attemptSlots;
          break;
        } catch (err) {
          lastError = err;
          const status = getErrorStatus(err);
          if (status === 429) saw429Count += 1;
          console.warn(`Concierge ${model} attempt ${idx + 1} failed:`, status);
          if (!isRetryableStatus(status)) {
            throw err;
          }
          if (idx + 1 < attemptPlan.length && !(idx === 1 && saw429Count >= 2)) {
            await sleep(300 + idx * 200);
          }
        }
      }

      if (!finalResponse) {
        throw lastError || new Error('Unable to reach AI Concierge right now.');
      }

      const emptyFallback =
        lang === 'ru'
          ? 'Извините, не удалось сформировать ответ. Напишите нам в WhatsApp: +1 (312) 909-3646.'
          : lang === 'en'
            ? 'Sorry, I could not generate a reply. Please message us on WhatsApp: +1 (312) 909-3646.'
            : lang === 'ar'
              ? 'عذرًا، تعذّر إعداد الرد. راسلنا على واتساب: +1 (312) 909-3646.'
            : 'Кечиресиз, жооп түзүүдө ката кетти. WhatsApp аркылуу байланышып көрүңүз: +1 (312) 909-3646.';

      const replyText = finalResponse.text?.trim() || emptyFallback;

      res.json({
        reply: replyText,
        createdBooking,
        suggestedSlots,
      });
    } catch (err: unknown) {
      const status = getErrorStatus(err);
      console.error('Gemini API error:', status, extractCleanErrorMessage(err));
      // Gemini unavailable (quota, outage, bad key): answer with the rules instead.
      try {
        const fallback = await fallbackConciergeReply(message.trim(), lang);
        res.json({ ...fallback, createdBooking: null, source: 'rules' });
      } catch {
        res.status(status >= 400 && status < 600 ? status : 500).json({
          error: extractCleanErrorMessage(err),
          code: status === 429 ? 'QUOTA_EXCEEDED' : 'UPSTREAM_ERROR',
        });
      }
    }
  });

  return app;
}
