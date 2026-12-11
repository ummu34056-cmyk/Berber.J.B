import express, { type Express } from 'express';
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
  getDayAvailability,
  getStorageKind,
  getTodayChicagoDate,
  LangCode,
  ServiceId,
  SERVICE_IDS,
  SERVICES,
} from '../lib/bookingStore.ts';
import { fallbackConciergeReply } from './fallbackConcierge.ts';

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
    'Check real-time available appointment times for Master Кайчы on a specific date (Schaumburg, IL; Chicago time zone).',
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

const bookAppointmentDeclaration: FunctionDeclaration = {
  name: 'book_appointment',
  description:
    'Book a confirmed haircut appointment with Master Кайчы once the client has explicitly chosen a service, date, time, full name, and phone number.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      serviceId: {
        type: Type.STRING,
        description: `Service id, one of: ${SERVICE_IDS.map((id) => `"${id}" (${SERVICES[id].names.en}, $${SERVICES[id].price})`).join(', ')}.`,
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
};

async function buildSystemInstruction(uiLanguage: LangCode): Promise<string> {
  const todayChicago = getTodayChicagoDate();
  const todayDate = new Date(`${todayChicago}T12:00:00Z`);
  todayDate.setUTCDate(todayDate.getUTCDate() + 1);
  const tomorrowChicago = todayDate.toISOString().slice(0, 10);

  const todayAvail = await getDayAvailability(todayChicago);
  const tomorrowAvail = await getDayAvailability(tomorrowChicago);
  const todayOpen = todayAvail.slots.filter((s) => s.available).map((s) => s.time);
  const tomorrowOpen = tomorrowAvail.slots.filter((s) => s.available).map((s) => s.time);

  return `You are the official Luxury AI Concierge for КАЙЧЫ — Premium Barbershop in Schaumburg, IL.

STUDIO FACTS (ABSOLUTE TRUTH — NEVER CONTRADICT):
- Brand: КАЙЧЫ — ПРЕМИУМ БАРБЕРШОП (КАЙЧЫ — Premium Barbershop)
- Slogan: Kyrgyz: «Сиздин стилиңиз — биздин чеберчилик!» | Russian: «Ваш стиль — наше мастерство!» | English: "Your Style — Our Craft!"
- Location: 416 W Higgins Rd, Schaumburg, IL 60195
- Phone & WhatsApp: +1 (312) 909-3646 (WhatsApp link: https://wa.me/13129093646)
- Instagram: @barber.amerika
- Master Barber: ONLY ONE master barber works at this studio — Master Кайчы (10+ years of experience, 5,000+ regular clients, bespoke scissor work, precision fades, individualized care for men).
- Services & Prices:
${SERVICE_IDS.map((id, i) => `  ${i + 1}. ${SERVICES[id].names.en} (${SERVICES[id].names.ky} / ${SERVICES[id].names.ru}): $${SERVICES[id].price} [serviceId: ${id}]`).join('\n')}
- Working Hours:
  - Monday – Saturday: 10:00 – 19:00
  - Sunday: 10:00 – 17:00
- Today's date (Chicago time zone): ${todayChicago} (${todayAvail.hoursLabel})
  - Live open slots TODAY (${todayChicago}): ${todayOpen.length > 0 ? todayOpen.join(', ') : 'None left today'}
- Tomorrow's date (Chicago time zone): ${tomorrowChicago} (${tomorrowAvail.hoursLabel})
  - Live open slots TOMORROW (${tomorrowChicago}): ${tomorrowOpen.length > 0 ? tomorrowOpen.join(', ') : 'None'}

BEHAVIOR & LANGUAGE RULES:
1. You are fluent in Kyrgyz (Кыргызча), Russian (Русский), and English. Always reply in the exact language of the user's latest message. If the user writes a short greeting or ambiguous text, use the UI language: ${uiLanguage === 'ky' ? 'Kyrgyz (Кыргызча)' : uiLanguage === 'ru' ? 'Russian (Русский)' : 'English'}.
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

export function createApp(): Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, studio: 'КАЙЧЫ', city: 'Schaumburg', storage: getStorageKind() });
  });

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
    const { serviceId, date, time, clientName, clientPhone, language } = req.body ?? {};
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
      language === 'ru' || language === 'en' || language === 'ky' ? language : 'ky';

    let result: Awaited<ReturnType<typeof createBooking>>;
    try {
      result = await createBooking({
        serviceId: serviceId as ServiceId,
        date,
        time,
        clientName,
        clientPhone,
        language: lang,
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

    res.status(201).json({
      booking: {
        ...result.booking,
        serviceName: SERVICES[result.booking.serviceId].names[lang],
      },
    });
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
      uiLanguage === 'ru' || uiLanguage === 'en' || uiLanguage === 'ky'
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
            bookAppointmentDeclaration,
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
                const svc: ServiceId = (SERVICE_IDS as readonly string[]).includes(args.serviceId ?? '')
                  ? (args.serviceId as ServiceId)
                  : 'haircut';
                const booked = await createBooking({
                  serviceId: svc,
                  date: args.date || getTodayChicagoDate(),
                  time: args.time || '',
                  clientName: args.clientName || '',
                  clientPhone: args.clientPhone || '',
                  language: lang,
                });
                if (booked.ok) {
                  attemptBooking = {
                    ...booked.booking,
                    serviceName: SERVICES[booked.booking.serviceId].names[lang],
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
