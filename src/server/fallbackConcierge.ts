// Rule-based concierge used when no Gemini API key is configured, or when the
// Gemini API fails. It answers the common questions (prices, hours, address,
// contacts, open slots for today / tomorrow, how to book) in Kyrgyz, Russian
// and English, using the live booking data.
import {
  getDayAvailability,
  getTodayChicagoDate,
  getActiveContent,
  listServices,
  type LangCode,
} from '../lib/bookingStore.ts';
import { hoursGroups } from '../lib/siteContent.ts';

const PHONE = '+1 (312) 909-3646';
const EMAIL = '996barber@gmail.com';
const WHATSAPP = 'https://wa.me/13129093646';
const INSTAGRAM = '@barber.amerika';
const ADDRESS = '416 W Higgins Rd, Schaumburg, IL 60195';

type Intent =
  | 'greeting'
  | 'thanks'
  | 'price'
  | 'hours'
  | 'availability'
  | 'booking'
  | 'address'
  | 'contact'
  | 'master';

const INTENT_PATTERNS: Record<Intent, RegExp> = {
  greeting: /(\b(?:салам|саламатсыз|ассалам|привет|здравств|добрый|hello|hi|hey|good (morning|afternoon|evening)))/i,
  thanks: /(рахмат|ыракмат|спасибо|благодар|thank)/i,
  price: /(баа|прайс|фейд|сакал|борода|бород|бритьё|бритье|воск|чистка|окантовк|beard|fade|wax|shave|line ?up|facial|face clean|(?<!саат )канча|сом\b|доллар|(?<!во )сколько|цен|стоим|прайс|\$|price|cost|how much|fee)/i,
  hours: /(иш убакт|график|режим|саат канча|качан ачыл|качан жабыл|часы работ|во сколько|открыт|закрыв|работаете|hours|open(ing)? hours|when (do you )?(open|close))/i,
  availability: /(бош|бүгүн|бугун|эртең|эртен|свобод|сегодня|завтра|окно|free|available|availability|open (time|slot)|slot|today|tomorrow)/i,
  booking: /(жазыл|запис|бронь|заброн|book|appointment|reserve|schedule)/i,
  address: /(дарек|кайда|жайгаш|адрес|где |где\?|где$|наход|карта|address|where|location|map|direction)/i,
  contact: /(whatsapp|ватсап|вотсап|телефон|номер|байланыш|звон|связ|instagram|инстаграм|phone|call|contact|number|почт|email|e-mail|mail|gmail)/i,
  master: /(мастер|чебер|барбер|опыт|тажрыйба|master|barber|experience|who)/i,
};

const KYRGYZ_HINT = /[үөң]|\b(салам|канча|бар(бы)?|кандай|кайда|бүгүн|бугун|эртең|эртен|жазыл|рахмат|барбы|убакыт|баа)/i;

function detectLanguage(message: string, uiLanguage: LangCode): LangCode {
  if (KYRGYZ_HINT.test(message)) return 'ky';
  if (/[а-яё]/i.test(message)) return uiLanguage === 'ky' ? 'ky' : 'ru';
  if (/[a-z]/i.test(message)) return 'en';
  return uiLanguage;
}

