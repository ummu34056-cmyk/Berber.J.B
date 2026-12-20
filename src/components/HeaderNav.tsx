import React, { useState } from 'react';
import { Menu, Scissors, X } from 'lucide-react';
import type { LangCode } from '../lib/bookingStore';
import type { TranslationBundle } from '../i18n/translations';

interface HeaderNavProps {
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  t: TranslationBundle;
  onBookClick: () => void;
}

const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'ru', label: 'RU' },
  { code: 'ky', label: 'KG' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  lang,
  onChangeLang,
  t,
  onBookClick,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#services', label: t.nav.services },
    { href: '#master', label: t.nav.master },
    { href: '#gallery', label: t.gallery.kicker },
    { href: '#reviews', label: t.nav.reviews },
    { href: '#contact', label: t.nav.contact },
  ];

  const handleMobileNav = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B0907]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Framed Gold Brand Box */}
        <a
          href="#top"
          className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg border border-[#D4A94A]/85 bg-[#110E0B] hover:border-[#FBF0CC] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB456]"
        >
          <span className="w-8 h-8 rounded-full border border-[#D4A94A]/70 flex items-center justify-center text-[#DFB456] shrink-0">
            <Scissors className="w-4 h-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold tracking-[0.12em] text-[#F6F1E7] whitespace-nowrap">
              996
            </span>
            <span className="text-[9px] font-mono tracking-[0.3em] text-[#DFB456] mt-1 whitespace-nowrap">
              BARBERSHOP
            </span>
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#D8D0C5] hover:text-[#FBF0CC] transition-colors duration-150 whitespace-nowrap shrink-0 py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Capsule Language Switcher (RU / KG / EN) + Gold Pill CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div
            className="flex items-center p-1 rounded-full bg-[#171410] border border-white/12 shrink-0"
            role="group"
            aria-label="Language switcher"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLang(opt.code)}
                  className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[28px] ${
                    active
                      ? 'bg-[#DFB456] text-[#0B0907]'
                      : 'text-[#BDB3A4] hover:text-[#F6F1E7]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs sm:text-sm font-semibold rounded-full btn-gold-primary whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {t.nav.bookCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D4A94A]/40 text-[#F6F1E7] hover:bg-[#D4A94A]/15 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0E0C09] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => handleMobileNav(item.href)}
              className="w-full text-left px-3 py-2.5 text-base font-medium text-[#F6F1E7] hover:bg-[#D4A94A]/15 rounded-md transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookClick();
            }}
            className="w-full mt-2 px-5 py-3 text-sm font-semibold rounded-full btn-gold-primary cursor-pointer"
          >
            {t.nav.bookCta}
          </button>
        </div>
      )}
    </header>
  );
};
