import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Ban,
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  LogOut,
  Send,
  Phone,
  Plus,
  RefreshCw,
  X,
  CalendarCheck,
  PencilLine,
} from 'lucide-react';
import { SiteEditor } from './SiteEditor';

type PaymentStatus = 'not_required' | 'pending' | 'paid' | 'zelle_pending';

interface Booking {
  id: string;
  referenceCode: string;
  serviceId: string;
  price: number;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  language: string;
  createdAt: string;
  paymentStatus?: PaymentStatus;
  paidVia?: 'card' | 'cash' | 'zelle';
  kind?: 'booking' | 'blocked';
  source?: 'site' | 'admin';
}

interface AdminDay {
  date: string;
  dayOfWeek: number;
  hoursLabel: string;
  slots: string[];
  bookings: Booking[];
}

interface ServiceOption {
  id: string;
  name: string;
  price: number;
  hidden?: boolean;
}

const TOKEN_KEY = '996-admin-token';
const DAYS_SHOWN = 14;
const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDay(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

function loadToken(): string | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const { token, expiresAt } = JSON.parse(raw) as { token: string; expiresAt: number };
    return expiresAt > Date.now() ? token : null;
  } catch {
    return null;
  }
}

function statusBadge(b: Booking): { label: string; className: string } {
  if (b.kind === 'blocked') return { label: 'Закрыто', className: 'bg-white/10 text-[#C8BFB2]' };
  switch (b.paymentStatus) {
    case 'paid':
      if (b.paidVia === 'zelle') return { label: 'Zelle получен', className: 'bg-emerald-500/15 text-emerald-300' };
      if (b.paidVia === 'cash') return { label: 'Оплачено в салоне', className: 'bg-emerald-500/15 text-emerald-300' };
      return { label: 'Оплачено картой', className: 'bg-emerald-500/15 text-emerald-300' };
    case 'zelle_pending':
      return { label: 'Ждёт Zelle', className: 'bg-[#6D1ED4]/25 text-[#D9C4FF]' };
    case 'pending':
      return { label: 'Ждёт оплаты картой', className: 'bg-amber-500/15 text-amber-300' };
    default:
      return { label: 'Оплата в салоне', className: 'bg-[#DFB456]/12 text-[#DFB456]' };
  }
}

