import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  label?: string;
  className?: string;
}

export function ResilientImage({ src, alt, label, className = '' }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#101827] to-[#0B1120] ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="h-16 w-16 text-sky-500/40"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="32,6 56,20 56,44 32,58 8,44 8,20"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="1.5" />
          <line x1="32" y1="6" x2="32" y2="24" stroke="currentColor" strokeWidth="1.5" />
          <line x1="56" y1="44" x2="39" y2="36" stroke="currentColor" strokeWidth="1.5" />
          <line x1="8" y1="44" x2="25" y2="36" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        {label ? (
          <span className="absolute bottom-3 left-3 font-mono text-xs text-slate-400">
            {label}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
