import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { LangCode } from '../lib/bookingStore';
import type { TranslationBundle } from '../i18n/translations';
import { LogoEmblem } from './LogoEmblem';

interface HeaderNavProps {
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  t: TranslationBundle;
  onBookClick: () => void;
}

const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'ky', label: 'KY' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  lang,
  onChangeLang,
  t,
  onBookClick,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#about', label: t.nav.about },
    { href: '#services', label: t.nav.services },
    { href: '#master', label: t.nav.master },
    { href: '#contact', label: t.nav.contact },
  ];

  const handleMobileNav = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070707]/90 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
        >
          <LogoEmblem className="w-8 h-8 shrink-0" />
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-[0.12em] text-gold-gradient whitespace-nowrap">
            J.BAATYR
          </span>
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#E8C56E]/85 hover:text-[#FCE7A2] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D4AF37]/70"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div
            className="flex items-center p-0.5 rounded-md bg-[#121212] border border-[#D4AF37]/25 shrink-0"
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
                  className={`px-2 py-1 text-xs font-mono font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[28px] ${
                    active
                      ? 'bg-[#D4AF37] text-[#070707]'
                      : 'text-[#E8C56E]/75 hover:text-[#FCE7A2]'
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
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold rounded-md btn-gold-primary whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {t.nav.bookCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#D4AF37]/30 text-[#F3D37A] hover:bg-[#D4AF37]/10 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D4AF37]/20 bg-[#0A0A0A] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => handleMobileNav(item.href)}
              className="w-full text-left px-3 py-2.5 text-base font-medium text-[#E8C56E] hover:bg-[#D4AF37]/10 rounded-md transition-colors cursor-pointer"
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
            className="w-full mt-2 px-4 py-3 text-sm font-semibold rounded-md btn-gold-primary cursor-pointer"
          >
            {t.nav.bookCta}
          </button>
        </div>
      )}
    </header>
  );
};