export default function AdminPanel() {
  const [token, setToken] = useState<string | null>(() => loadToken());

  useEffect(() => {
    document.title = 'Админ · 996 Barbershop';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0907] text-[#F6F1E7] font-sans">
      {token ? <Dashboard token={token} onLogout={logout} /> : <Login onLogin={setToken} />}
    </div>
  );
}

function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setEnabled(Boolean(d?.enabled)))
      .catch(() => setEnabled(null));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) {
        localStorage.setItem(TOKEN_KEY, JSON.stringify(data));
        onLogin(data.token);
        return;
      }
      setError(
        data.error === 'TOO_MANY_ATTEMPTS'
          ? 'Слишком много попыток. Подождите 15 минут.'
          : data.error === 'ADMIN_DISABLED'
            ? 'Админ-панель не включена: задайте ADMIN_PASSWORD в Vercel.'
            : 'Неверный пароль.',
      );
    } catch {
      setError('Нет связи с сервером.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-[#DFB456]/25 bg-[#13100C] p-7 space-y-5 shadow-2xl"
      >
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full border border-[#DFB456]/40 flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#DFB456]" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-wide">996 BARBERSHOP</h1>
          <p className="text-sm text-[#C8BFB2]">Вход в админ-панель</p>
        </div>
        {enabled === false ? (
          <p className="text-sm text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            Админ-панель ещё не включена. Добавьте переменную ADMIN_PASSWORD в настройках Vercel и сделайте
            повторный деплой.
          </p>
        ) : (
          <>
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль"
              className="w-full rounded-lg bg-[#0B0907] border border-white/15 focus:border-[#DFB456] outline-none px-4 py-3 text-base"
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={busy || password.length === 0}
              className="w-full py-3 rounded-lg font-semibold btn-gold-primary disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Вход…' : 'Войти'}
            </button>
          </>
        )}
        <a href="/" className="block text-center text-xs text-[#C8BFB2] hover:text-[#DFB456]">
          ← На сайт
        </a>
      </form>
    </div>
  );
}

type Draft = { date: string; time: string };

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [from, setFrom] = useState<string | null>(null);
  const [today, setToday] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [days, setDays] = useState<AdminDay[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [showFree, setShowFree] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTelegram, setShowTelegram] = useState(false);
  const [tab, setTab] = useState<'bookings' | 'site'>(() =>
    window.location.hash === '#site' ? 'site' : 'bookings',
  );
  useEffect(() => {
    window.history.replaceState(null, '', tab === 'site' ? '#site' : window.location.pathname);
  }, [tab]);

  const api = useCallback(
    async (path: string, init?: RequestInit) => {
      const res = await fetch(path, {
        ...init,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init?.headers || {}) },
      });
      if (res.status === 401) {
        onLogout();
        throw new Error('UNAUTHORIZED');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'ERROR');
      return data;
    },
    [token, onLogout],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = from ? `?from=${from}&days=${DAYS_SHOWN}` : `?days=${DAYS_SHOWN}`;
      const data = await api(`/api/admin/bookings${query}`);
      setDays(data.days);
      setServices(data.services);
      setToday(data.today);
      if (!from) setFrom(data.days[0]?.date ?? data.today);
      setSelected((current) =>
        current && data.days.some((d: AdminDay) => d.date === current) ? current : data.days[0]?.date ?? null,
      );
    } catch (err) {
      if ((err as Error).message !== 'UNAUTHORIZED') setError('Не удалось загрузить записи.');
    } finally {
      setLoading(false);
    }
  }, [api, from]);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const day = days.find((d) => d.date === selected) ?? null;
  const clientBookings = useMemo(() => (day ? day.bookings.filter((b) => b.kind !== 'blocked') : []), [day]);
  const totals = useMemo(() => {
    const sum = (list: Booking[]) => list.reduce((acc, b) => acc + b.price, 0);
    return {
      count: clientBookings.length,
      total: sum(clientBookings),
      paid: sum(clientBookings.filter((b) => b.paymentStatus === 'paid')),
      zelle: sum(clientBookings.filter((b) => b.paymentStatus === 'zelle_pending')),
    };
  }, [clientBookings]);

  const act = async (b: Booking, action: 'cash' | 'zelle' | 'cancel') => {
    if (action === 'cancel') {
      const question =
        b.kind === 'blocked'
          ? `Открыть время ${b.time} для записи?`
          : `Отменить запись ${b.referenceCode} (${b.clientName}, ${b.time})?` +
            (b.paymentStatus === 'paid' && (!b.paidVia || b.paidVia === 'card')
              ? '\n\nОплата картой не вернётся автоматически: сделайте возврат в Stripe.'
              : '');
      if (!window.confirm(question)) return;
    }
    setBusyId(b.id);
    try {
      const path =
        action === 'cancel' ? `/api/admin/bookings/${b.id}/cancel` : `/api/admin/bookings/${b.id}/paid`;
      await api(path, {
        method: 'POST',
        body: JSON.stringify({ date: b.date, time: b.time, via: action }),
      });
      await load();
    } catch (err) {
      if ((err as Error).message !== 'UNAUTHORIZED') window.alert('Не получилось. Обновите страницу и попробуйте снова.');
    } finally {
      setBusyId(null);
    }
  };

  const block = async (date: string, time: string) => {
    setBusyId(`${date} ${time}`);
    try {
      await api('/api/admin/bookings', { method: 'POST', body: JSON.stringify({ date, time, blocked: true }) });
      await load();
    } catch (err) {
      if ((err as Error).message === 'SLOT_UNAVAILABLE') window.alert('Это время уже занято.');
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const shiftRange = (delta: number) => {
    if (!from) return;
    const next = addDays(from, delta);
    setFrom(next);
    setSelected(next);
  };

  const jumpTo = (date: string) => {
    if (!date) return;
    setFrom(date);
    setSelected(date);
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide">
            996 BARBERSHOP <span className="text-[#DFB456]">· Админ</span>
          </h1>
          <p className="text-xs text-[#C8BFB2] mt-1">Записи обновляются каждую минуту · время Чикаго</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTelegram((v) => !v)}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer ${
              showTelegram ? 'border-[#DFB456] text-[#DFB456]' : 'border-white/15 hover:border-[#DFB456]/60'
            }`}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Telegram</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCalendar((v) => !v)}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer ${
              showCalendar ? 'border-[#DFB456] text-[#DFB456]' : 'border-white/15 hover:border-[#DFB456]/60'
            }`}
          >
            <CalendarPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Календарь</span>
          </button>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-sm hover:border-[#DFB456]/60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Обновить</span>
          </button>
          <a
            href="/"
            className="px-3 py-2 rounded-lg border border-white/15 text-sm hover:border-[#DFB456]/60"
          >
            Сайт
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-sm hover:border-red-400/60 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Выйти</span>
          </button>
        </div>
      </header>

      {showTelegram && <TelegramSetup api={api} onClose={() => setShowTelegram(false)} />}
      {showCalendar && <CalendarSetup api={api} onClose={() => setShowCalendar(false)} />}

      <div className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-xl border border-white/10 bg-[#13100C] max-w-md">
        {(
          [
            ['bookings', 'Записи', <CalendarCheck key="i" className="w-4 h-4" />],
            ['site', 'Изменить сайт', <PencilLine key="i" className="w-4 h-4" />],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm cursor-pointer ${
              tab === id ? 'bg-[#DFB456] text-[#0B0907] font-semibold' : 'text-[#C8BFB2] hover:text-[#F6F1E7]'
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {tab === 'site' ? (
        <SiteEditor api={api} />
      ) : (
      <>

      {/* Days strip */}
      <div className="flex items-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => shiftRange(-7)}
          aria-label="Раньше"
          className="shrink-0 w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center hover:border-[#DFB456]/60 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {days.map((d) => {
            const count = d.bookings.filter((b) => b.kind !== 'blocked').length;
            const active = d.date === selected;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelected(d.date)}
                className={`shrink-0 w-[68px] rounded-xl border px-2 py-2 text-center cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#DFB456] text-[#0B0907] border-[#DFB456]'
                    : 'border-white/12 bg-[#13100C] hover:border-[#DFB456]/50'
                }`}
              >
                <div className={`text-[11px] ${active ? 'text-[#0B0907]/70' : 'text-[#C8BFB2]'}`}>
                  {d.date === today ? 'Сегодня' : WEEKDAYS[d.dayOfWeek]}
                </div>
                <div className="font-mono text-lg font-bold leading-tight">{Number(d.date.slice(8))}</div>
                <div
                  className={`text-[11px] font-semibold ${
                    active ? 'text-[#0B0907]' : count ? 'text-[#DFB456]' : 'text-[#C8BFB2]/50'
                  }`}
                >
                  {count ? `${count} зап.` : '—'}
                </div>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => shiftRange(7)}
          aria-label="Позже"
          className="shrink-0 w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center hover:border-[#DFB456]/60 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <label className="shrink-0 relative w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center hover:border-[#DFB456]/60 cursor-pointer">
          <CalendarDays className="w-4 h-4" />
          <input
            type="date"
            aria-label="Выбрать дату"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => jumpTo(e.target.value)}
          />
        </label>
      </div>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      {day && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{formatDay(day.date)}</h2>
              <p className="text-xs text-[#C8BFB2] flex items-center gap-1 mt-1">
                <Clock className="w-3.5 h-3.5" /> {day.hoursLabel}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-[#C8BFB2] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showFree}
                onChange={(e) => setShowFree(e.target.checked)}
                className="accent-[#DFB456]"
              />
              Показывать свободное время
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <Stat label="Записей" value={String(totals.count)} />
            <Stat label="Сумма" value={`$${totals.total}`} />
            <Stat label="Оплачено" value={`$${totals.paid}`} accent="text-emerald-300" />
            <Stat label="Ждёт Zelle" value={`$${totals.zelle}`} accent="text-[#D9C4FF]" />
          </div>

          <div className="space-y-2">
            {day.slots.map((time) => {
              const b = day.bookings.find((x) => x.time === time);
              if (!b) {
                if (!showFree) return null;
                const isDraft = draft?.date === day.date && draft.time === time;
                return (
                  <div key={time} className="rounded-xl border border-dashed border-white/10 px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm w-12 text-[#C8BFB2]">{time}</span>
                      <span className="flex-1 text-sm text-[#C8BFB2]/60">Свободно</span>
                      {!isDraft && (
                        <>
                          <button
                            type="button"
                            onClick={() => setDraft({ date: day.date, time })}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-[#DFB456]/40 text-[#DFB456] hover:bg-[#DFB456]/10 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Запись
                          </button>
                          <button
                            type="button"
                            disabled={busyId === `${day.date} ${time}`}
                            onClick={() => block(day.date, time)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-white/15 text-[#C8BFB2] hover:bg-white/5 cursor-pointer disabled:opacity-50"
                          >
                            <Ban className="w-3.5 h-3.5" /> Закрыть
                          </button>
                        </>
                      )}
                    </div>
                    {isDraft && (
                      <NewBookingForm
                        services={services.filter((s) => !s.hidden)}
                        onCancel={() => setDraft(null)}
                        onSave={async (fields) => {
                          try {
                            await api('/api/admin/bookings', {
                              method: 'POST',
                              body: JSON.stringify({ date: day.date, time, ...fields }),
                            });
                            setDraft(null);
                            await load();
                          } catch (err) {
                            const code = (err as Error).message;
                            if (code === 'SLOT_UNAVAILABLE') {
                              window.alert('Это время уже занято.');
                              setDraft(null);
                              await load();
                            } else if (code !== 'UNAUTHORIZED') {
                              window.alert('Проверьте имя и услугу.');
                            }
                          }
                        }}
                      />
                    )}
                  </div>
                );
              }

              const badge = statusBadge(b);
              const busy = busyId === b.id;
              if (b.kind === 'blocked') {
                return (
                  <div
                    key={time}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5"
                  >
                    <span className="font-mono text-sm w-12 text-[#C8BFB2]">{time}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="flex-1" />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => act(b, 'cancel')}
                      className="text-xs px-2.5 py-1.5 rounded-md border border-white/15 hover:bg-white/5 cursor-pointer disabled:opacity-50"
                    >
                      Открыть
                    </button>
                  </div>
                );
              }

              const serviceName = services.find((s) => s.id === b.serviceId)?.name ?? b.serviceId;
              return (
                <div
                  key={time}
                  className="rounded-xl border border-[#DFB456]/30 bg-[#13100C] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="font-mono text-base font-bold text-[#DFB456] w-12 shrink-0">{time}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold truncate">{b.clientName || '—'}</span>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badge.className}`}>
                          {badge.label}
                        </span>
                        {b.source === 'admin' && (
                          <span className="text-[11px] text-[#C8BFB2]/70">добавлено вручную</span>
                        )}
                      </div>
                      <div className="text-sm text-[#C8BFB2] mt-0.5">
                        {serviceName} · <span className="text-[#F6F1E7] font-semibold">${b.price}</span>
                        {b.referenceCode && <span className="font-mono text-xs ml-2">{b.referenceCode}</span>}
                      </div>
                      {b.clientPhone && (
                        <a
                          href={`tel:${b.clientPhone.replace(/[^\d+]/g, '')}`}
                          className="inline-flex items-center gap-1 text-sm text-[#DFB456] mt-1 hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5" /> {b.clientPhone}
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    {b.paymentStatus === 'zelle_pending' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => act(b, 'zelle')}
                        className="text-xs px-3 py-2 rounded-md border border-[#A970FF]/60 bg-[#6D1ED4]/20 text-[#E9DCFF] hover:bg-[#6D1ED4]/35 cursor-pointer disabled:opacity-50"
                      >
                        Zelle получен
                      </button>
                    )}
                    {(b.paymentStatus === 'not_required' || b.paymentStatus === 'zelle_pending' || !b.paymentStatus) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => act(b, 'cash')}
                        className="text-xs px-3 py-2 rounded-md border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/10 cursor-pointer disabled:opacity-50"
                      >
                        Оплачено в салоне
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => act(b, 'cancel')}
                      className="inline-flex items-center gap-1 text-xs px-3 py-2 rounded-md border border-red-400/30 text-red-300 hover:bg-red-500/10 cursor-pointer disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" /> Отменить
                    </button>
                  </div>
                </div>
              );
            })}
            {!showFree && clientBookings.length === 0 && (
              <p className="text-sm text-[#C8BFB2] py-6 text-center">На этот день записей нет.</p>
            )}
          </div>
        </>
      )}
      </>
      )}
    </div>
  );
}

function Stat({ label, value, accent = 'text-[#F6F1E7]' }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#13100C] px-4 py-3">
      <div className="text-xs text-[#C8BFB2]">{label}</div>
      <div className={`font-mono text-xl font-bold mt-0.5 ${accent}`}>{value}</div>
    </div>
  );
}

function NewBookingForm({
  services,
  onSave,
  onCancel,
}: {
  services: ServiceOption[];
  onSave: (fields: { serviceId: string; clientName: string; clientPhone: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? '');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({ serviceId, clientName, clientPhone });
    setSaving(false);
  };

  const field =
    'rounded-md bg-[#0B0907] border border-white/15 focus:border-[#DFB456] outline-none px-3 py-2 text-sm w-full';
  return (
    <form onSubmit={submit} className="mt-3 grid grid-cols-1 sm:grid-cols-[1.3fr_1fr_1fr_auto] gap-2">
      <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={field}>
        {services.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} — ${s.price}
          </option>
        ))}
      </select>
      <input
        value={clientName}
        onChange={(e) => setClientName(e.target.value)}
        placeholder="Имя клиента"
        autoFocus
        className={field}
      />
      <input
        value={clientPhone}
        onChange={(e) => setClientPhone(e.target.value)}
        placeholder="Телефон"
        type="tel"
        className={field}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving || clientName.trim().length < 2}
          className="px-4 py-2 rounded-md text-sm font-semibold btn-gold-primary disabled:opacity-50 cursor-pointer"
        >
          Сохранить
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 rounded-md text-sm border border-white/15 hover:bg-white/5 cursor-pointer"
        >
          Отмена
        </button>
      </div>
    </form>
  );
}

function CalendarSetup({
  api,
  onClose,
}: {
  api: (path: string, init?: RequestInit) => Promise<{ url?: string }>;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api('/api/admin/calendar')
      .then((d) => (d.url ? setUrl(d.url) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [api]);

  const webcal = url ? url.replace(/^https?:/, 'webcal:') : '';
  const google = webcal ? `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}` : '';

  const copy = () => {
    if (!url) return;
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      },
      () => {},
    );
  };

  return (
    <section className="mb-6 rounded-2xl border border-[#DFB456]/35 bg-[#13100C] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Записи в календаре телефона</h2>
          <p className="text-sm text-[#C8BFB2] mt-1 max-w-2xl">
            Подпишитесь один раз — новые записи будут сами появляться в календаре с именем, телефоном и
            услугой, а за 30 минут придёт напоминание. Отменённые записи исчезнут.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="shrink-0 w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/5 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {failed && <p className="mt-4 text-sm text-red-400">Не удалось получить ссылку. Обновите страницу.</p>}
      {url && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-white/10 p-4 space-y-3">
            <div className="font-semibold">iPhone</div>
            <p className="text-sm text-[#C8BFB2]">
              Откройте эту страницу на iPhone в Safari, нажмите кнопку и затем «Подписаться».
            </p>
            <a
              href={webcal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold btn-gold-primary"
            >
              <CalendarPlus className="w-4 h-4" /> Добавить в iPhone
            </a>
          </div>
          <div className="rounded-xl border border-white/10 p-4 space-y-3">
            <div className="font-semibold">Google Календарь (Android)</div>
            <p className="text-sm text-[#C8BFB2]">
              Откройте на компьютере, где вы вошли в Google, и нажмите «Добавить». Google обновляет такие
              календари реже — с задержкой до нескольких часов.
            </p>
            <a
              href={google}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold btn-gold-outline"
            >
              <CalendarPlus className="w-4 h-4" /> Добавить в Google
            </a>
          </div>
          <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-2">
            <code className="flex-1 min-w-0 truncate rounded-lg bg-[#0B0907] border border-white/10 px-3 py-2 text-xs text-[#C8BFB2]">
              {url}
            </code>
            <button
              type="button"
              onClick={copy}
              className="px-3 py-2 rounded-lg border border-white/15 text-sm hover:bg-white/5 cursor-pointer whitespace-nowrap"
            >
              {copied ? 'Скопировано' : 'Копировать ссылку'}
            </button>
          </div>
          <p className="md:col-span-2 text-xs text-[#C8BFB2]/80">
            Ссылка секретная — не отправляйте её посторонним. Если смените пароль админки, ссылка изменится и
            подписку нужно будет сделать заново.
          </p>
        </div>
      )}
    </section>
  );
}

interface TelegramState {
  configured: boolean;
  botUsername?: string | null;
  tokenValid?: boolean;
  chats: { id: number; name: string }[];
}

function TelegramSetup({
  api,
  onClose,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  api: (path: string, init?: RequestInit) => Promise<any>;
  onClose: () => void;
}) {
  const [state, setState] = useState<TelegramState | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const refresh = useCallback(() => {
    api('/api/admin/telegram')
      .then((d: TelegramState) => setState(d))
      .catch(() => setNote('Не удалось загрузить настройки Telegram.'));
  }, [api]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setNote(null);
    try {
      await fn();
    } catch {
      setNote('Telegram не ответил. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  };

  const link = () =>
    run(async () => {
      const d = await api('/api/admin/telegram/link', { method: 'POST', body: '{}' });
      setState((s) => (s ? { ...s, chats: d.chats } : s));
      setNote(
        d.added.length > 0
          ? `Подключено: ${d.added.map((c: { name: string }) => c.name).join(', ')}. Проверьте Telegram.`
          : 'Новых чатов не найдено. Откройте бота, нажмите «Start» (или отправьте любое сообщение) и попробуйте снова.',
      );
    });

  const test = () =>
    run(async () => {
      const d = await api('/api/admin/telegram/test', { method: 'POST', body: '{}' });
      setNote(d.sent > 0 ? 'Тестовое сообщение отправлено.' : 'Не отправлено: нет подключённых чатов.');
    });

  const unlink = (id: number) =>
    run(async () => {
      const d = await api('/api/admin/telegram/unlink', { method: 'POST', body: JSON.stringify({ id }) });
      setState((s) => (s ? { ...s, chats: d.chats } : s));
    });

  const botUrl = state?.botUsername ? `https://t.me/${state.botUsername}` : null;

  return (
    <section className="mb-6 rounded-2xl border border-[#2AABEE]/40 bg-[#13100C] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Уведомления в Telegram</h2>
          <p className="text-sm text-[#C8BFB2] mt-1 max-w-2xl">
            О каждой новой записи бот сразу присылает сообщение: дата, время, услуга, имя и телефон клиента.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="shrink-0 w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center hover:bg-white/5 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {state && !state.configured && (
        <ol className="mt-4 text-sm text-[#C8BFB2] space-y-1.5 list-decimal list-inside">
          <li>В Telegram откройте @BotFather → /newbot, придумайте имя бота.</li>
          <li>BotFather пришлёт токен (вида 123456:ABC…). Никому его не показывайте.</li>
          <li>
            В Vercel → Settings → Environment Variables добавьте TELEGRAM_BOT_TOKEN с этим токеном (Production) и
            попросите сделать повторный деплой.
          </li>
        </ol>
      )}

      {state?.configured && state.tokenValid === false && (
        <p className="mt-4 text-sm text-red-400">
          Telegram не принял токен бота. Проверьте TELEGRAM_BOT_TOKEN в Vercel.
        </p>
      )}

      {state?.configured && state.tokenValid && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {botUrl && (
              <a
                href={botUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#2AABEE] text-white hover:bg-[#229ED9]"
              >
                <Send className="w-4 h-4" /> 1. Открыть @{state.botUsername} и нажать Start
              </a>
            )}
            <button
              type="button"
              onClick={link}
              disabled={busy}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold btn-gold-primary disabled:opacity-50 cursor-pointer"
            >
              2. Подключить
            </button>
            {state.chats.length > 0 && (
              <button
                type="button"
                onClick={test}
                disabled={busy}
                className="px-4 py-2.5 rounded-lg text-sm border border-white/15 hover:bg-white/5 disabled:opacity-50 cursor-pointer"
              >
                Отправить тест
              </button>
            )}
          </div>

          <div>
            <div className="text-xs text-[#C8BFB2] mb-2">Получают уведомления:</div>
            {state.chats.length === 0 ? (
              <p className="text-sm text-[#C8BFB2]/70">Пока никто.</p>
            ) : (
              <ul className="space-y-2">
                {state.chats.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 px-3 py-2 text-sm"
                  >
                    <span>{c.name}</span>
                    <button
                      type="button"
                      onClick={() => unlink(c.id)}
                      disabled={busy}
                      className="text-xs px-2.5 py-1 rounded-md border border-red-400/30 text-red-300 hover:bg-red-500/10 cursor-pointer disabled:opacity-50"
                    >
                      Отключить
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-xs text-[#C8BFB2]/80">
            Чтобы добавить ещё человека (например, второго мастера), пусть он тоже нажмёт Start в боте, затем нажмите
            «Подключить».
          </p>
        </div>
      )}

      {note && <p className="mt-4 text-sm text-[#DFB456]">{note}</p>}
    </section>
  );
}
