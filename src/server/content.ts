import { randomBytes } from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import {
  deleteMedia,
  getMedia,
  loadSiteContent,
  saveSiteContent,
  setActiveContent,
  setMedia,
} from '../lib/bookingStore.ts';
import { mediaIdsOf, normalizeContent, type SiteContent } from '../lib/siteContent.ts';

/**
 * Site content edited in the admin panel. Each server instance keeps a copy
 * for a few seconds, so an edit shows up everywhere within CACHE_MS.
 */

const CACHE_MS = 10_000;
let cached: { content: SiteContent; at: number } | null = null;
let loading: Promise<SiteContent> | null = null;

export async function getSiteContent(): Promise<SiteContent> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.content;
  if (!loading) {
    loading = loadSiteContent()
      .then((content) => {
        cached = { content, at: Date.now() };
        setActiveContent(content);
        return content;
      })
      .catch((err) => {
        console.error('Could not load site content:', err);
        return cached?.content ?? loadFallback();
      })
      .finally(() => {
        loading = null;
      });
  }
  return loading;
}

function loadFallback(): SiteContent {
  return normalizeContent({});
}

/** Loads the current content before every API request. */
export async function contentMiddleware(_req: Request, _res: Response, next: NextFunction) {
  try {
    await getSiteContent();
  } catch {
    // keep the last copy
  }
  next();
}

export async function updateSiteContent(raw: unknown): Promise<SiteContent> {
  const before = await loadSiteContent();
  const content = { ...normalizeContent(raw), updatedAt: new Date().toISOString() };
  await saveSiteContent(content);
  cached = { content, at: Date.now() };
  setActiveContent(content);
  // Photos removed from the gallery are deleted from storage.
  const keep = new Set(mediaIdsOf(content));
  const removed = mediaIdsOf(before).filter((id) => !keep.has(id));
  if (removed.length > 0) await deleteMedia(removed).catch(() => undefined);
  return content;
}

const MAX_PHOTO_BYTES = 900 * 1024;
const MIME: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

/** Saves an uploaded photo (already resized in the browser). */
export async function savePhoto(body: unknown): Promise<{ ok: true; src: string } | { ok: false; error: string }> {
  const data = (body as { data?: unknown })?.data;
  if (typeof data !== 'string') return { ok: false, error: 'NO_DATA' };
  const match = data.match(/^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return { ok: false, error: 'BAD_FORMAT' };
  const [, mime, base64] = match;
  const bytes = Buffer.from(base64, 'base64');
  if (bytes.length > MAX_PHOTO_BYTES) return { ok: false, error: 'TOO_LARGE' };
  if (!looksLikeImage(bytes, mime)) return { ok: false, error: 'BAD_FORMAT' };
  const id = `p${Date.now().toString(36)}${randomBytes(4).toString('hex')}`;
  await setMedia(id, `${mime};${base64}`);
  return { ok: true, src: `/api/media/${id}` };
}

function looksLikeImage(bytes: Buffer, mime: string): boolean {
  if (mime === 'image/webp') return bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP';
  if (mime === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8;
  return bytes.subarray(1, 4).toString('latin1') === 'PNG';
}

export function registerContentRoutes(app: Express): void {
  app.get('/api/content', async (_req, res) => {
    const content = await getSiteContent();
    res.setHeader('Cache-Control', 'no-store');
    res.json(content);
  });

  app.get('/api/media/:id', async (req, res) => {
    const id = req.params.id;
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return res.status(404).end();
    const stored = await getMedia(id).catch(() => null);
    if (!stored) return res.status(404).end();
    const sep = stored.indexOf(';');
    const mime = stored.slice(0, sep);
    if (!MIME[mime]) return res.status(404).end();
    res.setHeader('Content-Type', mime);
    // Ids are never reused, so the photo can be cached forever.
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(Buffer.from(stored.slice(sep + 1), 'base64'));
  });
}
