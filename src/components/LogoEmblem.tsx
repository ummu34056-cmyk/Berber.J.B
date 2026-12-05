import React from 'react';

interface LogoEmblemProps {
  className?: string;
}

export const LogoEmblem: React.FC<LogoEmblemProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="jbaatyrGold" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCE7A2" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9D7522" />
        </linearGradient>
      </defs>
      {/* Architectural octagonal luxury crest */}
      <polygon
        points="24,3 39,9 45,24 39,39 24,45 9,39 3,24 9,9"
        stroke="url(#jbaatyrGold)"
        strokeWidth="1.5"
        fill="#0B0B0B"
      />
      <polygon
        points="24,7 36,12 41,24 36,36 24,41 12,36 7,24 12,12"
        stroke="url(#jbaatyrGold)"
        strokeOpacity="0.35"
        strokeWidth="0.9"
        fill="none"
      />
      {/* Precision crossed barber blades */}
      <path
        d="M16 15L32 33M32 15L16 33"
        stroke="url(#jbaatyrGold)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Monogram crown apex & central pivot */}
      <path
        d="M20 12.5L24 9.5L28 12.5"
        stroke="url(#jbaatyrGold)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="2.2" fill="url(#jbaatyrGold)" />
      <circle cx="15.5" cy="34.5" r="2" stroke="url(#jbaatyrGold)" strokeWidth="1.3" />
      <circle cx="32.5" cy="34.5" r="2" stroke="url(#jbaatyrGold)" strokeWidth="1.3" />
    </svg>
  );
};
