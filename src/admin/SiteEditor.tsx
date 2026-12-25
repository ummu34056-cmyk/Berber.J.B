import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Languages,
  Megaphone,
  Plus,
  Scissors,
  Clock,
  Trash2,
  User,
  Images,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { BUILTIN_GALLERY, publishSiteContent } from '../lib/contentClient';
import type { DayHours, GalleryEntry, Lang, LocalText, ServiceItem, SiteContent } from '../lib/siteContent';

type Api = (path: string, init?: RequestInit) => Promise<any>;
type Section = 'services' | 'hours' | 'announcement' | 'master' | 'gallery';

const SECTIONS: { id: Section; label: string; icon: ReactNode }[] = [
  { id: 'services', label: 'Услуги и цены', icon: <Scissors className="w-4 h-4" /> },
  { id: 'hours', label: 'Часы работы', icon: <Clock className="w-4 h-4" /> },
  { id: 'gallery', label: 'Фото работ', icon: <Images className="w-4 h-4" /> },
  { id: 'announcement', label: 'Объявление', icon: <Megaphone className="w-4 h-4" /> },
  { id: 'master', label: 'Мастер', icon: <User className="w-4 h-4" /> },
];

const OTHER_LANGS: { id: Lang; label: string }[] = [
  { id: 'ky', label: 'Кыргызча' },
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية' },
];

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_NAMES = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const TIME_OPTIONS = Array.from({ length: 37 }, (_, i) => {
  const minutes = 6 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${minutes % 60 ? '30' : '00'}`;
});

const field =
  'w-full rounded-lg border border-white/15 bg-[#0B0907] px-3 py-2.5 text-sm text-[#F6F1E7] placeholder:text-[#6F665A] focus:outline-none focus:border-[#DFB456]';
const smallBtn =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-2 text-xs hover:border-[#DFB456]/60 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer';

function todayChicago(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(),
  );
}

function formatDate(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  return d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
}

function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

/** The built-in gallery as editable entries (with all four languages). */
function builtinGallery(): GalleryEntry[] {
  return TRANSLATIONS.ru.gallery.items.map((item, index) => {
    const text = (key: 'title' | 'caption' | 'category'): LocalText => ({
      ru: item[key],
      ky: TRANSLATIONS.ky.gallery.items[index]?.[key],
      en: TRANSLATIONS.en.gallery.items[index]?.[key],
      ar: TRANSLATIONS.ar.gallery.items[index]?.[key],
    });
    return { id: item.id, src: BUILTIN_GALLERY[item.id] ?? '', title: text('title'), caption: text('caption'), category: text('category') };
  });
}

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Resize a photo in the browser so uploads stay small (max 1400 px, under ~600 KB). */
async function resizePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(async () => {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  const width = 'naturalWidth' in bitmap ? bitmap.naturalWidth : bitmap.width;
  const height = 'naturalHeight' in bitmap ? bitmap.naturalHeight : bitmap.height;
  for (const [maxSide, quality] of [
    [1400, 0.82],
    [1200, 0.75],
    [1000, 0.7],
    [800, 0.65],
  ] as const) {
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let data = canvas.toDataURL('image/webp', quality);
    if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', quality);
    if (data.length * 0.75 < 600 * 1024) return data;
  }
  throw new Error('TOO_LARGE');
}

export function SiteEditor({ api }: { api: Api }) {
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [savedJson, setSavedJson] = useState('');
  const [section, setSection] = useState<Section>('services');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(() => {
    setLoadError(false);
    api('/api/admin/content')
      .then((content: SiteContent) => {
        setDraft(content);
        setSavedJson(JSON.stringify(content));
      })
      .catch(() => setLoadError(true));
  }, [api]);

  useEffect(load, [load]);

  const dirty = draft !== null && JSON.stringify(draft) !== savedJson;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (patch: Partial<SiteContent>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    setMessage(null);
    try {
      const saved: SiteContent = await api('/api/admin/content', { method: 'PUT', body: JSON.stringify(draft) });
      setDraft(saved);
      setSavedJson(JSON.stringify(saved));
      publishSiteContent(saved);
      setMessage({ ok: true, text: 'Сохранено. На сайте изменения появятся в течение 10 секунд.' });
    } catch (err) {
      if ((err as Error).message !== 'UNAUTHORIZED') setMessage({ ok: false, text: 'Не удалось сохранить. Попробуйте ещё раз.' });
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    if (!window.confirm('Отменить все несохранённые изменения?')) return;
    setDraft(JSON.parse(savedJson));
    setMessage(null);
  };

  if (loadError) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#13100C] p-6 text-sm text-[#C8BFB2]">
        Не удалось загрузить настройки сайта.{' '}
        <button type="button" onClick={load} className="text-[#DFB456] underline cursor-pointer">
          Повторить
        </button>
      </div>
    );
  }
  if (!draft) return <div className="py-10 text-center text-sm text-[#C8BFB2]">Загрузка…</div>;

  return (
    <div className="pb-28">
      <p className="text-sm text-[#C8BFB2] mb-4">
        Меняйте цены, часы, фото и тексты сайта. Пишите по-русски: где нет перевода, на других языках покажется русский текст.
      </p>

      <nav className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm cursor-pointer ${
              section === s.id
                ? 'border-[#DFB456] bg-[#DFB456] text-[#0B0907] font-semibold'
                : 'border-white/15 text-[#F6F1E7] hover:border-[#DFB456]/60'
            }`}
          >
            {s.icon}
            {s.label}
          </button>
        ))}
      </nav>

      {section === 'services' && <ServicesEditor services={draft.services} onChange={(services) => update({ services })} />}
      {section === 'hours' && (
        <HoursEditor
          hours={draft.hours}
          closedDates={draft.closedDates}
          onChange={(hours) => update({ hours })}
          onDatesChange={(closedDates) => update({ closedDates })}
        />
      )}
      {section === 'gallery' && (
        <GalleryEditor
          api={api}
          gallery={draft.gallery ?? builtinGallery()}
          onChange={(gallery) => update({ gallery })}
        />
      )}
      {section === 'announcement' && (
        <AnnouncementEditor value={draft.announcement} onChange={(announcement) => update({ announcement })} />
      )}
      {section === 'master' && <MasterEditor value={draft.master} onChange={(master) => update({ master })} />}

      {(dirty || message) && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DFB456]/40 bg-[#13100C]/95 backdrop-blur">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className={`text-sm ${message && !dirty ? (message.ok ? 'text-emerald-300' : 'text-red-300') : 'text-[#FCE7A2]'}`}>
              {dirty ? (message && !message.ok ? message.text : 'Есть несохранённые изменения') : message?.text}
            </p>
            {dirty ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={discard}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-lg border border-white/15 text-sm hover:border-white/40 cursor-pointer"
                >
                  Отменить
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#DFB456] text-[#0B0907] text-sm font-semibold hover:bg-[#E7C06A] disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {saving ? 'Сохраняю…' : 'Сохранить'}
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setMessage(null)} aria-label="Скрыть" className={smallBtn}>
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Card({ title, hint, children, actions }: { title: string; hint?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#13100C] p-4 sm:p-6 mb-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {hint && <p className="text-sm text-[#C8BFB2] mt-1 max-w-2xl">{hint}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

/** Russian text with optional translations under a toggle. */
function LocalTextInput({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
  maxLength,
}: {
  label?: string;
  value: LocalText;
  onChange: (value: LocalText) => void;
  multiline?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  const [open, setOpen] = useState(false);
  const filled = OTHER_LANGS.filter((l) => value[l.id]?.trim()).length;
  const input = (lang: Lang, ph?: string) => {
    const props = {
      value: value[lang] ?? '',
      onChange: (e: { target: { value: string } }) => onChange({ ...value, [lang]: e.target.value }),
      placeholder: ph,
      maxLength,
      dir: lang === 'ar' ? ('rtl' as const) : undefined,
      className: field,
    };
    return multiline ? <textarea rows={4} {...props} /> : <input type="text" {...props} />;
  };
  return (
    <div>
      {label && <label className="block text-xs text-[#C8BFB2] mb-1.5">{label}</label>}
      {input('ru', placeholder)}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#DFB456]/90 hover:text-[#DFB456] cursor-pointer"
      >
        <Languages className="w-3.5 h-3.5" />
        {open ? 'Скрыть переводы' : `Переводы (${filled}/3)`}
      </button>
      {open && (
        <div className="mt-2 space-y-2 border-l-2 border-[#DFB456]/30 pl-3">
          {OTHER_LANGS.map((l) => (
            <div key={l.id}>
              <span className="block text-[11px] text-[#A59A8A] mb-1">{l.label}</span>
              {input(l.id, 'Пусто — покажется русский текст')}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function ServicesEditor({ services, onChange }: { services: ServiceItem[]; onChange: (s: ServiceItem[]) => void }) {
  const set = (index: number, patch: Partial<ServiceItem>) =>
    onChange(services.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const remove = (index: number) => {
    const name = services[index].names.ru || 'эту услугу';
    if (window.confirm(`Удалить «${name}»? Её можно просто скрыть, если она временно не нужна.`)) {
      onChange(services.filter((_, i) => i !== index));
    }
  };
  const add = () => onChange([...services, { id: newId('s'), price: 0, names: { ru: '' } }]);
  const visible = services.filter((s) => !s.hidden).length;

  return (
    <Card
      title="Услуги и цены"
      hint="Название и цена меняются сразу везде: в прайсе, в записи, в чат-боте и в уведомлениях. Скрытая услуга пропадает с сайта, но старые записи на неё остаются."
      actions={
        <button type="button" onClick={add} className={`${smallBtn} text-sm px-3`}>
          <Plus className="w-4 h-4" /> Добавить услугу
        </button>
      }
    >
      <div className="space-y-3">
        {services.map((s, i) => {
          const invalid = !s.names.ru?.trim();
          return (
            <div
              key={s.id}
              className={`rounded-xl border p-3 sm:p-4 ${s.hidden ? 'border-white/5 bg-white/[0.02] opacity-60' : 'border-white/10 bg-[#0F0C09]'}`}
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 min-w-0">
                  <LocalTextInput
                    value={s.names}
                    onChange={(names) => set(i, { names })}
                    placeholder="Название услуги"
                    maxLength={80}
                  />
                  {invalid && <p className="text-xs text-red-300 mt-1">Напишите название, иначе услуга не сохранится.</p>}
                </div>
                <div className="flex items-start gap-2">
                  <div className="relative w-28">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#DFB456] text-sm">$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={10000}
                      step="1"
                      value={Number.isFinite(s.price) ? s.price : 0}
                      onChange={(e) => set(i, { price: Math.max(0, Number(e.target.value) || 0) })}
                      aria-label="Цена"
                      className={`${field} pl-7 font-mono`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => set(i, { hidden: !s.hidden })}
                    disabled={!s.hidden && visible <= 1}
                    title={s.hidden ? 'Показать на сайте' : 'Скрыть с сайта'}
                    className={smallBtn}
                  >
                    {s.hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button type="button" onClick={() => onChange(move(services, i, -1))} disabled={i === 0} title="Выше" className={smallBtn}>
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(move(services, i, 1))}
                    disabled={i === services.length - 1}
                    title="Ниже"
                    className={smallBtn}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    disabled={services.length <= 1}
                    title="Удалить"
                    className={`${smallBtn} hover:border-red-400/60 hover:text-red-300`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {s.hidden && <p className="text-xs text-[#A59A8A] mt-2">Скрыта — клиенты её не видят.</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------

function HoursEditor({
  hours,
  closedDates,
  onChange,
  onDatesChange,
}: {
  hours: DayHours[];
  closedDates: string[];
  onChange: (h: DayHours[]) => void;
  onDatesChange: (d: string[]) => void;
}) {
  const [newDate, setNewDate] = useState('');
  const today = todayChicago();
  const set = (day: number, patch: Partial<DayHours>) => onChange(hours.map((h, i) => (i === day ? { ...h, ...patch } : h)));
  const copyToAll = (day: number) => onChange(hours.map((h, i) => (i === 0 || i === day ? h : { ...hours[day] })));
  const addDate = () => {
    if (!newDate) return;
    onDatesChange([...new Set([...closedDates, newDate])].sort());
    setNewDate('');
  };
  const upcoming = closedDates.filter((d) => d >= today);
  const past = closedDates.filter((d) => d < today);

  return (
    <>
      <Card
        title="Часы работы"
        hint="Запись на сайте открывается каждые 30 минут; последнее время — за полчаса до закрытия. Уже сделанные записи не пропадут."
      >
        <div className="divide-y divide-white/10">
          {DAY_ORDER.map((d) => {
            const h = hours[d];
            return (
              <div key={d} className="py-3 flex flex-wrap items-center gap-3">
                <label className="w-40 flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!h.closed}
                    onChange={(e) => set(d, { closed: !e.target.checked })}
                    className="w-4 h-4 accent-[#DFB456]"
                  />
                  <span className={`text-sm ${h.closed ? 'text-[#A59A8A]' : 'text-[#F6F1E7] font-medium'}`}>{DAY_NAMES[d]}</span>
                </label>
                {h.closed ? (
                  <span className="text-sm text-[#A59A8A]">Выходной</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <select value={h.open} onChange={(e) => set(d, { open: e.target.value })} aria-label="Открытие" className={`${field} w-28 font-mono`}>
                      {TIME_OPTIONS.filter((t) => t < h.close).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                    <span className="text-[#A59A8A]">—</span>
                    <select value={h.close} onChange={(e) => set(d, { close: e.target.value })} aria-label="Закрытие" className={`${field} w-28 font-mono`}>
                      {TIME_OPTIONS.filter((t) => t > h.open).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                )}
                {d === 1 && !h.closed && (
                  <button type="button" onClick={() => copyToAll(1)} className={`${smallBtn} ml-auto`}>
                    Как в понедельник — на Вт–Сб
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Нерабочие дни" hint="Праздник, отпуск или выходной в будний день: в эти даты запись на сайте закрыта.">
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="date"
            min={today}
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className={`${field.replace("w-full ", "")} w-48`}
            aria-label="Дата"
          />
          <button
            type="button"
            onClick={addDate}
            disabled={!newDate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DFB456] text-[#0B0907] text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Закрыть день
          </button>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-[#A59A8A]">Нерабочих дней не отмечено.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {upcoming.map((d) => (
              <span key={d} className="inline-flex items-center gap-2 rounded-full border border-[#DFB456]/40 bg-[#DFB456]/10 pl-3 pr-1.5 py-1 text-sm">
                {formatDate(d)}
                <button
                  type="button"
                  onClick={() => onDatesChange(closedDates.filter((x) => x !== d))}
                  aria-label={`Открыть ${d}`}
                  className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
        {past.length > 0 && (
          <button type="button" onClick={() => onDatesChange(upcoming)} className="mt-3 text-xs text-[#A59A8A] underline cursor-pointer">
            Убрать прошедшие даты ({past.length})
          </button>
        )}
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------

function AnnouncementEditor({
  value,
  onChange,
}: {
  value: SiteContent['announcement'];
  onChange: (v: SiteContent['announcement']) => void;
}) {
  const text = value.text.ru?.trim() || '';
  return (
    <Card
      title="Объявление вверху сайта"
      hint="Золотая полоска над первым экраном. Например: «31 декабря работаем до 15:00» или «Скидка 10% на детские стрижки». Когда выключено, там стоит обычный текст про онлайн-запись."
    >
      <label className="flex items-center gap-3 mb-4 cursor-pointer">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => onChange({ ...value, enabled: e.target.checked })}
          className="w-5 h-5 accent-[#DFB456]"
        />
        <span className="text-sm font-medium">Показывать объявление</span>
      </label>
      <LocalTextInput
        label="Текст"
        value={value.text}
        onChange={(t) => onChange({ ...value, text: t })}
        placeholder="31 декабря работаем до 15:00"
        maxLength={200}
      />
      {value.enabled && !text && <p className="text-xs text-red-300 mt-2">Напишите текст, иначе объявление не покажется.</p>}
      <div className="mt-5">
        <p className="text-xs text-[#A59A8A] mb-1.5">Так это выглядит:</p>
        <div className="rounded-lg bg-[#DFB456] text-[#0B0907] py-2 px-4 text-center text-sm font-semibold">
          {value.enabled && text ? text : TRANSLATIONS.ru.promoBanner}
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------

function MasterEditor({ value, onChange }: { value: SiteContent['master']; onChange: (v: SiteContent['master']) => void }) {
  const t = TRANSLATIONS.ru.master;
  return (
    <Card title="Раздел «Мастер»" hint="Пустое поле — остаётся текст, который сейчас на сайте (он показан серым).">
      <div className="space-y-4">
        <LocalTextInput label="Имя" value={value.name} onChange={(name) => onChange({ ...value, name })} placeholder={t.name} maxLength={60} />
        <LocalTextInput
          label="Подпись под именем"
          value={value.role}
          onChange={(role) => onChange({ ...value, role })}
          placeholder={t.role}
          maxLength={100}
        />
        <LocalTextInput
          label="О мастере"
          value={value.bio}
          onChange={(bio) => onChange({ ...value, bio })}
          placeholder={t.bio}
          maxLength={700}
          multiline
        />
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------

function GalleryEditor({ api, gallery, onChange }: { api: Api; gallery: GalleryEntry[]; onChange: (g: GalleryEntry[]) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const latest = useRef(gallery);
  latest.current = gallery;

  const set = (index: number, patch: Partial<GalleryEntry>) => onChange(gallery.map((g, i) => (i === index ? { ...g, ...patch } : g)));
  const remove = (index: number) => {
    if (window.confirm('Убрать это фото с сайта?')) onChange(gallery.filter((_, i) => i !== index));
  };

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    setUploadError(null);
    setUploading({ done: 0, total: list.length });
    const added: GalleryEntry[] = [];
    let failed = 0;
    for (const file of list) {
      try {
        const data = await resizePhoto(file);
        const { src } = await api('/api/admin/media', { method: 'POST', body: JSON.stringify({ data }) });
        added.push({ id: newId('g'), src, title: {}, caption: {}, category: {} });
      } catch {
        failed += 1;
      }
      setUploading((u) => (u ? { ...u, done: u.done + 1 } : u));
    }
    setUploading(null);
    if (fileRef.current) fileRef.current.value = '';
    if (added.length > 0) onChange([...added, ...latest.current]);
    if (failed > 0) setUploadError(`Не удалось загрузить ${failed} фото. Попробуйте другое фото (JPG или PNG).`);
  };

  const hint = useMemo(
    () =>
      'Новые фото встают первыми. Подпись можно не писать. Порядок меняется стрелками. После загрузки нажмите «Сохранить» внизу.',
    [],
  );

  return (
    <Card
      title={`Фото работ (${gallery.length})`}
      hint={hint}
      actions={
        <>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DFB456] text-[#0B0907] text-sm font-semibold hover:bg-[#E7C06A] disabled:opacity-60 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            {uploading ? `Загружаю ${uploading.done + 1} из ${uploading.total}…` : 'Добавить фото'}
          </button>
        </>
      }
    >
      {uploadError && <p className="text-sm text-red-300 mb-4">{uploadError}</p>}
      {gallery.length === 0 ? (
        <p className="text-sm text-[#A59A8A]">Фото нет — раздел «Работы мастера» на сайте будет пустым.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gallery.map((g, i) => (
            <div key={g.id} className="rounded-xl border border-white/10 bg-[#0F0C09] overflow-hidden">
              <div className="relative aspect-[4/5] bg-black">
                <img src={g.src} alt={g.title.ru || `Фото ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-mono">{i + 1}</span>
              </div>
              <div className="p-3 space-y-2">
                <LocalTextInput value={g.title} onChange={(title) => set(i, { title })} placeholder="Название (например, Скин фейд)" maxLength={60} />
                <LocalTextInput value={g.category} onChange={(category) => set(i, { category })} placeholder="Услуга и цена (необязательно)" maxLength={60} />
                <LocalTextInput value={g.caption} onChange={(caption) => set(i, { caption })} placeholder="Описание (необязательно)" maxLength={120} />
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => onChange(move(gallery, i, -1))} disabled={i === 0} title="Раньше" className={smallBtn}>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(move(gallery, i, 1))}
                    disabled={i === gallery.length - 1}
                    title="Позже"
                    className={smallBtn}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className={`${smallBtn} ml-auto hover:border-red-400/60 hover:text-red-300`}
                  >
                    <Trash2 className="w-4 h-4" /> Убрать
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
