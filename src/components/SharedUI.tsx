import React, { useState } from 'react';
import { Utensils, X } from 'lucide-react';
import { BuddyMood } from '../types';
import { SwiggyBuddy } from './SwiggyBuddy';

// Resilient food photography with styled fallback
export const SafeFoodImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#FFF2E7] to-[#F2F2F5] flex flex-col items-center justify-center p-3 text-center">
        <Utensils className="w-6 h-6 text-[#FC8019] mb-1" />
        <span className="text-[11px] font-semibold text-[#686B78] leading-tight">
          {fallbackLabel || alt}
        </span>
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
      loading="lazy"
    />
  );
};

// Authentic Indian FSSAI Veg / Non-Veg square indicator
export const VegIcon: React.FC<{ isVeg: boolean; size?: 'sm' | 'md' }> = ({ isVeg, size = 'sm' }) => {
  const box = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const color = isVeg ? '#1BA672' : '#B44424';
  return (
    <span
      className={`${box} inline-flex items-center justify-center rounded-[3px] border shrink-0 bg-white`}
      style={{ borderColor: color }}
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    >
      {isVeg ? (
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      ) : (
        <span
          className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-b-[6px] border-l-transparent border-r-transparent"
          style={{ borderBottomColor: color }}
        />
      )}
    </span>
  );
};

// Circular animated Mess Match Score progress ring
export const ScoreRing: React.FC<{
  score: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  onClick?: () => void;
  sublabel?: string;
}> = ({ score, size = 76, strokeWidth = 7, color, onClick, sublabel }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;
  const strokeColor = color || (clamped >= 60 ? '#1BA672' : clamped >= 40 ? '#FC8019' : '#FF5200');

  const inner = (
    <>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E9E9EB"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease' }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display font-extrabold tabular-nums text-[#161616]" style={{ fontSize: size * 0.25 }}>
          {clamped}%
        </span>
        {sublabel && (
          <span className="text-[9px] font-semibold text-[#686B78] mt-0.5">{sublabel}</span>
        )}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="relative inline-flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#FC8019] rounded-full cursor-pointer active:scale-95 transition-transform"
        style={{ width: size, height: size }}
        aria-label={`Mess Match score ${clamped} percent`}
      >
        {inner}
      </button>
    );
  }

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 rounded-full"
      style={{ width: size, height: size }}
      aria-label={`Progress ${clamped} percent`}
    >
      {inner}
    </div>
  );
};

// Native mobile bottom sheet modal inside phone viewport
export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/45 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="animate-sheet-up bg-white rounded-t-[24px] max-h-[85%] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-2 px-4 flex flex-col items-center border-b border-[#E9E9EB]">
          <span className="w-10 h-1 rounded-full bg-[#D1D3DB] mb-2.5" />
          <div className="w-full flex items-center justify-between">
            <h3 className="font-display text-[16px] font-bold text-[#161616] truncate pr-2">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center text-[#161616] active:scale-95"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto phone-scroll p-4">{children}</div>
      </div>
    </div>
  );
};

// Orange & green confetti burst overlay
export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const colors = ['#FC8019', '#FF5200', '#1BA672', '#3868D9', '#FBBF24', '#FFF2E7'];
  const pieces = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 3.7) % 100}%`,
    color: colors[i % colors.length],
    delay: `${(i % 7) * 0.05}s`,
    w: i % 2 === 0 ? 7 : 5,
    h: i % 3 === 0 ? 10 : 6,
  }));

  return (
    <div className="pointer-events-none fixed sm:absolute inset-0 overflow-hidden z-50" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="animate-confetti absolute top-0 rounded-[2px]"
          style={{
            left: p.left,
            width: p.w,
            height: p.h,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};

// Synchronized readable subtitle pill for Buddy Talks
export const AudioSubtitleBar: React.FC<{
  subtitle: { text: string; mood?: BuddyMood } | null;
  speaking: boolean;
  onDismiss: () => void;
}> = ({ subtitle, speaking, onDismiss }) => {
  if (!subtitle) return null;
  return (
    <div className="absolute top-[60px] left-3 right-3 z-40 pointer-events-auto animate-screen-in">
      <div className="bg-[#161616]/95 text-white rounded-2xl px-3 py-2 shadow-lg flex items-center gap-2.5 border border-white/10">
        <div className="shrink-0 -my-1">
          <SwiggyBuddy mood={subtitle.mood || 'excited'} size={34} speaking={speaking} showShadow={false} />
        </div>
        <p className="text-[12px] leading-snug font-medium flex-1">{subtitle.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="text-white/60 hover:text-white p-1 shrink-0"
          aria-label="Dismiss subtitle"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
