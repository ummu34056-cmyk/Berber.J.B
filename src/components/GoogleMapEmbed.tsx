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
  const mapLang = lang === 'ru' ? 'ru' : lang === 'ar' ? 'ar' : 'en';

  const embedSrc = apiKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({
        key: apiKey,
        q: '416 W Higgins Rd, Schaumburg, IL 60195',
        zoom: '15',
        language: mapLang,
        region: 'US',
      }).toString()}`
    : `https://maps.google.com/maps?${new URLSearchParams({
        q: '416 W Higgins Rd, Schaumburg, IL 60195',
        z: '15',
        hl: mapLang,
        output: 'embed',
      }).toString()}`;

  return (
    <div
      id="studio-map"
      className="h-full rounded-2xl border border-[#D4AF37]/30 bg-[#0D0D0D] overflow-hidden flex flex-col"
    >
      <div className="px-4 py-3 border-b border-[#D4AF37]/20 flex items-center justify-between gap-3 bg-[#111111]">
        <div className="flex items-center gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-[#B69347] truncate">
              {titleLabel}
            </div>
            <div className="text-xs sm:text-sm font-medium text-[#FCE7A2] truncate">
              <bdi>{STUDIO_INFO.address}</bdi>
            </div>
          </div>
        </div>

        <a
          href={STUDIO_INFO.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold btn-gold-outline whitespace-nowrap shrink-0 min-h-[34px]"
        >
          <span>{openMapsLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="w-full h-[240px] min-h-[240px] flex-1 bg-[#080808]">
        <iframe
          title="996 Barbershop Schaumburg map"
          src={embedSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          referrerPolicy="strict-origin-when-cross-origin"
          loading="eager"
          allow="fullscreen; geolocation"
          allowFullScreen
          className="w-full h-full block"
        />
      </div>
    </div>
  );
};
