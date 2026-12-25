import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, CreditCard, MessageCircle, Scissors, User, Phone } from 'lucide-react';
import { type DayAvailability, type LangCode, type ServiceId } from '../lib/bookingStore';
import { STUDIO_INFO, type TranslationBundle } from '../i18n/translations';

export interface ConfirmedBookingView {
  id: string;
  referenceCode: string;
  serviceId: ServiceId;
  serviceName: string;
  price: number;
  date: string;
  time: string;
  clientName: string;
  paymentStatus?: 'not_required' | 'pending' | 'paid' | 'zelle_pending';
}

type PaymentChoice = 'shop' | 'card' | 'zelle';

interface ZelleInfo {
  recipient: string;
  name: string | null;
  amount: number;
  memo: string;
}

export interface BookableService {
  id: string;
  price: number;
  name: string;
}

const DAY_OFF: Record<LangCode, string> = {
  ru: 'Выходной',
  ky: 'Дем алыш',
  en: 'Closed',
  ar: 'مغلق',
};

const HOURS_PREFIX: Record<LangCode, string> = {
  ru: 'График',
  ky: 'График',
  en: 'Hours',
  ar: 'الدوام',
};

interface BookingSectionProps {
  lang: LangCode;
  t: TranslationBundle;
  /** Services and prices set in the admin panel. */
  services: BookableService[];
  selectedService: ServiceId;
  onSelectService: (serviceId: ServiceId) => void;
  refreshTrigger: number;
  preselectedSlot?: { date: string; time: string; nonce: number } | null;
}

