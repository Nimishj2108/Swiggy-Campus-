import React from 'react';
import { BuddyMood } from '../types';

interface SwiggyBuddyProps {
  mood?: BuddyMood;
  size?: number;
  speaking?: boolean;
  lookX?: number; // -1..1
  lookY?: number; // -1..1
  className?: string;
  showShadow?: boolean;
}

export const SwiggyBuddy: React.FC<SwiggyBuddyProps> = ({
  mood = 'idle',
  size = 84,
  speaking = false,
  lookX = 0,
  lookY = 0,
  className = '',
  showShadow = true,
}) => {
  // Clamp eye offset for smooth gaze tracking
  const eyeX = Math.max(-2.5, Math.min(2.5, lookX * 2.5));
  const eyeY = Math.max(-2, Math.min(2, lookY * 2));

  // Lid angle per mood
  const lidOpenDeg =
    mood === 'jumping_out' || mood === 'celebrating' || mood === 'excited'
      ? -28
      : mood === 'looking_tiffin' || mood === 'thinking'
      ? -12
      : mood === 'disappointed'
      ? -5
      : mood === 'sleeping'
      ? 0
      : mood === 'waving' || mood === 'waking'
      ? -16
      : -6;

  // Body animation wrapper class
  const bodyAnim =
    mood === 'jumping_out' || mood === 'celebrating'
      ? 'animate-buddy-hop'
      : mood === 'idle' || mood === 'eating_thali' || mood === 'thinking' || mood === 'protecting_tickets'
      ? 'animate-buddy-breathe'
      : '';

  // Mood-specific eyebrow & mouth shapes
  const renderEyes = () => {
    if (mood === 'sleeping' || mood === 'rubbing_eyes') {
      return (
        <g stroke="#161616" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M 33 48 Q 37 52 41 48" />
          <path d="M 55 48 Q 59 52 63 48" />
        </g>
      );
    }
    if (mood === 'celebrating' || mood === 'excited' || mood === 'eating_thali') {
      return (
        <g stroke="#161616" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M 32 49 Q 37 42 42 49" />
          <path d="M 54 49 Q 59 42 64 49" />
        </g>
      );
    }
    if (mood === 'disappointed') {
      return (
        <g>
          {/* Expressive raised / skeptical brows */}
          <path d="M 31 40 Q 36 37 41 41" stroke="#161616" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M 55 38 Q 60 33 65 38" stroke="#161616" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <ellipse cx={37 + eyeX} cy={48 + eyeY} rx="3.3" ry="3.8" fill="#161616" />
          <ellipse cx={59 + eyeX} cy={48 + eyeY} rx="3.3" ry="3.8" fill="#161616" />
          <circle cx={38.2 + eyeX} cy={46.5 + eyeY} r="1.1" fill="#FFFFFF" />
          <circle cx={60.2 + eyeX} cy={46.5 + eyeY} r="1.1" fill="#FFFFFF" />
        </g>
      );
    }
    return (
      <g>
        {mood === 'thinking' || mood === 'checking_time' || mood === 'looking_tiffin' ? (
          <>
            <path d="M 32 41 Q 37 39 42 40" stroke="#161616" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 54 38 Q 59 35 64 38" stroke="#161616" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        ) : null}
        <ellipse cx={37 + eyeX} cy={48 + eyeY} rx="3.8" ry="4.4" fill="#161616" />
        <ellipse cx={59 + eyeX} cy={48 + eyeY} rx="3.8" ry="4.4" fill="#161616" />
        <circle cx={38.4 + eyeX} cy={46.4 + eyeY} r="1.4" fill="#FFFFFF" />
        <circle cx={60.4 + eyeX} cy={46.4 + eyeY} r="1.4" fill="#FFFFFF" />
      </g>
    );
  };

  const renderMouth = () => {
    if (speaking) {
      return (
        <ellipse cx="48" cy="59" rx="5" ry="3.8" fill="#161616">
          <animate attributeName="ry" values="1.5;4.5;2;4;1.5" dur="0.45s" repeatCount="indefinite" />
        </ellipse>
      );
    }
    if (mood === 'disappointed') {
      return <path d="M 42 60 Q 48 56 54 60" stroke="#161616" strokeWidth="2.4" strokeLinecap="round" fill="none" />;
    }
    if (mood === 'thinking' || mood === 'looking_tiffin' || mood === 'checking_time') {
      return <ellipse cx="49" cy="59" rx="3" ry="2.2" fill="#161616" />;
    }
    if (mood === 'sleeping') {
      return <ellipse cx="48" cy="59" rx="2.6" ry="2.6" fill="#161616" opacity="0.7" />;
    }
    if (mood === 'celebrating' || mood === 'excited' || mood === 'jumping_out') {
      return (
        <path
          d="M 41 56 Q 48 66 55 56 Z"
          fill="#161616"
          stroke="#161616"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      );
    }
    return <path d="M 41.5 56.5 Q 48 62.5 54.5 56.5" stroke="#161616" strokeWidth="2.4" strokeLinecap="round" fill="none" />;
  };

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={`Swiggy Buddy (${mood.replace('_', ' ')})`}
    >
      <svg
        viewBox="0 0 96 96"
        className={`w-full h-full overflow-visible ${bodyAnim}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ambient shadow */}
        {showShadow && (
          <ellipse cx="48" cy="88" rx="25" ry="4.5" fill="#161616" opacity="0.11" />
        )}

        {/* Miniature scooter wheels when riding */}
        {mood === 'riding_scooter' && (
          <g>
            <circle cx="30" cy="82" r="7" fill="#2A2C34" stroke="#FC8019" strokeWidth="2" />
            <circle cx="68" cy="82" r="7" fill="#2A2C34" stroke="#FC8019" strokeWidth="2" />
            <path d="M 28 79 L 69 79 L 74 58 L 66 56" stroke="#FF5200" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="26" y="75" width="38" height="4" rx="2" fill="#FC8019" />
          </g>
        )}

        {/* Tiny feet */}
        {mood !== 'riding_scooter' && (
          <g>
            <ellipse cx="38" cy="82" rx="6.5" ry="4.5" fill="#D94B05" />
            <ellipse cx="58" cy="82" rx="6.5" ry="4.5" fill="#D94B05" />
          </g>
        )}

        {/* Left Arm */}
        <g transform={mood === 'rubbing_eyes' ? 'translate(8, -10) rotate(-32 22 56)' : mood === 'waking' ? 'rotate(-40 22 56)' : ''}>
          <path d="M 21 53 C 12 52 10 62 17 65" stroke="#FF5200" strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="15" cy="63" r="3" fill="#FFF2E7" />
        </g>

        {/* Right Arm (waves when waving/excited/celebrating) */}
        <g
          className={mood === 'waving' || mood === 'celebrating' ? 'animate-buddy-wave' : ''}
          style={{ transformOrigin: '75px 53px' }}
        >
          <path
            d={mood === 'waving' || mood === 'celebrating' ? 'M 75 53 C 83 47 85 37 78 33' : 'M 75 53 C 84 52 86 62 79 65'}
            stroke="#FF5200"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle
            cx={mood === 'waving' || mood === 'celebrating' ? 79 : 81}
            cy={mood === 'waving' || mood === 'celebrating' ? 33 : 63}
            r="3"
            fill="#FFF2E7"
          />
        </g>

        {/* Orange Lunchbox Body */}
        <defs>
          <linearGradient id="buddyBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF9638" />
            <stop offset="55%" stopColor="#FC8019" />
            <stop offset="100%" stopColor="#FF5200" />
          </linearGradient>
          <linearGradient id="buddyLidGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFAA52" />
            <stop offset="100%" stopColor="#FC8019" />
          </linearGradient>
        </defs>

        <rect x="20" y="30" width="56" height="50" rx="19" fill="url(#buddyBodyGrad)" />
        {/* Soft highlight */}
        <ellipse cx="36" cy="39" rx="12" ry="4" fill="#FFFFFF" opacity="0.28" />
        {/* Cream face plate (mini tiffin emblem feel) */}
        <rect x="26" y="36" width="44" height="33" rx="13" fill="#FFF7F0" />

        {/* Blush cheeks */}
        <ellipse cx="32" cy="56" rx="4" ry="2.2" fill="#FF8C66" opacity="0.55" />
        <ellipse cx="64" cy="56" rx="4" ry="2.2" fill="#FF8C66" opacity="0.55" />

        {/* Eyes & Mouth */}
        {renderEyes()}
        {renderMouth()}

        {/* Movable Tiffin Handle + Lid */}
        <g
          style={{
            transform: `rotate(${lidOpenDeg}deg)`,
            transformOrigin: '22px 32px',
            transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path d="M 38 20 C 38 12 58 12 58 20" stroke="#FFF2E7" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M 38 20 C 38 12 58 12 58 20" stroke="#FF5200" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <rect x="19" y="21" width="58" height="12" rx="6" fill="url(#buddyLidGrad)" />
          <rect x="25" y="23.5" width="46" height="2.6" rx="1.3" fill="#FFFFFF" opacity="0.45" />
          {/* Steel lunchbox clasps */}
          <rect x="17" y="27" width="4.5" height="9" rx="2" fill="#E9E9EB" stroke="#93959F" strokeWidth="0.8" />
          <rect x="74.5" y="27" width="4.5" height="9" rx="2" fill="#E9E9EB" stroke="#93959F" strokeWidth="0.8" />
        </g>

        {/* Contextual props */}
        {mood === 'checking_time' && (
          <g transform="translate(68, 52)">
            <circle cx="8" cy="8" r="8" fill="#FFFFFF" stroke="#161616" strokeWidth="1.8" />
            <path d="M 8 8 L 8 4 M 8 8 L 11.5 9.5" stroke="#FF5200" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {mood === 'sleeping' && (
          <g fill="#686B78" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800">
            <text x="68" y="24" fontSize="10" className="animate-steam">z</text>
            <text x="76" y="14" fontSize="13" className="animate-steam" style={{ animationDelay: '0.6s' }}>Z</text>
          </g>
        )}

        {mood === 'counting_savings' && (
          <g transform="translate(64, 6)">
            <circle cx="8" cy="8" r="7" fill="#FBBF24" stroke="#B45309" strokeWidth="1.4" className="animate-coin-drop" />
            <text x="8" y="11" fontSize="8" fontWeight="800" fill="#78350F" textAnchor="middle" className="animate-coin-drop">₹</text>
          </g>
        )}

        {mood === 'protecting_tickets' && (
          <g transform="translate(59, 55) rotate(-8)">
            <rect x="0" y="0" width="22" height="13" rx="3" fill="#FFF2E7" stroke="#FF5200" strokeWidth="1.4" />
            <text x="11" y="9" fontSize="5.5" fontWeight="800" fill="#FF5200" textAnchor="middle">5/5</text>
          </g>
        )}

        {mood === 'eating_thali' && (
          <g transform="translate(26, 70)">
            <ellipse cx="22" cy="5" rx="22" ry="5.5" fill="#E9E9EB" stroke="#93959F" strokeWidth="1" />
            <circle cx="14" cy="4" r="3.5" fill="#FC8019" />
            <circle cx="24" cy="4" r="3.2" fill="#1BA672" />
            <circle cx="32" cy="4" r="3" fill="#F59E0B" />
          </g>
        )}

        {mood === 'excited' || mood === 'celebrating' ? (
          <g fill="#FC8019">
            <circle cx="12" cy="20" r="2.5" opacity="0.85" />
            <circle cx="84" cy="18" r="3" fill="#1BA672" opacity="0.85" />
            <circle cx="82" cy="36" r="2" fill="#3868D9" opacity="0.7" />
          </g>
        ) : null}

        {mood === 'thinking' && (
          <g fill="#93959F">
            <circle cx="72" cy="22" r="2" />
            <circle cx="78" cy="16" r="3" />
            <circle cx="86" cy="10" r="4" fill="#FFF2E7" stroke="#FC8019" strokeWidth="1.2" />
          </g>
        )}

        {/* Small belly smile badge */}
        <path d="M 43 74 Q 48 76.5 53 74" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </svg>
    </div>
  );
};
