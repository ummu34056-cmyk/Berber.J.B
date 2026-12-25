import React, { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Mail,
  Lock,
  Quote,
  Star,
  X,
} from 'lucide-react';
import { SERVICE_IDS, SERVICES, type DayAvailability, type LangCode, type ServiceId } from './lib/bookingStore';
import { STUDIO_INFO, TRANSLATIONS } from './i18n/translations';
import { HeaderNav } from './components/HeaderNav';
import { BookingSection } from './components/BookingSection';
import { AiConcierge } from './components/AiConcierge';
import { LogoEmblem } from './components/LogoEmblem';
import { ResilientImage } from './components/ResilientImage';
import { GoogleMapEmbed } from './components/GoogleMapEmbed';

const HERO_IMAGE = '/src/assets/images/hero_barbershop_chicago_1796473508438.jpg';
const MASTER_IMAGE = '/src/assets/images/master_jbaatyr_portrait_1796473509339.jpg';

const GALLERY_IMAGES: Record<string, string> = Object.fromEntries(
  Array.from({ length: 9 }, (_, i) => [`work-${i + 1}`, `/gallery/work-${i + 1}.webp`]),
);

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Open / closed right now in Schaumburg (Mon–Sat 10–19, Sun 10–17). */
function getOpenStatus(lang: LangCode): { open: boolean; label: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const closeHour = weekday === 'Sun' ? 17 : 19;
  const now = hour * 60 + minute;
  const open = now >= 10 * 60 && now < closeHour * 60;
  const labels: Record<LangCode, { open: string; closed: string }> = {
    ru: { open: `Открыто · до ${closeHour}:00`, closed: 'Сейчас закрыто · откроемся в 10:00' },
    ky: { open: `Ачык · ${closeHour}:00гө чейин`, closed: 'Азыр жабык · 10:00дө ачылат' },
    en: { open: `Open now · until ${closeHour}:00`, closed: 'Closed now · opens at 10:00' },
    ar: { open: `مفتوح الآن · حتى ${closeHour}:00`, closed: 'مغلق الآن · نفتح الساعة 10:00' },
  };
  return { open, label: open ? labels[lang].open : labels[lang].closed };
}