function getChicagoDateOffset(daysOffset: number): string {
  const now = new Date();
  const chicagoDateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const d = new Date(`${chicagoDateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

function formatDayShort(dateStr: string, lang: LangCode, t: TranslationBundle, idx: number): {
  top: string;
  num: string;
  month: string;
} {
  const d = new Date(`${dateStr}T12:00:00Z`);
  const locale = lang === 'ky' ? 'ky-KG' : lang === 'ru' ? 'ru-RU' : lang === 'ar' ? 'ar-u-nu-latn' : 'en-US';
  const weekday =
    idx === 0
      ? t.booking.todayTag
      : idx === 1
        ? t.booking.tomorrowTag
        : new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(d);
  const num = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC' }).format(d);
  const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(d);
  return { top: weekday, num, month };
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  lang,
  t,
  selectedService,
  services,
  onSelectService,
  refreshTrigger,
  preselectedSlot,
}) => {
  const currentService = services.find((x) => x.id === selectedService) ?? services[0];
  useEffect(() => {
    if (services.length > 0 && !services.some((x) => x.id === selectedService)) onSelectService(services[0].id);
  }, [services, selectedService, onSelectService]);

  const upcomingDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => getChicagoDateOffset(i)),
    [],
  );

  const [selectedDate, setSelectedDate] = useState<string>(upcomingDates[0]);
  const [availability, setAvailability] = useState<DayAvailability | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitMode, setSubmitMode] = useState<PaymentChoice>('card');
  const [zelleEnabled, setZelleEnabled] = useState(false);
  const [zelleInfo, setZelleInfo] = useState<ZelleInfo | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBookingView | null>(null);
  const [paymentsMode, setPaymentsMode] = useState<'off' | 'test' | 'live'>('off');
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [slotsReload, setSlotsReload] = useState(0);

  // Is online payment (Stripe) switched on?
  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.payments === 'test' || data?.payments === 'live') setPaymentsMode(data.payments);
        if (data?.zelle === 'on') setZelleEnabled(true);
      })
      .catch(() => {});
  }, []);

  // Back from Stripe Checkout: confirm the payment, or free the slot if cancelled.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const sessionId = params.get('session_id');
    if (!payment || !sessionId) return;

    const cleanUrl = () => {
      const url = new URL(window.location.href);
      url.searchParams.delete('payment');
      url.searchParams.delete('session_id');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    };

    if (payment === 'success') {
      setPaymentNotice(t.booking.paymentChecking);
      fetch(`/api/payments/confirm?session_id=${encodeURIComponent(sessionId)}&lang=${lang}`)
        .then(async (res) => ({ ok: res.ok, data: await res.json() }))
        .then(({ ok, data }) => {
          if (ok && data.status === 'paid' && data.booking) {
            setConfirmed(data.booking);
            setPaymentNotice(null);
          } else {
            setPaymentNotice(data.error || t.booking.paymentFailed);
          }
        })
        .catch(() => setPaymentNotice(t.booking.paymentFailed))
        .finally(() => {
          cleanUrl();
          setSlotsReload((n) => n + 1);
        });
    } else if (payment === 'cancel') {
      fetch('/api/payments/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
        .catch(() => {})
        .finally(() => {
          setPaymentNotice(t.booking.paymentCancelled);
          cleanUrl();
          setSlotsReload((n) => n + 1);
        });
    }
    // Run once on page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (preselectedSlot) {
      setConfirmed(null);
      setSelectedDate(preselectedSlot.date);
      setSelectedTime(preselectedSlot.time);
    }
  }, [preselectedSlot]);

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    setSlotsError(null);

    fetch(`/api/availability?date=${encodeURIComponent(selectedDate)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load slots');
        return (await res.json()) as DayAvailability;
      })
      .then((data) => {
        if (!active) return;
        setAvailability(data);
        const firstOpen = data.slots.find((s) => s.available)?.time || '';
        setSelectedTime((prev) => {
          const stillOpen = data.slots.some((s) => s.time === prev && s.available);
          return stillOpen ? prev : firstOpen;
        });
      })
      .catch(() => {
        if (!active) return;
        setSlotsError(t.booking.noSlots);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate, refreshTrigger, slotsReload, t.booking.noSlots]);

  const handleSubmit = async (
    e: React.FormEvent,
    method: PaymentChoice = paymentsMode !== 'off' ? 'card' : 'shop',
  ) => {
    const payOnline = method === 'card';
    e.preventDefault();
    setSubmitMode(method);
    setZelleInfo(null);
    setFormError(null);
    setPaymentNotice(null);

    if (!selectedTime || clientName.trim().length < 2 || clientPhone.trim().length < 6) {
      setFormError(t.booking.validationError);
      return;
    }

    setSubmitting(true);
    let redirecting = false;
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: currentService?.id ?? selectedService,
          date: selectedDate,
          time: selectedTime,
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          language: lang,
          payOnline,
          paymentMethod: method,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || t.booking.validationError);
        // Refresh availability if slot was taken
        const refreshRes = await fetch(`/api/availability?date=${encodeURIComponent(selectedDate)}`);
        if (refreshRes.ok) {
          setAvailability(await refreshRes.json());
        }
        return;
      }
      if (data.checkoutUrl) {
        // Keep the button in its busy state while the browser leaves for Stripe.
        redirecting = true;
        setPaymentNotice(t.booking.redirectingToPayment);
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.zelle) setZelleInfo(data.zelle);
      setConfirmed(data.booking);
    } catch {
      setFormError(t.booking.validationError);
    } finally {
      if (!redirecting) setSubmitting(false);
    }
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).then(
      () => {
        setCopied(key);
        window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
      },
      () => {},
    );
  };

  const handleReset = () => {
    setConfirmed(null);
    setZelleInfo(null);
    setClientName('');
    setClientPhone('');
    setFormError(null);
  };

  const whatsappBookingHref = useMemo(() => {
    if (!confirmed) return STUDIO_INFO.whatsappUrl;
    const text = `996 Barbershop booking (${confirmed.referenceCode}): ${confirmed.serviceName} ($${confirmed.price}) — ${confirmed.date} at ${confirmed.time}. Client: ${confirmed.clientName}`;
    return `${STUDIO_INFO.whatsappUrl}?text=${encodeURIComponent(text)}`;
  }, [confirmed]);

  return (
    <section
      id="booking"
      className="section-glow section-rule py-20 sm:py-24 border-t border-[#D4AF37]/15 bg-[#090909]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="kicker text-xs font-mono tracking-[0.18em] uppercase text-[#DFB456] mb-3">
            {t.booking.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#FCE7A2] tracking-tight text-balance">
            {t.booking.title}
          </h2>
          <p className="mt-3 text-base text-[#E8C56E]/80 leading-relaxed">
            {t.booking.subtitle}
          </p>
        </div>

        <div className="gold-frame rounded-2xl p-6 sm:p-8 lg:p-10">
          {confirmed ? (
            <div className="py-6 text-center max-w-xl mx-auto space-y-6">
              <div className="w-14 h-14 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center mx-auto text-[#FCE7A2]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-3xl font-semibold text-[#FCE7A2]">
                  {t.booking.successTitle}
                </h3>
                <p className="text-sm sm:text-base text-[#E8C56E]/80">
                  {t.booking.successSubtitle}
                </p>
                {confirmed.paymentStatus === 'zelle_pending' && (
                  <p className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full border border-[#A970FF]/50 bg-[#6D1ED4]/20 text-xs font-semibold text-[#E9DCFF]">
                    {t.booking.zelleAwaiting} · ${confirmed.price}
                  </p>
                )}
                {confirmed.paymentStatus === 'paid' && (
                  <p className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full border border-emerald-400/40 bg-emerald-950/40 text-xs font-semibold text-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.booking.paymentPaid} · ${confirmed.price}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-[#D4AF37]/25 bg-[#070707] p-5 text-left space-y-3">
                <div className="flex items-center justify-between text-xs text-[#B69347] border-b border-[#D4AF37]/15 pb-3">
                  <span>{t.booking.refLabel}</span>
                  <span className="font-mono text-sm font-semibold text-[#FCE7A2] tabular-nums">
                    {confirmed.referenceCode}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#E8C56E]/75">{confirmed.serviceName}</span>
                  <span className="font-mono font-semibold text-[#FCE7A2] tabular-nums">
                    ${confirmed.price}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <bdi className="text-[#E8C56E]/75">{STUDIO_INFO.brand}</bdi>
                  <span className="font-mono text-[#FCE7A2] tabular-nums">
                    <bdi>
                      {confirmed.date} · {confirmed.time}
                    </bdi>
                  </span>
                </div>
                <div className="text-xs text-[#B69347] pt-1">
                  <bdi>{STUDIO_INFO.address}</bdi>
                </div>
              </div>

              {confirmed.paymentStatus === 'zelle_pending' && zelleInfo && (
                <div className="rounded-lg border border-[#A970FF]/50 bg-[#6D1ED4]/12 p-5 text-left space-y-3">
                  <div className="flex items-center gap-2 text-[#E9DCFF] font-semibold">
                    <span className="w-6 h-6 rounded-full bg-[#6D1ED4] text-white text-xs font-bold flex items-center justify-center">Z</span>
                    {t.booking.zelleTitle}
                  </div>
                  {(
                    [
                      ['amount', t.booking.zelleAmountLabel, `$${zelleInfo.amount}`],
                      ['recipient', t.booking.zelleRecipientLabel, zelleInfo.recipient],
                      ...(zelleInfo.name ? [['name', t.booking.zelleNameLabel, zelleInfo.name]] : []),
                      ['memo', t.booking.zelleMemoLabel, zelleInfo.memo],
                    ] as [string, string, string][]
                  ).map(([key, label, value]) => (
                    <div key={key} className="flex items-center justify-between gap-3 text-sm border-t border-[#A970FF]/20 pt-3">
                      <span className="text-[#CDB8F5]">{label}</span>
                      <span className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-white tabular-nums break-all text-right">{value}</span>
                        <button
                          type="button"
                          onClick={() => copyText(key, key === 'amount' ? String(zelleInfo.amount) : value)}
                          className="text-xs px-2 py-1 rounded border border-[#A970FF]/50 text-[#E9DCFF] hover:bg-[#6D1ED4]/40 cursor-pointer whitespace-nowrap"
                        >
                          {copied === key ? t.booking.copiedBtn : t.booking.copyBtn}
                        </button>
                      </span>
                    </div>
                  ))}
                  <p className="text-xs text-[#CDB8F5] leading-relaxed pt-1">{t.booking.zelleNote}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={whatsappBookingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md text-sm font-semibold btn-gold-primary whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t.booking.sendWhatsApp}
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-md text-sm font-semibold btn-gold-outline whitespace-nowrap cursor-pointer"
                >
                  {t.booking.bookAnother}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => handleSubmit(e)} className="space-y-8" noValidate>
              {/* Step 1: Service */}
              <div>
                <h3 className="text-sm font-semibold text-[#FCE7A2] mb-3 flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-[#D4AF37]" />
                  {t.booking.stepService}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {services.map((svc) => {
                    const active = currentService?.id === svc.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => onSelectService(svc.id)}
                        aria-pressed={active}
                        className={`text-left px-4 py-3 rounded-lg border transition-colors duration-150 cursor-pointer flex items-center justify-between gap-4 ${
                          active
                            ? 'border-[#D4AF37] bg-[#D4AF37]/12'
                            : 'border-[#D4AF37]/20 bg-[#080808] hover:border-[#D4AF37]/45'
                        }`}
                      >
                        <span className="text-sm sm:text-base font-semibold text-[#FCE7A2]">
                          {svc.name}
                        </span>
                        <span className="font-display text-xl font-bold text-[#FCE7A2] font-mono tabular-nums shrink-0">
                          ${svc.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Date */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <h3 className="text-sm font-semibold text-[#FCE7A2] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#D4AF37]" />
                    {t.booking.stepDate}
                  </h3>
                  <input
                    type="date"
                    value={selectedDate}
                    min={upcomingDates[0]}
                    onChange={(e) => {
                      if (e.target.value) setSelectedDate(e.target.value);
                    }}
                    aria-label={t.booking.stepDate}
                    className="px-3 py-1.5 rounded-md bg-[#080808] border border-[#D4AF37]/30 text-xs font-mono text-[#FCE7A2] focus:outline-none focus:border-[#D4AF37] [color-scheme:dark]"
                  />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5">
                  {upcomingDates.map((dateStr, idx) => {
                    const fmt = formatDayShort(dateStr, lang, t, idx);
                    const active = selectedDate === dateStr;
                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setSelectedDate(dateStr)}
                        className={`px-2 py-3 rounded-lg border text-center transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-[#D4AF37] bg-[#D4AF37] text-[#070707]'
                            : 'border-[#D4AF37]/20 bg-[#080808] text-[#E8C56E] hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <div
                          className={`text-[11px] font-medium truncate ${
                            active ? 'text-[#070707]/80' : 'text-[#B69347]'
                          }`}
                        >
                          {fmt.top}
                        </div>
                        <div className="text-lg font-mono font-semibold tabular-nums mt-0.5">
                          {fmt.num}
                        </div>
                        <div
                          className={`text-[11px] ${
                            active ? 'text-[#070707]/80' : 'text-[#B69347]'
                          }`}
                        >
                          {fmt.month}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Time Slots */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-[#FCE7A2] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#D4AF37]" />
                    {t.booking.stepTime}
                  </h3>
                  {availability && (
                    <span className="text-xs font-mono text-[#B69347] tabular-nums">
                      {availability.hoursLabel ? `${HOURS_PREFIX[lang]}: ${availability.hoursLabel}` : DAY_OFF[lang]}
                    </span>
                  )}
                </div>

                {loadingSlots ? (
                  <div className="py-6 text-sm text-[#B69347] font-mono">
                    {t.booking.loadingSlots}
                  </div>
                ) : slotsError || !availability ? (
                  <div className="py-4 text-sm text-amber-300">
                    {slotsError || t.booking.noSlots}
                  </div>
                ) : availability.slots.every((s) => !s.available) ? (
                  <div className="py-4 px-4 rounded-lg border border-[#D4AF37]/20 bg-[#080808] text-sm text-[#E8C56E]/80">
                    {t.booking.noSlots}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                    {availability.slots.map((slot) => {
                      const active = selectedTime === slot.time && slot.available;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`py-2.5 px-3 rounded-md border font-mono text-sm font-medium tabular-nums transition-colors duration-150 ${
                            !slot.available
                              ? 'border-[#D4AF37]/10 bg-[#070707] text-[#E8C56E]/25 line-through cursor-not-allowed'
                              : active
                                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#070707] font-semibold cursor-pointer'
                                : 'border-[#D4AF37]/25 bg-[#080808] text-[#FCE7A2] hover:border-[#D4AF37]/65 cursor-pointer'
                          }`}
                          title={!slot.available ? t.booking.slotTaken : slot.time}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Step 4: Details */}
              <div>
                <h3 className="text-sm font-semibold text-[#FCE7A2] mb-3">
                  {t.booking.stepDetails}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs text-[#B69347] mb-1.5"
                    >
                      {t.booking.nameLabel}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#B69347] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder={t.booking.namePlaceholder}
                        className="w-full pl-10 pr-4 py-3 rounded-md bg-[#080808] border border-[#D4AF37]/25 text-sm text-[#FCE7A2] placeholder:text-[#B69347]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs text-[#B69347] mb-1.5"
                    >
                      {t.booking.phoneLabel}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#B69347] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder={t.booking.phonePlaceholder}
                        className="w-full pl-10 pr-4 py-3 rounded-md bg-[#080808] border border-[#D4AF37]/25 text-sm font-mono text-[#FCE7A2] placeholder:text-[#B69347]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {paymentNotice && !formError && (
                <div
                  role="status"
                  className="p-3.5 rounded-md border border-[#D4AF37]/35 bg-[#D4AF37]/8 text-sm text-[#FCE7A2]"
                >
                  {paymentNotice}
                </div>
              )}

              {paymentsMode === 'test' && (
                <p className="text-xs text-[#B69347] leading-relaxed">{t.booking.testModeNote}</p>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-md border border-amber-400/40 bg-amber-950/30 text-sm text-amber-200"
                >
                  {formError}
                </div>
              )}

              <div className={`pt-2 flex flex-col ${paymentsMode !== 'off' && zelleEnabled ? '' : 'sm:flex-row sm:items-center'} justify-between gap-4 border-t border-[#D4AF37]/15`}>
                <div className="text-sm text-[#E8C56E]/80 font-mono tabular-nums">
                  {currentService?.name} ·{' '}
                  <span className="text-[#FCE7A2] font-semibold">
                    <bdi>${currentService?.price}</bdi>
                  </span>
                  {selectedTime ? (
                    <>
                      {' · '}
                      <bdi>
                        {selectedDate} {selectedTime}
                      </bdi>
                    </>
                  ) : null}
                </div>
                {paymentsMode !== 'off' || zelleEnabled ? (
                  <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap sm:justify-end gap-3 w-full sm:w-auto sm:self-end">
                    <button
                      type="button"
                      onClick={(e) => handleSubmit(e, 'shop')}
                      disabled={submitting || !selectedTime}
                      className="px-6 py-3.5 rounded-md text-sm font-semibold btn-gold-outline whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                    >
                      {submitting && submitMode === 'shop' ? t.booking.submittingBtn : t.booking.payAtShopBtn}
                    </button>
                    {zelleEnabled && (
                      <button
                        type="button"
                        onClick={(e) => handleSubmit(e, 'zelle')}
                        disabled={submitting || !selectedTime}
                        className="px-6 py-3.5 rounded-md text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#A970FF]/60 bg-[#6D1ED4]/20 text-[#E9DCFF] hover:bg-[#6D1ED4]/35 transition-colors"
                      >
                        <span className="font-bold text-[#C9A6FF]" aria-hidden="true">Z</span>
                        {submitting && submitMode === 'zelle'
                          ? t.booking.submittingBtn
                          : `${t.booking.zelleBtn} · $${currentService?.price}`}
                      </button>
                    )}
                    {paymentsMode !== 'off' && (
                      <button
                        type="button"
                        onClick={(e) => handleSubmit(e, 'card')}
                        disabled={submitting || !selectedTime}
                        className="px-7 py-3.5 rounded-md text-sm font-semibold btn-gold-primary whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] inline-flex items-center justify-center gap-2"
                      >
                        <CreditCard className="w-4 h-4" />
                        {submitting && submitMode === 'card'
                          ? t.booking.redirectingToPayment
                          : `${t.booking.payBtn} · $${currentService?.price}`}
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting || !selectedTime}
                    className="px-7 py-3.5 rounded-md text-sm font-semibold btn-gold-primary whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                  >
                    {submitting ? t.booking.submittingBtn : t.booking.confirmBtn}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
