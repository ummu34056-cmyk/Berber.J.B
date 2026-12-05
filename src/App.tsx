import React, { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  X,
} from 'lucide-react';
import type { LangCode, ServiceId } from './lib/bookingStore';
import { STUDIO_INFO, TRANSLATIONS } from './i18n/translations';
import { HeaderNav } from './components/HeaderNav';
import { BookingSection } from './components/BookingSection';
import { AiConcierge } from './components/AiConcierge';
import { LogoEmblem } from './components/LogoEmblem';
import { ResilientImage } from './components/ResilientImage';
import { GoogleMapEmbed } from './components/GoogleMapEmbed';

const HERO_IMAGE = '/src/assets/images/hero_barbershop_chicago_1796473508438.jpg';
const MASTER_IMAGE = '/src/assets/images/master_jbaatyr_portrait_1796473509339.jpg';

const GALLERY_IMAGES: Record<string, string> = {
  fade: '/src/assets/images/gallery_skin_fade_1796473509139.jpg',
  scissor: '/src/assets/images/gallery_classic_scissor_1796473510426.jpg',
  kids: '/src/assets/images/gallery_kids_cut_1796473509822.jpg',
  tools: '/src/assets/images/gallery_grooming_tools_1796473510791.jpg',
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function App() {
  const [lang, setLang] = useState<LangCode>('ky');
  const [selectedService, setSelectedService] = useState<ServiceId>('adults');
  const [bookingRefresh, setBookingRefresh] = useState<number>(0);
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
  }, [lang]);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookService = (serviceId: ServiceId) => {
    setSelectedService(serviceId);
    scrollToSection('booking');
  };

  const whatsappDirectHref = `${STUDIO_INFO.whatsappUrl}?text=${encodeURIComponent(
    lang === 'ky'
      ? 'Саламатсызбы! J.BAATYR барбершопуна жазылгым келет.'
      : lang === 'ru'
        ? 'Здравствуйте! Хочу записаться в барбершоп J.BAATYR.'
        : 'Hello! I would like to book an appointment at J.BAATYR Barbershop.',
  )}`;

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#070707] text-[#E8C56E]">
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

        <main>
          {/* 1. HERO SECTION */}
          <section className="relative min-h-[88vh] flex items-center overflow-hidden border-b border-[#D4AF37]/20">
            <div className="absolute inset-0 z-0">
              <ResilientImage
                src={HERO_IMAGE}
                alt="J.BAATYR Luxury Barbershop Chicago Interior"
                className="w-full h-full object-cover object-center"
                fallbackTitle="J.BAATYR CHICAGO"
              />
              {/* Measured contrast scrim for 4.5:1+ gold legibility */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#070707] via-[#070707]/85 to-[#070707]/50"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-[#070707]/60"
                aria-hidden="true"
              />
            </div>

            <div className="relative z-10 max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="max-w-3xl"
              >
                <p className="text-xs sm:text-sm font-mono tracking-[0.2em] uppercase text-[#D4AF37] mb-5">
                  {t.hero.locationLine}
                </p>

                <h1 className="font-display font-semibold text-4xl sm:text-6xl lg:text-[4.25rem] leading-[1.08] tracking-[0.02em] text-gold-gradient text-balance">
                  {t.hero.headline}
                </h1>

                <p className="mt-5 font-sans italic font-medium text-xl sm:text-2xl text-[#FCE7A2] tracking-wide">
                  {t.hero.slogan}
                </p>

                <p className="mt-4 text-base sm:text-lg text-[#E8C56E]/85 max-w-2xl leading-relaxed">
                  {t.hero.subtitle}
                </p>

                <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('booking')}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-md text-sm sm:text-base font-semibold btn-gold-primary whitespace-nowrap cursor-pointer min-h-[48px]"
                  >
                    <span>{t.hero.primaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="inline-flex items-center justify-center px-7 py-3.5 rounded-md text-sm sm:text-base font-semibold btn-gold-outline whitespace-nowrap cursor-pointer min-h-[48px]"
                  >
                    {t.hero.secondaryCta}
                  </button>
                </div>

                <div className="mt-10 pt-6 border-t border-[#D4AF37]/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#B69347]">
                  <span className="font-semibold text-[#E8C56E]">{t.hero.hoursLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#FCE7A2]/90">
                    {t.hero.hoursShort}
                  </span>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 2. ABOUT US SECTION */}
          <section id="about" className="py-20 sm:py-24 bg-[#070707]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-14"
              >
                <div className="lg:col-span-6">
                  <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-3">
                    {t.about.kicker}
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FCE7A2] tracking-tight text-balance">
                    {t.about.title}
                  </h2>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-base text-[#E8C56E]/80 leading-relaxed max-w-xl">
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
                    className="rounded-xl border border-[#D4AF37]/20 bg-[#0D0D0D] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-display text-4xl sm:text-5xl font-bold text-gold-gradient font-mono tabular-nums">
                        {pillar.value}
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-[#FCE7A2]">
                        {pillar.label}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm text-[#B69347] leading-relaxed">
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
            className="py-20 sm:py-24 border-t border-[#D4AF37]/15 bg-[#0A0A0A]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-3">
                  {t.services.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FCE7A2] tracking-tight text-balance">
                  {t.services.title}
                </h2>
                <p className="mt-3 text-base text-[#E8C56E]/80 leading-relaxed">
                  {t.services.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {(['kids', 'adults'] as ServiceId[]).map((svcId, idx) => {
                  const svc = t.services.items[svcId];
                  const isAdults = svcId === 'adults';
                  return (
                    <motion.div
                      key={svcId}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.08,
                        ease: EASE_OUT_EXPO,
                      }}
                      className={`rounded-xl border p-7 sm:p-9 flex flex-col justify-between transition-colors duration-200 ${
                        isAdults
                          ? 'border-[#D4AF37]/50 bg-gradient-to-b from-[#151208] to-[#0B0B0B]'
                          : 'border-[#D4AF37]/30 bg-gradient-to-b from-[#12100A] to-[#0A0A0A]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#D4AF37]/20">
                          <div>
                            <div className="text-xs font-mono text-[#B69347] tracking-widest mb-2">
                              {svc.index} · {svc.duration} {t.services.durationUnit}
                            </div>
                            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FCE7A2]">
                              {svc.name}
                            </h3>
                          </div>
                          <div className="font-display text-5xl sm:text-6xl font-bold text-gold-gradient font-mono tabular-nums shrink-0 leading-none">
                            {svc.price}
                          </div>
                        </div>

                        <p className="mt-6 text-sm sm:text-base text-[#E8C56E]/85 leading-relaxed">
                          {svc.description}
                        </p>

                        <ul className="mt-6 space-y-2.5 text-sm text-[#B69347]">
                          {svc.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5">
                              <span
                                className="text-[#D4AF37] font-mono text-xs mt-1 shrink-0"
                                aria-hidden="true"
                              >
                                —
                              </span>
                              <span className="text-[#E8C56E]/85">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-8 pt-6 border-t border-[#D4AF37]/15">
                        <button
                          type="button"
                          onClick={() => handleBookService(svcId)}
                          className={`w-full py-3.5 px-6 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-h-[46px] ${
                            isAdults ? 'btn-gold-primary' : 'btn-gold-outline'
                          }`}
                        >
                          <span>{t.services.bookServiceBtn}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. DEDICATED MASTER J.BAATYR SECTION */}
          <section
            id="master"
            className="py-20 sm:py-28 border-t border-[#D4AF37]/15 bg-[#070707]"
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
                  <div className="relative h-full min-h-[420px] sm:min-h-[540px] rounded-xl overflow-hidden border border-[#D4AF37]/35 bg-[#0E0E0E]">
                    <ResilientImage
                      src={MASTER_IMAGE}
                      alt="Master Barber J.Baatyr in Chicago"
                      className="w-full h-full lg:h-full object-cover object-top"
                      fallbackTitle="MASTER J.BAATYR"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070707] via-[#070707]/60 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                      <div>
                        <div className="font-display text-2xl sm:text-3xl font-semibold text-[#FCE7A2]">
                          {t.master.name}
                        </div>
                        <div className="text-xs font-mono text-[#D4AF37]">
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
                    <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-3">
                      {t.master.kicker}
                    </p>
                    <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-gold-gradient tracking-tight">
                      {t.master.name}
                    </h2>
                    <p className="mt-5 text-base sm:text-lg text-[#E8C56E]/85 leading-relaxed max-w-2xl">
                      {t.master.bio}
                    </p>

                    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {t.master.highlights.map((item, idx) => (
                        <div
                          key={item.title}
                          className="pt-4 border-t border-[#D4AF37]/20"
                        >
                          <div className="text-xs font-mono text-[#B69347] mb-1.5">
                            0{idx + 1}.
                          </div>
                          <h3 className="text-base font-semibold text-[#FCE7A2]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-[#B69347] leading-relaxed">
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
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-md text-sm sm:text-base font-semibold btn-gold-primary whitespace-nowrap cursor-pointer min-h-[48px]"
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
          <section className="py-16 border-t border-[#D4AF37]/15 bg-[#0B0B0B]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4">
                  <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-2">
                    {t.hours.kicker}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FCE7A2] text-balance">
                    {t.hours.title}
                  </h2>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-lg border border-[#D4AF37]/25 bg-[#070707] p-5">
                    <div className="flex items-center gap-2 text-xs text-[#B69347] mb-2">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{t.hours.monSatLabel}</span>
                    </div>
                    <div className="font-mono text-xl font-semibold text-[#FCE7A2] tabular-nums">
                      {t.hours.monSatTime}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#D4AF37]/25 bg-[#070707] p-5">
                    <div className="flex items-center gap-2 text-xs text-[#B69347] mb-2">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{t.hours.sunLabel}</span>
                    </div>
                    <div className="font-mono text-xl font-semibold text-[#FCE7A2] tabular-nums">
                      {t.hours.sunTime}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#D4AF37]/25 bg-[#070707] p-5">
                    <div className="flex items-center gap-2 text-xs text-[#B69347] mb-2">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{t.hours.addressLabel}</span>
                    </div>
                    <div className="text-sm font-medium text-[#FCE7A2] leading-snug">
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
          />

          {/* 7. INSTAGRAM PHOTO GALLERY */}
          <section
            id="gallery"
            className="py-20 sm:py-24 border-t border-[#D4AF37]/15 bg-[#070707]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
                <div className="max-w-xl">
                  <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-3">
                    {t.gallery.kicker}
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FCE7A2] tracking-tight">
                    {t.gallery.title}
                  </h2>
                  <p className="mt-3 text-base text-[#E8C56E]/80 leading-relaxed">
                    {t.gallery.subtitle}
                  </p>
                </div>

                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md text-sm font-semibold btn-gold-outline whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <Instagram className="w-4 h-4" />
                  <span>{t.gallery.followInstagram}</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {t.gallery.items.map((item) => {
                  const src = GALLERY_IMAGES[item.id] || HERO_IMAGE;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxItem({ ...item, src })}
                      className="group text-left rounded-xl overflow-hidden border border-[#D4AF37]/20 bg-[#0D0D0D] hover:border-[#D4AF37]/55 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#121212]">
                        <ResilientImage
                          src={src}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          fallbackTitle={item.title}
                        />
                      </div>
                      <div className="p-4">
                        <div className="text-xs font-mono text-[#B69347] truncate">
                          {item.category}
                        </div>
                        <h3 className="mt-1 text-base font-semibold text-[#FCE7A2] truncate">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#E8C56E]/75 line-clamp-2">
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
          <section className="py-20 sm:py-24 border-t border-[#D4AF37]/15 bg-[#0A0A0A]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-xl mb-12">
                <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-3">
                  {t.testimonials.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FCE7A2] tracking-tight text-balance">
                  {t.testimonials.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {t.testimonials.items.map((review) => (
                  <article
                    key={review.name}
                    className="rounded-xl border border-[#D4AF37]/20 bg-[#0F0F0F] p-6 sm:p-7 flex flex-col justify-between"
                  >
                    <div>
                      <Quote className="w-6 h-6 text-[#D4AF37]/60 mb-4" aria-hidden="true" />
                      <p className="text-sm sm:text-base text-[#E8C56E]/90 leading-relaxed">
                        {review.quote}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#D4AF37]/15">
                      <div className="text-sm font-semibold text-[#FCE7A2]">
                        {review.name}
                      </div>
                      <div className="text-xs text-[#B69347] mt-0.5">{review.role}</div>
                      <div className="text-xs font-mono text-[#D4AF37]/80 mt-1">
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
            className="py-20 sm:py-24 border-t border-[#D4AF37]/15 bg-[#070707]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#B69347] mb-3">
                  {t.contact.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FCE7A2] tracking-tight">
                  {t.contact.title}
                </h2>
                <p className="mt-3 text-base text-[#E8C56E]/80 leading-relaxed">
                  {t.contact.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#D4AF37]/25 bg-[#0D0D0D] hover:border-[#D4AF37]/70 hover:bg-[#14120A] p-6 transition-colors duration-150 flex flex-col justify-between gap-4 min-h-[132px]"
                >
                  <Instagram className="w-6 h-6 text-[#D4AF37]" />
                  <div>
                    <div className="text-base font-semibold text-[#FCE7A2]">
                      {t.contact.instagramBtn}
                    </div>
                    <div className="text-xs font-mono text-[#B69347] mt-1">
                      {t.contact.instagramHandle}
                    </div>
                  </div>
                </a>

                <a
                  href={whatsappDirectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#D4AF37]/45 bg-[#131007] hover:border-[#FCE7A2] hover:bg-[#1B1609] p-6 transition-colors duration-150 flex flex-col justify-between gap-4 min-h-[132px]"
                >
                  <MessageCircle className="w-6 h-6 text-[#FCE7A2]" />
                  <div>
                    <div className="text-base font-semibold text-[#FCE7A2]">
                      {t.contact.whatsappBtn}
                    </div>
                    <div className="text-xs text-[#D4AF37] mt-1">
                      {t.contact.whatsappSub}
                    </div>
                  </div>
                </a>

                <a
                  href={STUDIO_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#D4AF37]/25 bg-[#0D0D0D] hover:border-[#D4AF37]/70 hover:bg-[#14120A] p-6 transition-colors duration-150 flex flex-col justify-between gap-4 min-h-[132px]"
                >
                  <MapPin className="w-6 h-6 text-[#D4AF37]" />
                  <div>
                    <div className="text-base font-semibold text-[#FCE7A2]">
                      {t.contact.mapsBtn}
                    </div>
                    <div className="text-xs text-[#B69347] mt-1">
                      {t.contact.mapsSub}
                    </div>
                  </div>
                </a>

                <a
                  href={STUDIO_INFO.phoneHref}
                  className="rounded-xl border border-[#D4AF37]/25 bg-[#0D0D0D] hover:border-[#D4AF37]/70 hover:bg-[#14120A] p-6 transition-colors duration-150 flex flex-col justify-between gap-4 min-h-[132px]"
                >
                  <Phone className="w-6 h-6 text-[#D4AF37]" />
                  <div>
                    <div className="text-base font-semibold text-[#FCE7A2]">
                      {t.contact.callBtn}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[#B69347] mt-1">
                      {t.contact.callSub}
                    </div>
                  </div>
                </a>
              </div>

              <GoogleMapEmbed
                lang={lang}
                titleLabel={t.contact.mapTitle}
                openMapsLabel={t.contact.mapOpenBtn}
              />
            </div>
          </section>
        </main>

        {/* QUIET FOOTER */}
        <footer className="border-t border-[#D4AF37]/20 bg-[#050505] py-10">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <LogoEmblem className="w-7 h-7 shrink-0" />
              <div>
                <div className="font-display text-lg font-semibold tracking-[0.12em] text-gold-gradient">
                  J.BAATYR
                </div>
                <div className="text-xs text-[#B69347]">
                  {t.footer.masterCredit} · {t.footer.city}
                </div>
              </div>
            </div>

            <div className="text-xs text-[#B69347] font-mono tabular-nums">
              © {new Date().getFullYear()} J.BAATYR. {t.footer.rights}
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
              className="relative max-w-2xl w-full rounded-xl border border-[#D4AF37]/35 bg-[#0D0D0D] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-md bg-black/75 border border-[#D4AF37]/40 text-[#FCE7A2] flex items-center justify-center hover:bg-[#D4AF37] hover:text-[#070707] transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[4/3] bg-[#070707]">
                <ResilientImage
                  src={lightboxItem.src}
                  alt={lightboxItem.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={lightboxItem.title}
                />
              </div>
              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-[#B69347]">
                    {lightboxItem.category}
                  </div>
                  <div className="font-display text-2xl font-semibold text-[#FCE7A2] mt-0.5">
                    {lightboxItem.title}
                  </div>
                  <p className="text-sm text-[#E8C56E]/80 mt-1">
                    {lightboxItem.caption}
                  </p>
                </div>
                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-md text-xs font-semibold btn-gold-outline whitespace-nowrap shrink-0"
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
