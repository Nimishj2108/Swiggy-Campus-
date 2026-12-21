import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  Pause,
  Play,
  ShieldCheck,
  Truck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ScreenId } from '../types';
import { audioEngine } from '../lib/audio';
import { FOOD_IMAGES } from '../data/campusData';
import { PromiseRewardType } from './PromiseMissedSheet';
import { LastCallBuddyPopup } from './LastCallBuddyPopup';

interface AaravStoryPlayerProps {
  onOpenStudentScreen: (screen: ScreenId) => void;
  onClaimReward?: (reward: PromiseRewardType) => void;
  onSimulateLate: () => void;
}

interface AaravScene {
  id: string;
  time: string;
  pillar: string;
  title: string;
  dialogue: string;
  speaker: string;
  narration: string;
  backdrop: string;
  durationMs: number;
  ctaLabel: string;
  targetScreen: ScreenId;
  sfx: 'notify_brunch' | 'coupon' | 'food_pop' | 'notify_drop' | 'notify_alert' | 'celebrate';
}

const AARAV_SCENES: AaravScene[] = [
  {
    id: 'push',
    time: '10:42 AM',
    pillar: 'Break · Push',
    title: 'Class ends. A 30-minute gap opens.',
    dialogue: '“Lab starts at 11:10. Mess breakfast closed an hour ago.”',
    speaker: 'Aarav · Hostel B',
    narration:
      'At 10:42 AM, Aarav walks out of his morning lecture with only thirty minutes before lab. Swiggy Campus+ detects the gap and fires a timed push pre-filled for Break Bites.',
    backdrop: '/src/assets/images/story_hostel_morning_1797885875830.jpg',
    durationMs: 7500,
    ctaLabel: 'Open Nudge Lab',
    targetScreen: 'nudge-lab',
    sfx: 'notify_brunch',
  },
  {
    id: 'break-bites',
    time: '10:43 AM',
    pillar: 'Break · Filter',
    title: 'Break Bites finds Promise Picks in 1 tap.',
    dialogue: '“30 min, ₹100 budget, pure veg — show me food that won’t make me late.”',
    speaker: 'Break Bites Screen',
    narration:
      'Aarav taps 30 minutes, 100 rupees, and pure veg. Dakshina Tiffin Co. shows a green Promise Pick badge with ninety-four percent on-time reliability.',
    backdrop: '/src/assets/images/south_indian_breakfast_1797799042693.jpg',
    durationMs: 7500,
    ctaLabel: 'See Break Bites',
    targetScreen: 'brunch-break',
    sfx: 'coupon',
  },
  {
    id: 'buddy-rag',
    time: '10:44 AM',
    pillar: 'Buddy · RAG',
    title: 'Buddy backs the ETA with live data.',
    dialogue: '“Idli-vada, ₹90. On time in 94% of orders for this slot. Late hua to hum pay karenge.”',
    speaker: 'Campus AI Buddy',
    narration:
      'Still unsure, Aarav asks Campus AI. Buddy pulls live menu stock, thirty-day timing records, and three riders stationed right outside DTU Gate 1.',
    backdrop: '/src/assets/images/story_mess_queue_1797885873537.jpg',
    durationMs: 8500,
    ctaLabel: 'Ask Campus AI',
    targetScreen: 'campus-ai',
    sfx: 'food_pop',
  },
  {
    id: 'squad',
    time: '10:45 AM',
    pillar: 'Squad · Split',
    title: 'Hostel mates join. Delivery drops to ₹20.',
    dialogue: '“Riya order kar rahi hai — join before cutoff and split ₹120 six ways.”',
    speaker: 'Ramanujan Block B',
    narration:
      'A squad prompt pops up with a six-minute cutoff. Six friends batch the order at Hostel B gate, cutting delivery to twenty rupees each.',
    backdrop: '/src/assets/images/story_friends_lunch_1797885876525.jpg',
    durationMs: 7500,
    ctaLabel: 'View Squad Drops',
    targetScreen: 'campus-drops',
    sfx: 'notify_drop',
  },
  {
    id: 'late',
    time: '11:08 AM',
    pillar: 'Promise · Missed',
    title: 'Sudden gate traffic adds 3 minutes.',
    dialogue: '“Promised 11:05 AM. Arrived 11:08 AM — Class-Ready Promise activates.”',
    speaker: 'Live Order Tracker',
    narration:
      'At 11:08, a brief gate jam delays arrival by three minutes past the promise. Instead of an apology email, Campus+ triggers the reward sheet instantly.',
    backdrop: '/src/assets/images/story_campus_gate_dusk_1797885876435.jpg',
    durationMs: 7500,
    ctaLabel: 'Simulate Late Flow',
    targetScreen: 'campus-ai',
    sfx: 'notify_alert',
  },
  {
    id: 'reward',
    time: '11:10 AM',
    pillar: 'Save · Trust Won',
    title: 'One reward restores trust in seconds.',
    dialogue: '“Picked 50 Campus Points — zero upfront cost for Swiggy unless late.”',
    speaker: 'Campus+ Wallet',
    narration:
      'Aarav picks his instant reward — fifty Campus Points, Skip-the-Fee Day, or a streak bonus. His wallet updates live and he walks into lab on time.',
    backdrop: '/src/assets/images/aloo_paratha_brunch_1797799042993.jpg',
    durationMs: 7500,
    ctaLabel: 'Open Wallet',
    targetScreen: 'profile',
    sfx: 'celebrate',
  },
  {
    id: 'last-call',
    time: '9:00 PM',
    pillar: 'Save · Last-Call Bento',
    title: 'Good food saved, not wasted.',
    dialogue: '“Buddy popped up! Udupi Corner Idli-Vada Bento at ₹59 (was ₹150 — 61% OFF). Cooked today, eat by 10:30 PM.”',
    speaker: 'Campus+ Buddy Spotlight',
    narration:
      'Later that night at 9 PM, Swiggy Buddy pops out with a Last-Call Bento box from Udupi Corner for just fifty-nine rupees — cooked today, saved from waste, and protecting the restaurant’s main menu price.',
    backdrop: '/src/assets/images/south_indian_breakfast_1797799042693.jpg',
    durationMs: 9000,
    ctaLabel: 'Explore Last-Call Bento',
    targetScreen: 'last-call',
    sfx: 'notify_drop',
  },
];