function getChicagoDateOffset(daysOffset: number): string {
  const chicagoDateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const d = new Date(`${chicagoDateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

function formatShortHeroDate(dateStr: string, lang: LangCode): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  const locale = lang === 'ky' ? 'ky-KG' : lang === 'ru' ? 'ru-RU' : lang === 'ar' ? 'ar-u-nu-latn' : 'en-US';
  const dayMonth = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(d);
  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(d);
  return `${dayMonth} · ${weekday}`;
}

export default function App() {
  const [lang, setLang] = useState<LangCode>('ru');
  const [selectedService, setSelectedService] = useState<ServiceId>('haircut');
  const [bookingRefresh, setBookingRefresh] = useState<number>(0);
  const [preselectedSlot, setPreselectedSlot] = useState<{
    date: string;
    time: string;
    nonce: number;
  } | null>(null);
  const [heroSlotsState, setHeroSlotsState] = useState<{
    date: string;
    isTomorrow: boolean;
    times: string[];
  }>({
    date: getChicagoDateOffset(0),
    isTomorrow: false,
    times: [],
  });
  const [lightboxItem, setLightboxItem] = useState<{
    src: string;
    title: string;
    caption: string;
    category: string;
  } | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Load live open slots for Hero quick-booking card (today, or tomorrow if today has <4 open left)
  useEffect(() => {
    let active = true;
    const todayStr = getChicagoDateOffset(0);
    const tomorrowStr = getChicagoDateOffset(1);

    fetch(`/api/availability?date=${encodeURIComponent(todayStr)}`)
      .then((r) => r.json() as Promise<DayAvailability>)
      .then(async (todayAvail) => {
        if (!active) return;
        const todayOpen = todayAvail.slots
          .filter((s) => s.available)
          .map((s) => s.time);
        if (todayOpen.length >= 4) {
          setHeroSlotsState({
            date: todayStr,
            isTomorrow: false,
            times: todayOpen.slice(0, 8),
          });
          return;
        }
        const tomRes = await fetch(
          `/api/availability?date=${encodeURIComponent(tomorrowStr)}`,
        );
        const tomAvail = (await tomRes.json()) as DayAvailability;
        if (!active) return;
        const tomOpen = tomAvail.slots
          .filter((s) => s.available)
          .map((s) => s.time);
        setHeroSlotsState({
          date: tomorrowStr,
          isTomorrow: true,
          times: tomOpen.slice(0, 8),
        });
      })
      .catch(() => {
        // Leave fallback empty if offline
      });

    return () => {
      active = false;
    };
  }, [bookingRefresh]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookService = (serviceId: ServiceId) => {
    setSelectedService(serviceId);
    scrollToSection('booking');
  };

  const handleHeroQuickSlot = (time: string) => {
    setPreselectedSlot({
      date: heroSlotsState.date,
      time,
      nonce: Date.now(),
    });
    scrollToSection('booking');
  };

  const [heroBrand, heroTagline] = (() => {
    const [brand, ...rest] = t.hero.headline.split(/\s+[—-]\s+/);
    return rest.length ? [brand, rest.join(' — ')] : ['996', t.hero.headline];
  })();
  const [openStatus, setOpenStatus] = useState(() => getOpenStatus(lang));
  useEffect(() => {
    setOpenStatus(getOpenStatus(lang));
    const timer = window.setInterval(() => setOpenStatus(getOpenStatus(lang)), 60_000);
    return () => window.clearInterval(timer);
  }, [lang]);
  const whatsappDirectHref = `${STUDIO_INFO.whatsappUrl}?text=${encodeURIComponent(
    lang === 'ky'
      ? 'Саламатсызбы! 996 Barbershop барбершопуна жазылгым келет.'
      : lang === 'ru'
        ? 'Здравствуйте! Хочу записаться в 996 Barbershop.'
        : lang === 'ar'
          ? 'مرحبًا! أريد حجز موعد في 996 Barbershop.'
          : 'Hello! I would like to book an appointment at 996 Barbershop.',
  )}`;

  const heroDateFormatted = formatShortHeroDate(heroSlotsState.date, lang);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#0B0907] text-[#F6F1E7]">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <HeaderNav
          lang={lang}
          onChangeLang={setLang}
          t={t}
          onBookClick={() => scrollToSection('booking')}
        />

        {/* GOLD ANNOUNCEMENT STRIP */}
        <button
          type="button"
          onClick={() => scrollToSection('booking')}
          className="w-full bg-[#DFB456] hover:bg-[#E7C06A] text-[#0B0907] py-2 px-4 text-center text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer block"
        >
          {t.promoBanner}
        </button>

        <main>
          {/* 1. HERO SECTION (2-Column Split + Live Slot Card) */}
          <section className="relative overflow-hidden border-b border-white/10 lg:min-h-[calc(100svh-104px)] lg:flex lg:items-center">
            <div className="absolute inset-0 z-0">
              <ResilientImage
                src={HERO_IMAGE}
                alt="996 Barbershop Schaumburg interior"
                className="hero-kenburns w-full h-full object-cover object-center"
                fallbackTitle="996 BARBERSHOP"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#0B0907]/95 via-[#0B0907]/82 to-[#0B0907]/68"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B0907] via-transparent to-[#0B0907]/55"
                aria-hidden="true"
              />
              <div className="hero-glow absolute inset-0" aria-hidden="true" />
              <div
                className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#DFB456]/60 to-transparent"
                aria-hidden="true"
              />
            </div>

            <div className="relative z-10 max-w-[1320px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-7"
                >
                  <div className="flex flex-wrap items-center gap-2.5 mb-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#DFB456]/35 bg-[#0B0907]/60 backdrop-blur px-3.5 py-1.5 text-[11px] font-mono tracking-[0.18em] uppercase text-[#DFB456]">
                      <MapPin className="w-3.5 h-3.5" />
                      {t.hero.locationLine}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0B0907]/60 backdrop-blur px-3.5 py-1.5 text-xs text-[#EAE2D6]">
                      <span className="relative flex w-2 h-2">
                        {openStatus.open && (
                          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
                        )}
                        <span
                          className={`relative inline-flex w-2 h-2 rounded-full ${openStatus.open ? 'bg-emerald-400' : 'bg-[#A59A8A]'}`}
                        />
                      </span>
                      {openStatus.label}
                    </span>
                  </div>

                  <h1 className="font-display font-bold uppercase leading-[0.92] tracking-[0.01em]">
                    <span className="block text-gold-gradient text-[5.5rem] sm:text-[8rem] lg:text-[10rem] drop-shadow-[0_8px_40px_rgba(223,180,86,0.25)]">
                      {heroBrand}
                    </span>
                    <span className="block mt-1 text-3xl sm:text-5xl lg:text-[3.4rem] text-[#F6F1E7] tracking-[0.04em] text-balance">
                      {heroTagline}
                    </span>
                  </h1>

                  <p className="mt-5 flex items-center gap-3 font-sans italic font-medium text-lg sm:text-2xl text-[#FBF0CC]">
                    <span className="hidden sm:block h-px w-10 bg-gradient-to-r from-transparent to-[#DFB456] shrink-0" aria-hidden="true" />
                    {t.hero.slogan}
                  </p>

                  <p className="mt-4 text-base sm:text-lg text-[#EAE2D6]/90 max-w-xl leading-relaxed">
                    {t.hero.subtitle}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => scrollToSection('booking')}
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold btn-gold-primary whitespace-nowrap cursor-pointer min-h-[48px]"
                    >
                      <span>{t.hero.primaryCta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href={whatsappDirectHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold btn-gold-outline whitespace-nowrap min-h-[48px]"
                    >
                      <MessageCircle className="w-4 h-4 text-[#DFB456]" />
                      <span>{t.hero.whatsappCta}</span>
                    </a>
                  </div>

                  {/* 3-Column KPI Strip */}
                  <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-4 max-w-xl">
                    {t.heroStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-white/10 bg-[#0B0907]/55 backdrop-blur-sm px-3.5 py-3.5 sm:px-5 sm:py-4"
                      >
                        <div className="font-display text-2xl sm:text-4xl font-bold text-[#F6F1E7] tabular-nums flex items-center gap-1.5 leading-none whitespace-nowrap">
                          <span>{stat.value}</span>
                          {stat.hasStar && (
                            <Star
                              className="w-6 h-6 fill-[#DFB456] text-[#DFB456] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="mt-2 text-xs text-[#A59A8A] leading-snug">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Right Column: Live Quick-Book Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-5"
                >
                  <div className="hero-card relative rounded-2xl p-6 sm:p-7 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-3 text-xs font-mono">
                      <span className="inline-flex items-center gap-2 tracking-[0.14em] uppercase text-[#DFB456] font-medium">
                        <span className="relative flex w-2 h-2">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-[#DFB456] opacity-60 animate-ping" />
                          <span className="relative inline-flex w-2 h-2 rounded-full bg-[#DFB456]" />
                        </span>
                        {heroSlotsState.isTomorrow
                          ? t.heroCard.statusOpenTomorrow
                          : t.heroCard.statusOpenToday}
                      </span>
                      <span className="text-[#A59A8A] tabular-nums">
                        {heroDateFormatted}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl sm:text-[1.75rem] font-bold tracking-wide text-[#F6F1E7] uppercase">
                      {heroSlotsState.isTomorrow
                        ? t.heroCard.titleTomorrow
                        : t.heroCard.titleToday}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#A59A8A]">
                      {t.heroCard.subtitle}
                    </p>

                    <div className="mt-5 grid grid-cols-4 gap-2.5">
                      {heroSlotsState.times.length > 0 ? (
                        heroSlotsState.times.map((time) => (
                          <button
                            key={time}
                            type="button"
                            onClick={() => handleHeroQuickSlot(time)}
                            className="py-2.5 px-2 rounded-lg border border-[#DFB456]/20 bg-[#1D1914]/80 hover:border-[#DFB456] hover:bg-[#DFB456] hover:text-[#0B0907] hover:-translate-y-0.5 text-[#F6F1E7] font-mono text-sm font-medium tabular-nums transition-all duration-150 cursor-pointer text-center min-h-[42px]"
                          >
                            {time}
                          </button>
                        ))
                      ) : (
                        <div className="col-span-4 py-6 text-center text-xs font-mono text-[#A59A8A]">
                          {t.heroCard.noSlots}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A59A8A]">
                      <span className="font-mono tabular-nums text-[#D8D0C5]">
                        {t.heroCard.hoursFooter}
                      </span>
                      <span>{t.heroCard.addressFooter}</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* FULL-WIDTH TYPOGRAPHIC SERVICE MARQUEE RIBBON */}
          <div
            className="bg-[#0B0907] border-b border-white/10 py-5 overflow-hidden select-none"
            aria-hidden="true"
            dir="ltr"
          >
            <div className="animate-marquee-track items-center">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-8 pr-8">
                  {t.marqueeItems.map((word, idx) => (
                    <React.Fragment key={`${dup}-${word}`}>
                      <span
                        className={`font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-wider uppercase whitespace-nowrap ${
                          idx % 2 === 0 ? 'text-[#F6F1E7]' : 'text-gold-stroke'
                        }`}
                      >
                        {word}
                      </span>
                      <span className="text-[#DFB456] text-xl leading-none">✦</span>
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 2. ABOUT US SECTION */}
          <section id="about" className="section-glow py-20 sm:py-24 bg-[#0B0907]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-14"
              >
                <div className="lg:col-span-6">
                  <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
                    {t.about.kicker}
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F6F1E7] tracking-tight text-balance">
                    {t.about.title}
                  </h2>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-base text-[#C8BFB2] leading-relaxed max-w-xl">
                    {t.about.description}
                  </p>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {t.about.pillars.map((pillar, idx) => (
                  <motion.div
                    key={pillar.label}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.06,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="card-lux rounded-xl border border-[#D4A94A]/20 bg-gradient-to-b from-[#17130E] to-[#100D0A] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-display text-4xl sm:text-5xl font-bold text-gold-gradient font-mono tabular-nums">
                        {pillar.value}
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-[#F6F1E7]">
                        {pillar.label}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm text-[#A59A8A] leading-relaxed">
                      {pillar.detail}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. SERVICES & PRICING SECTION */}
          <section
            id="services"
            className="section-glow section-rule py-20 sm:py-24 border-t border-white/10 bg-[#0F0C09]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
                  {t.services.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F6F1E7] tracking-tight text-balance">
                  {t.services.title}
                </h2>
                <p className="mt-3 text-base text-[#C8BFB2] leading-relaxed">
                  {t.services.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-1 rounded-2xl border border-[#D4A94A]/30 bg-gradient-to-b from-[#15110C] to-[#0E0B08] p-5 sm:p-8">
                {SERVICE_IDS.map((svcId, idx) => {
                  const svc = SERVICES[svcId];
                  return (
                    <motion.button
                      key={svcId}
                      type="button"
                      onClick={() => handleBookService(svcId)}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.4,
                        delay: (idx % 5) * 0.05,
                        ease: EASE_OUT_EXPO,
                      }}
                      title={t.services.bookServiceBtn}
                      className="group w-full flex items-baseline gap-3 py-4 border-b border-white/10 text-left cursor-pointer"
                    >
                      <span className="text-xs font-mono text-[#DFB456]/80 tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-lg sm:text-xl font-semibold text-[#F6F1E7] group-hover:text-[#FCE7A2] transition-colors">
                        {svc.names[lang]}
                      </span>
                      <span
                        className="flex-1 border-b border-dotted border-[#D4A94A]/30 translate-y-[-4px]"
                        aria-hidden="true"
                      />
                      <span className="font-display text-2xl sm:text-3xl font-bold text-gold-gradient font-mono tabular-nums shrink-0">
                        ${svc.price}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#DFB456] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 self-center" />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. MASTER BARBER SECTION */}
          <section
            id="master"
            className="py-20 sm:py-28 border-t border-white/10 bg-[#0B0907]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                {/* Large Portrait Frame */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-5"
                >
                  <div className="relative h-full min-h-[420px] sm:min-h-[540px] rounded-2xl overflow-hidden border border-[#D4A94A]/35 bg-[#120F0B]">
                    <ResilientImage
                      src={MASTER_IMAGE}
                      alt="Master barber at 996 Barbershop, Schaumburg"
                      className="w-full h-full lg:h-full object-cover object-top"
                      fallbackTitle="996 BARBERSHOP"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B0907] via-[#0B0907]/65 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                      <div>
                        <div className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1E7]">
                          {t.master.name}
                        </div>
                        <div className="text-xs font-mono text-[#DFB456]">
                          {t.master.role}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Master Bio & 4 Highlights */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-7 flex flex-col justify-between py-2"
                >
                  <div>
                    <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
                      {t.master.kicker}
                    </p>
                    <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gold-gradient tracking-tight">
                      {t.master.name}
                    </h2>
                    <p className="mt-5 text-base sm:text-lg text-[#D8D0C5] leading-relaxed max-w-2xl">
                      {t.master.bio}
                    </p>

                    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {t.master.highlights.map((item, idx) => (
                        <div
                          key={item.title}
                          className="pt-4 border-t border-white/12"
                        >
                          <div className="text-xs font-mono text-[#DFB456] mb-1.5">
                            0{idx + 1}.
                          </div>
                          <h3 className="text-base font-semibold text-[#F6F1E7]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-[#A59A8A] leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-10">
                    <button
                      type="button"
                      onClick={() => scrollToSection('booking')}
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold btn-gold-primary whitespace-nowrap cursor-pointer min-h-[48px]"
                    >
                      <span>{t.master.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 5. WORKING HOURS STRIP */}
          <section className="py-16 border-t border-white/10 bg-[#0F0C09]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4">
                  <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-2">
                    {t.hours.kicker}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1E7] text-balance">
                    {t.hours.title}
                  </h2>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-[#D4A94A]/25 bg-[#15120E] p-5">
                    <div className="flex items-center gap-2 text-xs text-[#A59A8A] mb-2">
                      <Clock className="w-3.5 h-3.5 text-[#DFB456]" />
                      <span>{t.hours.monSatLabel}</span>
                    </div>
                    <div className="font-mono text-xl font-semibold text-[#F6F1E7] tabular-nums">
                      {t.hours.monSatTime}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D4A94A]/25 bg-[#15120E] p-5">
                    <div className="flex items-center gap-2 text-xs text-[#A59A8A] mb-2">
                      <Clock className="w-3.5 h-3.5 text-[#DFB456]" />
                      <span>{t.hours.sunLabel}</span>
                    </div>
                    <div className="font-mono text-xl font-semibold text-[#F6F1E7] tabular-nums">
                      {t.hours.sunTime}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D4A94A]/25 bg-[#15120E] p-5">
                    <div className="flex items-center gap-2 text-xs text-[#A59A8A] mb-2">
                      <MapPin className="w-3.5 h-3.5 text-[#DFB456]" />
                      <span>{t.hours.addressLabel}</span>
                    </div>
                    <div className="text-sm font-medium text-[#F6F1E7] leading-snug">
                      {t.hours.addressValue}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. ONLINE BOOKING SECTION */}
          <BookingSection
            lang={lang}
            t={t}
            selectedService={selectedService}
            onSelectService={setSelectedService}
            refreshTrigger={bookingRefresh}
            preselectedSlot={preselectedSlot}
          />

          {/* 7. INSTAGRAM PHOTO GALLERY */}
          <section
            id="gallery"
            className="section-glow section-rule py-20 sm:py-24 border-t border-white/10 bg-[#0B0907]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
                <div className="max-w-xl">
                  <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
                    {t.gallery.kicker}
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F6F1E7] tracking-tight">
                    {t.gallery.title}
                  </h2>
                  <p className="mt-3 text-base text-[#C8BFB2] leading-relaxed">
                    {t.gallery.subtitle}
                  </p>
                </div>

                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold btn-gold-outline whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <Instagram className="w-4 h-4 text-[#DFB456]" />
                  <span>{t.gallery.followInstagram}</span>
                </a>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                {t.gallery.items.map((item, index, all) => {
                  const src = GALLERY_IMAGES[item.id] || HERO_IMAGE;
                  // On the 2-column phone grid an odd last card spans the full row.
                  const wideOnPhone = all.length % 2 === 1 && index === all.length - 1;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxItem({ ...item, src })}
                      className={`card-lux group text-left rounded-2xl overflow-hidden border border-white/12 bg-[#13100C] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB456] ${wideOnPhone ? 'col-span-2 lg:col-span-1' : ''}`}
                    >
                      <div className={`${wideOnPhone ? 'aspect-[4/3] lg:aspect-[4/5]' : 'aspect-[4/5]'} overflow-hidden bg-[#18140F]`}>
                        <ResilientImage
                          src={src}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          fallbackTitle={item.title}
                        />
                      </div>
                      <div className="p-3 sm:p-4">
                        <div className="text-[11px] sm:text-xs font-mono text-[#DFB456] truncate">
                          {item.category}
                        </div>
                        <h3 className="mt-1 text-sm sm:text-base font-semibold text-[#F6F1E7] truncate">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#A59A8A] line-clamp-2 hidden sm:block">
                          {item.caption}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 8. CLIENT TESTIMONIALS */}
          <section
            id="reviews"
            className="section-glow section-rule py-20 sm:py-24 border-t border-white/10 bg-[#0F0C09]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-xl mb-12">
                <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
                  {t.testimonials.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F6F1E7] tracking-tight text-balance">
                  {t.testimonials.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {t.testimonials.items.map((review) => (
                  <article
                    key={review.name}
                    className="card-lux rounded-2xl border border-white/12 bg-gradient-to-b from-[#1A1611] to-[#13100C] p-6 sm:p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex gap-0.5" aria-label="5/5">
                          {[0, 1, 2, 3, 4].map((i) => (
                            <Star key={i} className="w-4 h-4 fill-[#DFB456] text-[#DFB456]" aria-hidden="true" />
                          ))}
                        </div>
                        <Quote className="w-6 h-6 text-[#DFB456]/40" aria-hidden="true" />
                      </div>
                      <p className="text-sm sm:text-base text-[#E4DDD2] leading-relaxed">
                        {review.quote}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10">
                      <div className="text-sm font-semibold text-[#F6F1E7]">
                        {review.name}
                      </div>
                      <div className="text-xs text-[#A59A8A] mt-0.5">
                        {review.role}
                      </div>
                      <div className="text-xs font-mono text-[#DFB456] mt-1">
                        {review.service}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 9. CONTACT SECTION */}
          <section
            id="contact"
            className="section-glow section-rule py-20 sm:py-24 border-t border-white/10 bg-[#0B0907]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
                  {t.contact.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F6F1E7] tracking-tight">
                  {t.contact.title}
                </h2>
                <p className="mt-3 text-base text-[#C8BFB2] leading-relaxed">
                  {t.contact.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <a
                    href={STUDIO_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-lux rounded-2xl border border-white/12 bg-[#14110D] hover:bg-[#1B160F] p-5 flex flex-col justify-between gap-4 min-h-[132px]"
                  >
                    <Instagram className="w-6 h-6 text-[#DFB456]" />
                    <div>
                      <div className="text-base font-semibold text-[#F6F1E7]">
                        {t.contact.instagramBtn}
                      </div>
                      <div className="text-xs font-mono text-[#A59A8A] mt-1">
                        {t.contact.instagramHandle}
                      </div>
                    </div>
                  </a>

                  <a
                    href={whatsappDirectHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-lux rounded-2xl border border-[#DFB456]/45 bg-[#1B160B] hover:bg-[#241D0F] p-5 flex flex-col justify-between gap-4 min-h-[132px]"
                  >
                    <MessageCircle className="w-6 h-6 text-[#DFB456]" />
                    <div>
                      <div className="text-base font-semibold text-[#F6F1E7]">
                        {t.contact.whatsappBtn}
                      </div>
                      <div className="text-xs text-[#DFB456] mt-1 font-mono tabular-nums">
                        {t.contact.whatsappSub}
                      </div>
                    </div>
                  </a>

                  <a
                    href={STUDIO_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-lux rounded-2xl border border-white/12 bg-[#14110D] hover:bg-[#1B160F] p-5 flex flex-col justify-between gap-4 min-h-[132px]"
                  >
                    <MapPin className="w-6 h-6 text-[#DFB456]" />
                    <div>
                      <div className="text-base font-semibold text-[#F6F1E7]">
                        {t.contact.mapsBtn}
                      </div>
                      <div className="text-xs text-[#A59A8A] mt-1">
                        {t.contact.mapsSub}
                      </div>
                    </div>
                  </a>

                  <a
                    href={STUDIO_INFO.phoneHref}
                    className="card-lux rounded-2xl border border-white/12 bg-[#14110D] hover:bg-[#1B160F] p-5 flex flex-col justify-between gap-4 min-h-[132px]"
                  >
                    <Phone className="w-6 h-6 text-[#DFB456]" />
                    <div>
                      <div className="text-base font-semibold text-[#F6F1E7]">
                        {t.contact.callBtn}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#A59A8A] mt-1">
                        {t.contact.callSub}
                      </div>
                    </div>
                  </a>
                  <a
                    href={STUDIO_INFO.emailHref}
                    className="card-lux sm:col-span-2 rounded-2xl border border-white/12 bg-[#14110D] hover:bg-[#1B160F] p-5 flex items-center gap-4"
                  >
                    <Mail className="w-6 h-6 text-[#DFB456] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-base font-semibold text-[#F6F1E7]">
                        {t.contact.emailBtn}
                      </div>
                      <div className="text-xs font-mono text-[#A59A8A] mt-1 break-all">
                        {STUDIO_INFO.email}
                      </div>
                    </div>
                  </a>
                </div>

                <div className="lg:col-span-6">
                  <GoogleMapEmbed
                    lang={lang}
                    titleLabel={t.contact.mapTitle}
                    openMapsLabel={t.contact.mapOpenBtn}
                  />
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* QUIET FOOTER */}
        <footer className="border-t border-white/10 bg-[#080705] pt-10 pb-28">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <LogoEmblem className="w-7 h-7 shrink-0" />
              <div>
                <div className="font-display text-lg font-bold tracking-[0.14em] text-gold-gradient">
                  <bdi>996 BARBERSHOP</bdi>
                </div>
                <div className="text-xs text-[#A59A8A]">
                  {t.footer.masterCredit} · {t.footer.city}
                </div>
                <a
                  href={STUDIO_INFO.emailHref}
                  className="text-xs font-mono text-[#A59A8A] hover:text-[#DFB456] transition-colors"
                >
                  {STUDIO_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-xs text-[#A59A8A] font-mono tabular-nums">
                <bdi>© {new Date().getFullYear()} 996 Barbershop.</bdi> {t.footer.rights}
              </div>
              <a
                href="/admin"
                rel="nofollow"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/10 text-xs text-[#A59A8A] hover:text-[#DFB456] hover:border-[#DFB456]/50 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Admin' : lang === 'ar' ? 'الإدارة' : 'Админ'}
              </a>
            </div>
          </div>
        </footer>

        {/* LIGHTBOX MODAL FOR GALLERY */}
        {lightboxItem && (
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
          >
            <div
              className="relative max-w-xl w-full max-h-[92vh] flex flex-col rounded-2xl border border-[#D4A94A]/35 bg-[#120F0B] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/75 border border-[#D4A94A]/40 text-[#F6F1E7] flex items-center justify-center hover:bg-[#DFB456] hover:text-[#0B0907] transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="min-h-0 flex-1 bg-[#0B0907] flex items-center justify-center">
                <ResilientImage
                  src={lightboxItem.src}
                  alt={lightboxItem.title}
                  className="w-full max-h-[70vh] object-contain"
                  fallbackTitle={lightboxItem.title}
                />
              </div>
              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-[#DFB456]">
                    {lightboxItem.category}
                  </div>
                  <div className="font-display text-2xl font-bold text-[#F6F1E7] mt-0.5">
                    {lightboxItem.title}
                  </div>
                  <p className="text-sm text-[#C8BFB2] mt-1">
                    {lightboxItem.caption}
                  </p>
                </div>
                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full text-xs font-semibold btn-gold-outline whitespace-nowrap shrink-0"
                >
                  Instagram
                </a>
              </div>
            </div>
          </div>
        )}

        {/* SMART TRILINGUAL AI CONCIERGE */}
        <AiConcierge
          lang={lang}
          t={t}
          onGoToBooking={() => scrollToSection('booking')}
          onBookingCreated={() => setBookingRefresh((n) => n + 1)}
        />
      </div>
    </MotionConfig>
  );
}
