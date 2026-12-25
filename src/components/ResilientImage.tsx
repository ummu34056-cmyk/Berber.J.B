import React, { useState } from 'react';
import { Scissors } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = '996 BARBERSHOP',
  loading,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#141414] via-[#0B0B0B] to-[#1A1508] text-[#D4AF37] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Scissors className="w-8 h-8 mb-2 opacity-70" />
        <span className="font-display text-lg tracking-wider text-[#FCE7A2]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