export const AaravStoryPlayer: React.FC<AaravStoryPlayerProps> = ({
  onOpenStudentScreen,
  onClaimReward,
  onSimulateLate,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [progressMs, setProgressMs] = useState(0);
  const [showSources, setShowSources] = useState(false);
  const [pickedReward, setPickedReward] = useState<PromiseRewardType | null>(null);

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const scene = AARAV_SCENES[sceneIdx];

  // Narration helper
  const speakLine = (text: string) => {
    if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  };

  const stopSpeech = () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore
    }
  };

  const goToScene = (idx: number, autoSpeak = true) => {
    const next = Math.max(0, Math.min(AARAV_SCENES.length - 1, idx));
    setSceneIdx(next);
    setProgressMs(0);
    setShowSources(false);
    audioEngine.unlock();
    if (voiceOn && autoSpeak) {
      audioEngine.play(AARAV_SCENES[next].sfx);
      speakLine(AARAV_SCENES[next].narration);
    }
  };

  // Auto-advance timer when playing
  useEffect(() => {
    if (!isPlaying) return;
    const tick = 100;
    const id = window.setInterval(() => {
      if (!isPlayingRef.current) return;
      setProgressMs((prev) => {
        const next = prev + tick;
        if (next >= scene.durationMs) {
          if (sceneIdx < AARAV_SCENES.length - 1) {
            const nextIdx = sceneIdx + 1;
            setSceneIdx(nextIdx);
            setShowSources(false);
            if (voiceOn) {
              audioEngine.play(AARAV_SCENES[nextIdx].sfx);
              speakLine(AARAV_SCENES[nextIdx].narration);
            }
            return 0;
          }
          setIsPlaying(false);
          return scene.durationMs;
        }
        return next;
      });
    }, tick);
    return () => window.clearInterval(id);
  }, [isPlaying, sceneIdx, scene.durationMs, voiceOn]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const togglePlay = () => {
    audioEngine.unlock();
    if (!isPlaying) {
      if (progressMs >= scene.durationMs && sceneIdx === AARAV_SCENES.length - 1) {
        goToScene(0, true);
      } else if (voiceOn) {
        audioEngine.play(scene.sfx);
        speakLine(scene.narration);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      stopSpeech();
    }
  };

  const handleRewardClick = (reward: PromiseRewardType) => {
    audioEngine.unlock();
    audioEngine.play('celebrate');
    setPickedReward(reward);
    onClaimReward?.(reward);
  };

  const scenePct = Math.min(100, Math.round((progressMs / scene.durationMs) * 100));

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-[28px] overflow-hidden bg-[#0E1015] text-white shadow-[0_24px_60px_rgba(14,16,21,0.28)] border border-[#232734]">
        {/* Top segmented progress bar */}
        <div className="px-5 pt-4 pb-3 flex items-center gap-2 bg-[#12151D] border-b border-white/10">
          <div className="flex-1 grid grid-cols-7 gap-1.5">
            {AARAV_SCENES.map((s, idx) => {
              const fill = idx < sceneIdx ? 100 : idx === sceneIdx ? scenePct : 0;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToScene(idx, isPlaying)}
                  className="group flex flex-col gap-1 text-left"
                  aria-label={`Jump to ${s.time} — ${s.title}`}
                >
                  <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-[#FC8019] transition-[width] duration-150"
                      style={{ width: `${fill}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] tabular-nums hidden sm:block truncate ${
                      idx === sceneIdx ? 'text-[#FC8019] font-bold' : 'text-white/45 group-hover:text-white/75'
                    }`}
                  >
                    {s.time}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setVoiceOn((v) => {
                if (v) stopSpeech();
                return !v;
              });
            }}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15 flex items-center justify-center shrink-0"
            title={voiceOn ? 'Mute narration' : 'Enable narration'}
            aria-label={voiceOn ? 'Mute narration' : 'Enable narration'}
          >
            {voiceOn ? <Volume2 className="w-4 h-4 text-[#FC8019]" /> : <VolumeX className="w-4 h-4 text-white/60" />}
          </button>
        </div>

        {/* Main cinematic stage */}
        <div className="relative min-h-[430px] sm:min-h-[460px] flex flex-col justify-between overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={scene.id + '-bg'}
              src={scene.backdrop}
              alt={scene.title}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 0.42, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          </AnimatePresence>

          {/* Contrast Scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12]/95 via-[#0B0D12]/80 to-[#0B0D12]/55 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-transparent to-[#0B0D12]/40 pointer-events-none" />

          {/* Split Story Content */}
          <div className="relative z-10 p-5 sm:p-8 flex-1 grid grid-cols-1 lg:grid-cols-[1.15fr_0.95fr] gap-6 items-center">
            {/* Left: Narrative & Dialogue */}
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id + '-copy'}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-[12px] font-mono text-[#FDBA74] tabular-nums">
                  <span>{scene.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{scene.pillar}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-white/60">
                    Scene {sceneIdx + 1} / {AARAV_SCENES.length}
                  </span>
                </div>

                <h3 className="font-display font-extrabold text-[26px] sm:text-[34px] leading-[1.12] tracking-tight text-white text-balance">
                  {scene.title}
                </h3>

                <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 backdrop-blur-sm space-y-1">
                  <p className="text-[11px] font-bold text-[#FDBA74]">{scene.speaker}</p>
                  <p className="text-[14.5px] sm:text-[15.5px] font-medium text-white leading-snug">
                    {scene.dialogue}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      scene.id === 'late'
                        ? onSimulateLate()
                        : onOpenStudentScreen(scene.targetScreen)
                    }
                    className="px-4 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-extrabold text-[12.5px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    {scene.ctaLabel} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white font-display font-bold text-[12.5px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                    {isPlaying ? 'Pause Story' : 'Play Story'}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Right: Interactive Live Scene Mock Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id + '-mock'}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.34 }}
                className="rounded-[24px] bg-white text-[#161616] p-5 shadow-2xl border border-white/20"
              >
                {scene.id === 'push' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#686B78]">
                      <span className="flex items-center gap-1.5 text-[#FC8019]">
                        <Bell className="w-3.5 h-3.5" /> Lock-Screen Push
                      </span>
                      <span className="font-mono tabular-nums">10:42 AM</span>
                    </div>
                    <div className="rounded-2xl bg-[#FFF6EE] border border-[#FC8019]/30 p-3.5 space-y-1">
                      <p className="font-display font-extrabold text-[14px]">
                        30-min gap before your 11:10 AM lab
                      </p>
                      <p className="text-[12px] text-[#4A5060] leading-snug">
                        Break Bites is pre-filled. 3 Promise Picks reach Hostel B before 11:05 AM.
                      </p>
                    </div>
                    <p className="text-[11px] text-[#686B78]">
                      Fatigue guardrail: Max 2 pushes/day · Silent on exam nights.
                    </p>
                  </div>
                )}

                {scene.id === 'break-bites' && (
                  <div className="space-y-3">
                    <p className="font-display font-extrabold text-[14px]">
                      Break Bites · Active Filters
                    </p>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FC8019] text-white">30 min</span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#161616] text-white">≤ ₹100</span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#E8F7F0] text-[#15803D]">Pure Veg</span>
                    </div>
                    <div className="rounded-2xl bg-[#F8F9FC] border border-[#E9E9EB] p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-extrabold text-[13.5px]">Idli-Vada Box</p>
                        <p className="text-[11px] text-[#686B78]">Dakshina Tiffin Co. · 18 min ETA</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#15803D]">
                          <ShieldCheck className="w-3.5 h-3.5" /> Promise Pick · 94% on-time
                        </p>
                      </div>
                      <span className="font-mono font-extrabold text-[17px] tabular-nums">₹90</span>
                    </div>
                  </div>
                )}

                {scene.id === 'buddy-rag' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-display font-extrabold text-[14px]">Campus AI · Verified Answer</p>
                      <span className="font-mono text-[11px] font-bold text-[#15803D] tabular-nums">94%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
                      <div className="h-full bg-[#1BA672] rounded-full w-[94%]" />
                    </div>
                    <p className="text-[12.5px] text-[#4A5060] leading-snug">
                      On time in <strong>94% of orders</strong> for this 10:30–11:15 slot this month. If late, we pay you.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowSources((s) => !s)}
                      className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#3868D9]"
                    >
                      {showSources ? 'Hide sources used' : 'View sources used (5)'}
                      {showSources ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {showSources && (
                      <div className="rounded-xl bg-[#F8F9FC] border border-[#E9E9EB] p-2.5 text-[11px] space-y-1 text-[#4A5060]">
                        <p>• Live menu: In stock · 8 min prep</p>
                        <p>• 30-day timing: 94% on time</p>
                        <p>• Riders: 3 waiting near DTU Gate 1</p>
                        <p>• Hygiene audit: 4.7 / 5</p>
                        <p>• Student filter: Pure Veg · ≤ ₹100</p>
                      </div>
                    )}
                  </div>
                )}

                {scene.id === 'squad' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="flex items-center gap-1 text-[#FC8019]">
                        <Users className="w-3.5 h-3.5" /> Riya&apos;s Squad · Block B
                      </span>
                      <span className="font-mono text-[#FF5200] tabular-nums">5:48 left</span>
                    </div>
                    <div className="rounded-2xl bg-[#F4FAF7] border border-[#1BA672]/30 p-3.5 space-y-1">
                      <p className="text-[11px] font-semibold text-[#15803D]">Delivery + shared sides split</p>
                      <p className="font-mono font-extrabold text-[20px] text-[#161616] tabular-nums">
                        ₹120 ÷ 6 = ₹20 each
                      </p>
                      <p className="text-[11px] text-[#4A5060]">
                        Single consolidated rider drop at Hostel B Gate.
                      </p>
                    </div>
                    <p className="text-[11px] text-[#686B78]">
                      Ramanujan Block B currently ranks <strong>#1 on Hostel Leaderboard</strong>.
                    </p>
                  </div>
                )}

                {scene.id === 'late' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#B45309]">
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Promise Missed
                      </span>
                      <span className="font-mono tabular-nums">+3 min late</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-xl bg-[#F8F9FC] p-3 border border-[#E9E9EB]">
                        <p className="text-[10.5px] text-[#686B78]">Promised</p>
                        <p className="font-mono font-extrabold text-[15px] tabular-nums">11:05 AM</p>
                      </div>
                      <div className="rounded-xl bg-[#FFF6EE] p-3 border border-[#FC8019]/35">
                        <p className="text-[10.5px] text-[#C2410C]">Arrived</p>
                        <p className="font-mono font-extrabold text-[15px] text-[#FF5200] tabular-nums">11:08 AM</p>
                      </div>
                    </div>
                    <p className="text-[12px] text-[#4A5060] leading-snug">
                      Because confidence was ≥90%, Campus+ automatically unlocks Aarav&apos;s make-good reward — no support ticket needed.
                    </p>
                  </div>
                )}

                {scene.id === 'reward' && (
                  <div className="space-y-2.5">
                    <p className="font-display font-extrabold text-[14px] flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#FC8019]" />
                      {pickedReward ? 'Reward claimed in live wallet!' : 'Tap to claim Aarav’s reward:'}
                    </p>
                    <div className="space-y-1.5">
                      {[
                        { id: 'points' as PromiseRewardType, label: '50 Campus Points', icon: Award, color: '#FC8019' },
                        { id: 'skip_fee' as PromiseRewardType, label: 'Skip-the-Fee Day', icon: Truck, color: '#1BA672' },
                        { id: 'streak' as PromiseRewardType, label: 'Streak Bonus (+25 pts)', icon: Flame, color: '#E11D48' },
                      ].map((r) => {
                        const Icon = r.icon;
                        const active = pickedReward === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleRewardClick(r.id)}
                            className={`w-full px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 text-[12px] font-bold transition-colors ${
                              active
                                ? 'border-[#1BA672] bg-[#E8F7F0] text-[#15803D]'
                                : 'border-[#E9E9EB] hover:border-[#FC8019] text-[#161616]'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" style={{ color: active ? '#15803D' : r.color }} />
                            <span>{r.label}</span>
                            {active && <span className="ml-auto text-[10.5px]">Claimed</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {scene.id === 'last-call' && (
                  <LastCallBuddyPopup
                    open
                    inline
                    box={{
                      id: 'lc_udupi_story',
                      restaurantName: 'Udupi Corner',
                      itemName: 'Idli-Vada & Sambar Bento Box',
                      description: 'Same-day evening batch · saved from waste.',
                      regularPriceRupees: 150,
                      lastCallPriceRupees: 59,
                      boxesLeft: 4,
                      pickupWindow: '9:00 – 9:45 PM',
                      eatBy: '10:30 PM',
                      isVeg: true,
                      hygieneRating: '4.7 / 5',
                      distanceKm: 0.9,
                      image: FOOD_IMAGES.southIndian,
                    }}
                    onReserve={() => onOpenStudentScreen('last-call')}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Subtitle Bar + Prev/Next Controls */}
          <div className="relative z-10 px-5 sm:px-8 py-4 bg-[#0B0D12]/90 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[12.5px] text-white/85 leading-snug max-w-[68ch]">
              {scene.narration}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={sceneIdx === 0}
                onClick={() => goToScene(sceneIdx - 1, isPlaying)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center"
                aria-label="Previous scene"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="h-9 px-3.5 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white text-[12px] font-bold inline-flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                {isPlaying ? 'Pause' : 'Autoplay'}
              </button>
              <button
                type="button"
                disabled={sceneIdx === AARAV_SCENES.length - 1}
                onClick={() => goToScene(sceneIdx + 1, isPlaying)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center"
                aria-label="Next scene"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};
