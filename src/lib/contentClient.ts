import { useEffect, useState } from 'react';
import type { TranslationBundle } from '../i18n/translations';
import {
  DEFAULT_CONTENT,
  hoursFor,
  hoursLine,
  normalizeContent,
  pickText,
  type Lang,
  type SiteContent,
} from './siteContent';

/** Built-in gallery photos (used until the admin edits the gallery). */
export const BUILTIN_GALLERY: Record<string, string> = Object.fromEntries(
  Array.from({ length: 9 }, (_, i) => [`work-${i + 1}`, `/gallery/work-${i + 1}.webp`]),
);

const CACHE_KEY = 'site-content-v1';
let current: SiteContent | null = null;
let request: Promise<SiteContent> | null = null;
const listeners = new Set<(c: SiteContent) => void>();

function readCache(): SiteContent | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? normalizeContent(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function fetchSiteContent(): Promise<SiteContent> {
  if (!request) {
    request = fetch('/api/content', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((raw) => {
        const content = normalizeContent(raw);
        publishSiteContent(content);
        return content;
      })
      .catch(() => current ?? DEFAULT_CONTENT)
      .finally(() => {
        request = null;
      });
  }
  return request;
}

/** Shares new content with every component using it (also after an admin save). */
export function publishSiteContent(content: SiteContent): void {
  current = content;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(content));
  } catch {
    // private mode
  }
  listeners.forEach((fn) => fn(content));
}

/** The site content: the last copy seen right away, then the live one. */
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(() => current ?? readCache() ?? DEFAULT_CONTENT);
  useEffect(() => {
    listeners.add(setContent);
    if (current) setContent(current);
    void fetchSiteContent();
    return () => {
      listeners.delete(setContent);
    };
  }, []);
  return content;
}

/** The translation bundle with the admin's edits applied. */
export function applyContent(t: TranslationBundle, content: SiteContent, lang: Lang): TranslationBundle {
  const line = hoursLine(content, lang);
  const masterName = pickText(content.master.name, lang);
  const masterRole = pickText(content.master.role, lang);
  const masterBio = pickText(content.master.bio, lang);
  const gallery = content.gallery
    ? content.gallery.map((g) => ({
        id: g.id,
        src: g.src,
        title: pickText(g.title, lang),
        caption: pickText(g.caption, lang),
        category: pickText(g.category, lang),
      }))
    : t.gallery.items.map((item) => ({ ...item, src: BUILTIN_GALLERY[item.id] }));
  return {
    ...t,
    hero: { ...t.hero, hoursShort: line },
    heroCard: { ...t.heroCard, hoursFooter: line },
    master: {
      ...t.master,
      name: masterName || t.master.name,
      role: masterRole || t.master.role,
      bio: masterBio || t.master.bio,
    },
    gallery: { ...t.gallery, items: gallery },
  };
}

/** Today's announcement from the admin, if any. */
export function announcementText(content: SiteContent, lang: Lang): string {
  return content.announcement.enabled ? pickText(content.announcement.text, lang) : '';
}

const OPEN_LABELS: Record<Lang, { open: (c: string) => string; closed: (o: string) => string; dayOff: string }> = {
  ru: { open: (c) => `Открыто · до ${c}`, closed: (o) => `Сейчас закрыто · откроемся в ${o}`, dayOff: 'Сегодня выходной' },
  ky: { open: (c) => `Ачык · ${c} чейин`, closed: (o) => `Азыр жабык · ${o} ачылат`, dayOff: 'Бүгүн дем алыш' },
  en: { open: (c) => `Open now · until ${c}`, closed: (o) => `Closed now · opens at ${o}`, dayOff: 'Closed today' },
  ar: { open: (c) => `مفتوح الآن · حتى ${c}`, closed: (o) => `مغلق الآن · نفتح الساعة ${o}`, dayOff: 'مغلق اليوم' },
};

/** Open / closed right now in Schaumburg, from the hours set in the admin panel. */
export function getOpenStatus(content: SiteContent, lang: Lang): { open: boolean; label: string } {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const minutes =
    (Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24) * 60 +
    Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const day = hoursFor(content, date);
  const labels = OPEN_LABELS[lang];
  if (day.closed) return { open: false, label: labels.dayOff };
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const open = minutes >= toMin(day.open) && minutes < toMin(day.close);
  if (open) return { open, label: labels.open(day.close) };
  if (minutes < toMin(day.open)) return { open, label: labels.closed(day.open) };
  // After closing: the next day's opening time.
  for (let i = 1; i <= 7; i += 1) {
    const d = new Date(`${date}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    const next = hoursFor(content, d.toISOString().slice(0, 10));
    if (!next.closed) return { open: false, label: labels.closed(next.open) };
  }
  return { open: false, label: labels.dayOff };
}
