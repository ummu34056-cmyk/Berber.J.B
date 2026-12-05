import React from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import type { LangCode } from '../lib/bookingStore';
import { STUDIO_INFO } from '../i18n/translations';

interface GoogleMapEmbedProps {
  lang: LangCode;
  titleLabel: string;
  openMapsLabel: string;
}

export const GoogleMapEmbed: React.FC<GoogleMapEmbedProps> = ({
  lang,
  titleLabel,
  openMapsLabel,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || '';
  const mapLang = lang === 'ru' ? 'ru' : 'en';

  const embedSrc = apiKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({
        key: apiKey,
        q: '418 N State St, Chicago, IL 60654',
        zoom: '16',
        language: mapLang,
        region: 'US',
      }).toString()}`
    : `https://maps.google.com/maps?${new URLSearchParams({
        q: '418 N State St, Chicago, IL 60654',
        z: '16',
        hl: mapLang,
        output: 'embed',
      }).toString()}`;

  return (
    <div className="mt-8 rounded-xl border border-[#D4AF37]/30 bg-[#0D0D0D] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#D4AF37]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111111]">
        <div className="flex items-center gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-mono text-[#B69347]">{titleLabel}</div>
            <div className="text-sm font-medium text-[#FCE7A2] truncate">
              {STUDIO_INFO.address}
            </div>
          </div>
        </div>

        <a
          href={STUDIO_INFO.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-semibold btn-gold-outline whitespace-nowrap shrink-0 min-h-[38px]"
        >
          <span>{openMapsLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="w-full h-[360px] sm:h-[420px] min-h-[240px] bg-[#080808]">
        <iframe
          title="J.BAATYR Barbershop Chicago Map"
          src={embedSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
          allowFullScreen
          className="w-full h-full block"
        />
      </div>
    </div>
  );
};
