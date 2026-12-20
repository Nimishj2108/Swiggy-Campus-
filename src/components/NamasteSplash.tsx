import React, { useEffect, useState } from 'react';
import { Maximize2, ArrowRight } from 'lucide-react';

interface NamasteSplashProps {
  onFinish: () => void;
}

export const NamasteSplash: React.FC<NamasteSplashProps> = ({ onFinish }) => {
  const [phase, setPhase] = useState<'enter' | 'glow' | 'exit'>('enter');

  const handleEnterFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
    onFinish();
  };

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('glow'), 1050);
    const t2 = window.setTimeout(() => setPhase('exit'), 3900);
    const t3 = window.setTimeout(() => onFinish(), 4600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onFinish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleEnterFullscreen();
      } else if (e.key === 'Escape' || e.key === ' ') {
        onFinish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#FF5200] via-[#FC8019] to-[#FF9B3D] text-white transition-all duration-700 ease-out ${
        phase === 'exit' ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient radial glow rings */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className={`w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] rounded-full border border-white/20 transition-all duration-[1400ms] ease-out ${
            phase === 'enter' ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
          }`}
        />
        <div
          className={`w-[240px] h-[240px] sm:w-[360px] sm:h-[360px] rounded-full bg-white/15 blur-3xl absolute transition-all duration-[1500ms] ease-out ${
            phase === 'glow' ? 'scale-125 opacity-100' : 'scale-75 opacity-60'
          }`}
        />
      </div>

      {/* Centerpiece Devanagari नमस्ते animation (slower, graceful hold) */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div
          className={`transition-all duration-[1100ms] ease-out ${
            phase === 'enter' ? 'translate-y-7 opacity-0 scale-90' : 'translate-y-0 opacity-100 scale-100'
          }`}
        >
          <span
            className="block font-extrabold tracking-tight leading-none select-none drop-shadow-[0_14px_40px_rgba(0,0,0,0.22)] animate-namaste-shimmer"
            style={{
              fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
              fontSize: 'clamp(72px, 16vw, 148px)',
            }}
          >
            नमस्ते
          </span>
        </div>

        {/* Expanding decorative underline */}
        <div
          className={`h-[3.5px] rounded-full bg-white/90 mt-4 transition-all duration-[1100ms] ease-out ${
            phase === 'enter' ? 'w-0 opacity-0' : 'w-32 sm:w-48 opacity-100'
          }`}
        />

        <div
          className={`mt-5 transition-all duration-[1000ms] delay-200 ${
            phase === 'enter' ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <p className="font-display text-[20px] sm:text-[25px] font-extrabold tracking-tight text-white">
            Swiggy Campus+
          </p>
          <p className="text-[13px] sm:text-[15px] font-medium text-white/90 mt-1.5 tracking-wide">
            When the mess doesn&apos;t work, Campus+ does.
          </p>
        </div>

        {/* Fullscreen CTA */}
        <div
          className={`mt-8 flex flex-col items-center gap-2.5 transition-all duration-[900ms] delay-300 ${
            phase === 'enter' ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={handleEnterFullscreen}
            className="h-12 px-6 rounded-2xl bg-white text-[#FF5200] font-display font-extrabold text-[14px] shadow-[0_12px_28px_rgba(0,0,0,0.2)] flex items-center gap-2 hover:bg-[#FFF5EC] active:scale-95 transition-all"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Enter Full Screen to view better</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onFinish}
            className="text-[12px] font-semibold text-white/85 hover:text-white underline underline-offset-4 transition-colors"
          >
            Continue without full screen
          </button>
        </div>
      </div>

      <span className="absolute bottom-6 text-[11px] font-semibold text-white/75 tracking-wider uppercase">
        Press Enter for Full Screen
      </span>
    </div>
  );
};
