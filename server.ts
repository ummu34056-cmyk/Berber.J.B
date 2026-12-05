import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  Content,
  FunctionDeclaration,
  GoogleGenAI,
  Type,
} from '@google/genai';
import {
  createBooking,
  getDayAvailability,
  getTodayChicagoDate,
  LangCode,
  ServiceId,
  SERVICES,
} from './src/lib/bookingStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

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
    'Check real-time available haircut appointment times for Master J.Baatyr on a specific date in Chicago.',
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
    'Book a confirmed haircut appointment with Master J.Baatyr once the client has explicitly chosen a service (kids or adults), date, time, full name, and phone number.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      serviceId: {
        type: Type.STRING,
        description: 'Must be "kids" ($30) or "adults" ($50).',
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

function buildSystemInstruction(uiLanguage: LangCode): string {
  const todayChicago = getTodayChicagoDate();
  return `You are the official Luxury AI Concierge for J.BAATYR — Premium Barbershop in Chicago, IL.

STUDIO FACTS (ABSOLUTE TRUTH — NEVER CONTRADICT):
- Brand: J.BAATYR — ПРЕМИУМ БАРБЕРШОП (J.BAATYR — Premium Barbershop)
- Slogan: Kyrgyz: «Сиздин стилиңиз — биздин чеберчилик!» | Russian: «Ваш стиль — наше мастерство!» | English: "Your Style — Our Craft!"
- Location: 418 N State St, River North, Chicago, IL 60654
- Phone & WhatsApp: +1 (312) 555-0199 (WhatsApp link: https://wa.me/13125550199)
- Instagram: @j.baatyr.barber
- Master Barber: ONLY ONE master barber works at this studio — Master J.Baatyr (10+ years of experience, 5,000+ regular clients, bespoke scissor work, precision fades, individualized care for men and boys).
- Services & Prices:
  1. Kids Haircut (Балдарга чач кыркуу / Детская стрижка): $30
  2. Adult Haircut (Чоңдорго чач кыркуу / Мужская стрижка): $50
- Working Hours:
  - Monday – Saturday: 09:00 – 20:00
  - Sunday: 10:00 – 18:00
- Today's date in Chicago: ${todayChicago}

BEHAVIOR & LANGUAGE RULES:
1. You are fluent in Kyrgyz (Кыргызча), Russian (Русский), and English. Always reply in the exact language of the user's latest message. If the user writes a short greeting or ambiguous text, use the UI language: ${uiLanguage === 'ky' ? 'Kyrgyz (Кыргызча)' : uiLanguage === 'ru' ? 'Russian (Русский)' : 'English'}.
2. Keep answers concise, refined, polite, and clear—like a luxury five-star concierge.
3. Whenever a user asks about free/available times for today, tomorrow, or any specific date, ALWAYS call get_available_slots first so you suggest real available slots.
4. When a user wants to book an appointment, either guide them through choosing Service (Kids $30 or Adults $50), Date, Time, Name, and Phone, and if they give all 5 details in chat, call book_appointment to confirm it live! You can also remind them they can use the Online Booking form on the page or message directly on WhatsApp.
5. Whenever the user asks to speak directly with the barber, has special requests, or wants WhatsApp contact, provide the WhatsApp link clearly and encourage reaching out via WhatsApp.`;
}

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, studio: 'J.BAATYR', city: 'Chicago' });
  });

  // Live availability endpoint
  app.get('/api/availability', (req, res) => {
    const requestedDate =
      typeof req.query.date === 'string' && req.query.date
        ? req.query.date
        : getTodayChicagoDate();
    const availability = getDayAvailability(requestedDate);
    res.json(availability);
  });

  // Create online booking endpoint
  app.post('/api/bookings', (req, res) => {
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

    const result = createBooking({
      serviceId: serviceId as ServiceId,
      date,
      time,
      clientName,
      clientPhone,
      language: lang,
    });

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
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const { message, history = [], uiLanguage = 'ky' } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const lang: LangCode =
      uiLanguage === 'ru' || uiLanguage === 'en' || uiLanguage === 'ky'
        ? uiLanguage
        : 'ky';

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

      let response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(lang),
          tools,
        },
      });

      let createdBooking = null;
      let suggestedSlots: { date: string; times: string[] } | null = null;
      let loops = 0;

      // Resolve any tool calls (up to 3 rounds)
      while (response.functionCalls && response.functionCalls.length > 0 && loops < 3) {
        loops += 1;
        const modelContent = response.candidates?.[0]?.content;
        if (!modelContent) break;
        contents.push(modelContent);

        const toolResponseParts = [];
        for (const call of response.functionCalls) {
          if (call.name === 'get_available_slots') {
            const args = (call.args ?? {}) as { date?: string };
            const targetDate = args.date || getTodayChicagoDate();
            const avail = getDayAvailability(targetDate);
            const openTimes = avail.slots
              .filter((s) => s.available)
              .map((s) => s.time);
            suggestedSlots = { date: avail.date, times: openTimes.slice(0, 6) };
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
            const svc: ServiceId = args.serviceId === 'kids' ? 'kids' : 'adults';
            const booked = createBooking({
              serviceId: svc,
              date: args.date || getTodayChicagoDate(),
              time: args.time || '',
              clientName: args.clientName || '',
              clientPhone: args.clientPhone || '',
              language: lang,
            });
            if (booked.ok) {
              createdBooking = {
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

        contents.push({
          role: 'user',
          parts: toolResponseParts,
        });

        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: buildSystemInstruction(lang),
            tools,
          },
        });
      }

      const replyText =
        response.text?.trim() ||
        'Кечиресиз, жооп түзүүдө ката кетти. WhatsApp аркылуу байланышып көрүңүз.';

      res.json({
        reply: replyText,
        createdBooking,
        suggestedSlots,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const errMessage =
        errorObj?.message || 'Unable to reach AI Concierge right now.';
      console.error('Gemini API error:', errMessage);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: errMessage,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`J.BAATYR Barbershop server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