function detectIntents(message: string): Set<Intent> {
  const found = new Set<Intent>();
  for (const [intent, pattern] of Object.entries(INTENT_PATTERNS) as [Intent, RegExp][]) {
    if (pattern.test(message)) found.add(intent);
  }
  return found;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function wantsTomorrow(message: string): boolean {
  return /(эртең|эртен|завтра|tomorrow)/i.test(message);
}

async function availabilityText(lang: LangCode, message: string, withHint: boolean) {
  const today = getTodayChicagoDate();
  const tomorrow = addDays(today, 1);
  const askTomorrow = wantsTomorrow(message);
  const date = askTomorrow ? tomorrow : today;
  const avail = await getDayAvailability(date);
  let open = avail.slots.filter((s) => s.available).map((s) => s.time);
  let shownDate = date;
  let movedToTomorrow = false;

  // Nothing left today: offer tomorrow instead.
  if (open.length === 0 && !askTomorrow) {
    const next = await getDayAvailability(tomorrow);
    open = next.slots.filter((s) => s.available).map((s) => s.time);
    shownDate = tomorrow;
    movedToTomorrow = true;
  }

  const list = open.slice(0, 10).join(', ');
  const more = open.length > 10 ? ` (+${open.length - 10})` : '';
  const isTomorrow = shownDate === tomorrow;

  const text = {
    ky: open.length === 0
      ? `Тилекке каршы, ${isTomorrow ? 'эртеңкиге' : 'бүгүнкүгө'} бош убакыт калган жок. WhatsApp аркылуу жазыңыз: ${WHATSAPP}`
      : `${movedToTomorrow ? 'Бүгүнкүгө бош убакыт калган жок. ' : ''}**${isTomorrow ? 'Эртең' : 'Бүгүн'} (${shownDate})** бош убакыттар: **${list}**${more}.${withHint ? '\nЖазылуу үчүн төмөндөгү «Жазылуу формасын ачуу» баскычын басыңыз.' : ''}`,
    ru: open.length === 0
      ? `К сожалению, на ${isTomorrow ? 'завтра' : 'сегодня'} свободного времени нет. Напишите нам в WhatsApp: ${WHATSAPP}`
      : `${movedToTomorrow ? 'На сегодня свободного времени уже нет. ' : ''}Свободное время **${isTomorrow ? 'на завтра' : 'на сегодня'} (${shownDate})**: **${list}**${more}.${withHint ? '\nЧтобы записаться, нажмите «К форме записи» ниже.' : ''}`,
    en: open.length === 0
      ? `Sorry, there are no open times ${isTomorrow ? 'tomorrow' : 'today'}. Message us on WhatsApp: ${WHATSAPP}`
      : `${movedToTomorrow ? 'Today is fully booked. ' : ''}Open times **${isTomorrow ? 'tomorrow' : 'today'} (${shownDate})**: **${list}**${more}.${withHint ? '\nTo book, tap "Go to Booking Form" below.' : ''}`,
  }[lang];

  return { text, slots: open.length ? { date: shownDate, times: open.slice(0, 6) } : null };
}

function priceList(lang: LangCode): string {
  return listServices()
    .map((s) => `• **${s.names[lang]} — $${s.price}**`)
    .join('\n');
}

const PRICES_TITLE: Record<LangCode, string> = { ky: 'Баалар:', ru: 'Цены:', en: 'Prices:' };

const HOURS_TITLE: Record<LangCode, string> = {
  ky: 'Иш убактысы:',
  ru: 'График работы:',
  en: 'Working hours:',
};

const CLOSED_DATES_TITLE: Record<LangCode, string> = {
  ky: 'Жабык күндөр',
  ru: 'Не работаем',
  en: 'Closed on',
};

/** Hours as set in the admin panel. */
function hoursText(lang: LangCode): string {
  const content = getActiveContent();
  const today = getTodayChicagoDate();
  const lines = hoursGroups(content, lang).map((g) => `• **${g.longLabel}: ${g.time}**`);
  const upcoming = content.closedDates.filter((d) => d >= today).slice(0, 5);
  if (upcoming.length > 0) lines.push(`• ${CLOSED_DATES_TITLE[lang]}: **${upcoming.join(', ')}**`);
  return `${HOURS_TITLE[lang]}\n${lines.join('\n')}`;
}

const REPLIES: Record<Exclude<Intent, 'availability' | 'price' | 'hours'>, Record<LangCode, string>> = {
  greeting: {
    ky: 'Саламатсызбы! 996 Barbershop барбершопуна кош келиңиз. Баалар, иш убактысы, бош убакыт же дарек боюнча суроо бериңиз.',
    ru: 'Здравствуйте! Добро пожаловать в 996 Barbershop. Спросите о ценах, графике работы, свободном времени или адресе.',
    en: 'Hello! Welcome to 996 Barbershop. Ask me about prices, working hours, open times or our address.',
  },
  thanks: {
    ky: 'Рахмат сизге! Күтүп калабыз. Суроолоруңуз болсо, жазыңыз.',
    ru: 'Спасибо вам! Будем рады видеть. Если есть вопросы — пишите.',
    en: 'Thank you! We look forward to seeing you. Ask anytime.',
  },
  booking: {
    ky: 'Жазылуу абдан оңой: төмөндөгү **«Жазылуу формасын ачуу»** баскычын басып, кызматты, күндү жана убакытты тандаңыз. Же WhatsApp аркылуу жазыңыз: ' + WHATSAPP,
    ru: 'Записаться просто: нажмите **«К форме записи»** ниже и выберите услугу, дату и время. Или напишите в WhatsApp: ' + WHATSAPP,
    en: 'Booking is easy: tap **"Go to Booking Form"** below and choose the service, date and time. Or message us on WhatsApp: ' + WHATSAPP,
  },
  address: {
    ky: `Дарегибиз: **${ADDRESS}**`,
    ru: `Наш адрес: **${ADDRESS}**`,
    en: `Our address: **${ADDRESS}**`,
  },
  contact: {
    ky: `Байланыш:\n• Телефон / WhatsApp: **${PHONE}**\n• WhatsApp: ${WHATSAPP}\n• Instagram: **${INSTAGRAM}**\n• Email: **${EMAIL}**`,
    ru: `Контакты:\n• Телефон / WhatsApp: **${PHONE}**\n• WhatsApp: ${WHATSAPP}\n• Instagram: **${INSTAGRAM}**\n• Email: **${EMAIL}**`,
    en: `Contacts:\n• Phone / WhatsApp: **${PHONE}**\n• WhatsApp: ${WHATSAPP}\n• Instagram: **${INSTAGRAM}**\n• Email: **${EMAIL}**`,
  },
  master: {
    ky: 'Студияда тажрыйбалуу мастер иштейт: **10 жылдан ашык тажрыйба**, 5 000+ туруктуу кардар. Эркектер үчүн чач кыркуу жана сакал.',
    ru: 'В студии работает опытный мастер: **более 10 лет опыта**, 5 000+ постоянных клиентов. Мужские стрижки и уход за бородой.',
    en: 'An experienced master barber works at the studio: **10+ years of experience**, 5,000+ regular clients. Men\'s haircuts and beard grooming.',
  },
};

const FALLBACK: Record<LangCode, string> = {
  ky: `Мен баалар, иш убактысы, бош убакыт, дарек жана байланыш боюнча жооп бере алам. Башка суроолор боюнча мастерге WhatsApp аркылуу жазыңыз: ${WHATSAPP}`,
  ru: `Я могу рассказать о ценах, графике работы, свободном времени, адресе и контактах. С другими вопросами напишите мастеру в WhatsApp: ${WHATSAPP}`,
  en: `I can help with prices, working hours, open times, our address and contacts. For anything else, message the master on WhatsApp: ${WHATSAPP}`,
};

// Order in which answers are combined when a message touches several topics.
const ORDER: Intent[] = ['price', 'hours', 'booking', 'availability', 'address', 'contact', 'master'];

export async function fallbackConciergeReply(
  message: string,
  uiLanguage: LangCode,
): Promise<{ reply: string; suggestedSlots: { date: string; times: string[] } | null }> {
  const lang = detectLanguage(message, uiLanguage);
  const intents = detectIntents(message);
  const parts: string[] = [];
  let suggestedSlots: { date: string; times: string[] } | null = null;

  // Booking questions also show the open times, so the client can pick one.
  if (intents.has('booking')) intents.add('availability');

  for (const intent of ORDER) {
    if (!intents.has(intent)) continue;
    if (intent === 'availability') {
      const res = await availabilityText(lang, message, !intents.has('booking'));
      parts.push(res.text);
      suggestedSlots = res.slots;
    } else {
      parts.push(
        intent === 'price'
          ? `${PRICES_TITLE[lang]}\n${priceList(lang)}`
          : intent === 'hours'
            ? hoursText(lang)
            : REPLIES[intent][lang],
      );
    }
  }

  if (parts.length === 0) {
    if (intents.has('greeting')) parts.push(REPLIES.greeting[lang]);
    else if (intents.has('thanks')) parts.push(REPLIES.thanks[lang]);
    else parts.push(FALLBACK[lang]);
  }

  return { reply: parts.join('\n\n'), suggestedSlots };
}
