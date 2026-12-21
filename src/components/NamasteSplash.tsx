import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';

interface NamasteSplashProps {
  onFinish: () => void;
}

function speakPoliteNamaste(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance('नमस्ते');
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find((v) => v.lang.toLowerCase().includes('hi-in'));
    const indianEnglishVoice = voices.find((v) => v.lang.toLowerCase().includes('en-in'));
    const fallbackVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    const preferred = hindiVoice || indianEnglishVoice || fallbackVoice;
    if (!hindiVoice) {
      utter.text = 'Namaste';
    }
    if (preferred) utter.voice = preferred;
    utter.lang = preferred?.lang || 'hi-IN';
    utter.rate = 0.84;
    utter.pitch = 1.0;
    utter.volume = 1;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export const NamasteSplash: React.FC<NamasteSplashProps> = ({ onFinish }) => {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit'>('enter');
  const [spoke, setSpoke] = useState(false);
  const spokeRef = useRef(false);
  const finishedRef = useRef(false);

  const finishOnce = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish();
  };

  const triggerGreeting = () => {
    if (spokeRef.current) return;
    spokeRef.current = true;
    const ok = speakPoliteNamaste();
    setSpoke(ok);
  };

  useEffect(() => {
    // Speak polite "Namaste" immediately; fallback on first user interaction if browser blocks autoplay
    const tGreet = window.setTimeout(() => {
      if (!spokeRef.current) {
        const ok = speakPoliteNamaste();
        if (ok) {
          spokeRef.current = true;
          setSpoke(true);
        }
      }
    }, 220);

    const onInteract = () => triggerGreeting();
    window.addEventListener('pointerdown', onInteract, { once: true });

    const t1 = window.setTimeout(() => setPhase('hold'), 250);
    const t2 = window.setTimeout(() => setPhase('exit'), 2350);
    const t3 = window.setTimeout(() => finishOnce(), 2950);

    return () => {
      window.clearTimeout(tGreet);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('pointerdown', onInteract);
    };
  }, []);

  return (
    <div
      onClick={() => {
        triggerGreeting();
        finishOnce();
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#ff5200] via-[#ff6a1a] to-[#ff8533] text-white transition-all duration-600 ease-out cursor-pointer select-none ${
        phase === 'exit' ? 'opacity-0 scale-[1.04] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="Namaste preloader"
    >
      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className={`w-[300px] h-[300px] sm:w-[520px] sm:h-[520px] rounded-full border border-white/25 transition-all duration-[1400ms] ease-out ${
            phase === 'enter' ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
          }`}
        />
        <div
          className={`w-[220px] h-[220px] sm:w-[340px] sm:h-[340px] rounded-full bg-white/15 blur-3xl absolute transition-all duration-[1200ms] ease-out ${
            phase === 'hold' ? 'scale-125 opacity-100' : 'scale-75 opacity-60'
          }`}
        />
      </div>

      {/* Subtle polite audio replay button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          spokeRef.current = false;
          triggerGreeting();
        }}
        className="absolute top-6 right-6 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-[12px] font-semibold text-white transition-colors"
      >
        <Volume2 className="w-3.5 h-3.5" />
        <span>{spoke ? 'नमस्ते' : 'Tap for sound'}</span>
      </button>

      {/* Pure Hindi नमस्ते Preloader */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <span
          className={`block font-extrabold tracking-tight leading-none drop-shadow-[0_14px_40px_rgba(0,0,0,0.22)] transition-all duration-[900ms] ease-out ${
            phase === 'enter'
              ? 'translate-y-6 opacity-0 scale-90'
              : 'translate-y-0 opacity-100 scale-100 animate-namaste-shimmer'
          }`}
          style={{
            fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
            fontSize: 'clamp(80px, 19vw, 168px)',
          }}
        >
          नमस्ते
        </span>

        {/* Animated preloader bar */}
        <div className="w-36 sm:w-48 h-[4px] rounded-full bg-white/25 mt-7 overflow-hidden">
          <div
            className={`h-full rounded-full bg-white transition-all ease-linear ${
              phase === 'enter' ? 'w-0 duration-300' : 'w-full duration-[2100ms]'
            }`}
          />
        </div>
      </div>
    </div>
  );
};
