import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Link2,
  MessageSquare,
  PartyPopper,
  Pause,
  Play,
  QrCode,
  Repeat,
  Share2,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine } from '../lib/audio';

interface RiyaPartyStoryPlayerProps {
  onTryPartyMode: () => void;
  onClaimPartyPoints?: (pts: number) => void;
}

interface PartyScene {
  id: string;
  step: number;
  label: string;
  title: string;
  speaker: string;
  dialogue: string;
  narration: string;
  durationMs: number;
  backdrop: string;
  sfx: 'notify_alert' | 'tap' | 'coupon' | 'verify_success' | 'celebrate' | 'food_pop';
}

const RIYA_SCENES: PartyScene[] = [
  {
    id: 'problem',
    step: 1,
    label: 'Scene 1 · Problem',
    title: '8 friends, 1 birthday, zero decisions.',
    speaker: 'Hostel Group Chat',
    dialogue: '“Where are we going?” · “Under ₹350?” · “Wait, who pays the advance?”',
    narration:
      'Riya wants to celebrate her birthday with seven friends. Twenty minutes into the group chat, they are still stuck on venue, budget, and who has to front the table deposit.',
    durationMs: 7500,
    backdrop: '/src/assets/images/story_friends_lunch_1797885876525.jpg',
    sfx: 'notify_alert',
  },
  {
    id: 'plan',
    step: 2,
    label: 'Scene 2 · Plan',
    title: 'She switches on Party Mode in Dineout.',
    speaker: 'Riya · Host',
    dialogue: '“8 students, Birthday package, ₹349/head — no alcohol, pure campus vibe.”',
    narration:
      'Instead of calling five cafés, Riya opens Swiggy Dineout, flips on Party Mode, selects 8 students, and picks the ₹349 per head Birthday package.',
    durationMs: 7500,
    backdrop: '/src/assets/images/story_campus_gate_dusk_1797885876435.jpg',
    sfx: 'tap',
  },
  {
    id: 'invite',
    step: 3,
    label: 'Scene 3 · Invite',
    title: 'One link. Friends vote and RSVP live.',
    speaker: 'Party Invite Link',
    dialogue: '“Engineers Café leads with 6 votes — 8 of 8 marked Going!”',
    narration:
      'Riya drops a single invite link into the chat. Everyone votes between three nearby spots and locks their RSVP without spamming messages.',
    durationMs: 7500,
    backdrop: '/src/assets/images/aloo_paratha_brunch_1797799042993.jpg',
    sfx: 'coupon',
  },
  {
    id: 'lock',
    step: 4,
    label: 'Scene 4 · Lock',
    title: 'All 8 pay ₹50. The table is locked.',
    speaker: 'Deposit Escrow (Mock)',
    dialogue: '“8 of 8 paid · ₹400 deposit held and adjusted in the final bill.”',
    narration:
      'No one has to chase money later. Each friend pays a refundable ₹50 mock deposit upfront. Once the minimum headcount hits, the table locks instantly.',
    durationMs: 7500,
    backdrop: '/src/assets/images/punjabi_angithi_meal_1797801705901.jpg',
    sfx: 'verify_success',
  },
  {
    id: 'checkin',
    step: 5,
    label: 'Scene 5 · Check in',
    title: 'Scan the QR. Bonus dessert platter arrives.',
    speaker: 'The Engineers Café',
    dialogue: '“Happy Birthday Riya! Here’s a complimentary dessert platter for the table.”',
    narration:
      'The group arrives at 7:30 PM, scans their demo QR pass, and celebrates right away. Because they booked a quiet-hour slot, the café surprises them with dessert.',
    durationMs: 7500,
    backdrop: '/src/assets/images/paneer_tikka_meal_1797799043491.jpg',
    sfx: 'celebrate',
  },
  {
    id: 'split',
    step: 6,
    label: 'Scene 6 · Split',
    title: 'Fair, instant bill split — zero awkward math.',
    speaker: 'Party Split Summary',
    dialogue: '“4 pay ₹299 and 4 pay ₹359. Every rupee accounted for.”',
    narration:
      '8 × ₹349 = ₹2,792, plus ₹240 extra drinks shared by 4 friends, minus ₹400 deposits = ₹2,632 due. Four friends pay ₹299 and four pay ₹359.',
    durationMs: 9000,
    backdrop: '/src/assets/images/chole_bhature_campus_1797799042949.jpg',
    sfx: 'food_pop',
  },
  {
    id: 'reward',
    step: 7,
    label: 'Scene 7 · Share',
    title: 'Everyone earns Campus Points & a Party Card.',
    speaker: 'Swiggy Campus+',
    dialogue: '“+40 Campus Points each · Shareable Birthday Party Card ready!”',
    narration:
      'Every friend who settles in-app earns Campus Points, and Riya shares a glossy Birthday Party Card back to the hostel group.',
    durationMs: 7500,
    backdrop: '/src/assets/images/hyderabadi_biryani_pot_1797801705057.jpg',
    sfx: 'celebrate',
  },
  {
    id: 'loop',
    step: 8,
    label: 'Scene 8 · The Loop',
    title: 'Kabir taps “Plan mine”. The loop starts again.',
    speaker: 'Kabir · Next Host',
    dialogue: '“My birthday is next Friday — cloning this exact setup for 10 friends!”',
    narration:
      'Seeing how effortless Riya’s dinner was, Kabir taps “Plan mine” right on the shared party card. One party seeds the next.',
    durationMs: 8500,
    backdrop: '/src/assets/images/story_friends_lunch_1797885876525.jpg',
    sfx: 'coupon',
  },
];

export const RiyaPartyStoryPlayer: React.FC<RiyaPartyStoryPlayerProps> = ({
  onTryPartyMode,
  onClaimPartyPoints,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const scene = RIYA_SCENES[sceneIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (sceneIdx < RIYA_SCENES.length - 1) {
        setSceneIdx((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, scene.durationMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isPlaying, sceneIdx, scene.durationMs]);

  useEffect(() => {
    if (isPlaying && !muted) {
      audioEngine.play(scene.sfx);
    }
  }, [sceneIdx, isPlaying, muted, scene.sfx]);

  const goToScene = (idx: number, keepPlaying = false) => {
    const clamped = Math.max(0, Math.min(RIYA_SCENES.length - 1, idx));
    setSceneIdx(clamped);
    if (!keepPlaying) setIsPlaying(false);
    if (!muted) audioEngine.play(RIYA_SCENES[clamped].sfx);
  };

  const togglePlay = () => {
    audioEngine.unlock();
    if (!isPlaying && sceneIdx === RIYA_SCENES.length - 1) {
      setSceneIdx(0);
    }
    setIsPlaying((p) => !p);
  };

  const handleCopyCard = () => {
    navigator.clipboard
      ?.writeText('Riya’s Birthday at The Engineers Café · 8 friends · ₹2,632 split cleanly with Swiggy Dineout Party Mode!')
      .catch(() => {});
    setCopiedCard(true);
    window.setTimeout(() => setCopiedCard(false), 1800);
  };

  const handleClaim = () => {
    if (claimed) return;
    setClaimed(true);
    onClaimPartyPoints?.(40);
    if (!muted) audioEngine.play('celebrate');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-[28px] overflow-hidden bg-[#0E1016] text-white border border-white/10 shadow-[0_24px_64px_rgba(14,16,22,0.28)]">
        {/* Top chapter progress bar (8 segments) */}
        <div className="px-5 pt-4 pb-3 bg-[#0B0D12]/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#FC8019] flex items-center justify-center shrink-0">
              <PartyPopper className="w-4 h-4 text-white" />
            </span>
            <div>
              <p className="font-display font-extrabold text-[14px] leading-tight">
                Riya&apos;s Birthday: one plan, eight students
              </p>
              <p className="text-[11px] text-white/65">
                {scene.label} · Interactive Party Story · Concept demo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              aria-label={muted ? 'Unmute story sounds' : 'Mute story sounds'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-white/60" /> : <Volume2 className="w-4 h-4 text-[#FC8019]" />}
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="h-8 px-3 rounded-lg bg-[#FC8019] hover:bg-[#E06D0D] text-white text-[12px] font-bold inline-flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              {isPlaying ? 'Pause' : 'Autoplay'}
            </button>
          </div>
        </div>

        {/* 8-segment jump bar */}
        <div className="px-5 py-2.5 bg-[#0B0D12]/80 grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {RIYA_SCENES.map((s, idx) => {
            const active = idx === sceneIdx;
            const past = idx < sceneIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToScene(idx)}
                className="text-left group space-y-1"
              >
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <motion.div
                    className="h-full bg-[#FC8019]"
                    initial={false}
                    animate={{ width: active || past ? '100%' : '0%' }}
                    transition={{ duration: active && isPlaying ? s.durationMs / 1000 : 0.3, ease: 'linear' }}
                  />
                </div>
                <span
                  className={`block text-[10px] font-mono truncate transition-colors ${
                    active ? 'text-[#FC8019] font-bold' : past ? 'text-white/80' : 'text-white/45 group-hover:text-white/75'
                  }`}
                >
                  S{s.step}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main animated stage */}
        <div className="relative min-h-[410px] sm:min-h-[430px] flex flex-col justify-between overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={scene.id}
              src={scene.backdrop}
              alt={scene.title}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 0.28, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1016] via-[#0E1016]/80 to-[#0E1016]/65 pointer-events-none" />

          <div className="relative z-10 flex-1 p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-[1.15fr_0.95fr] gap-6 items-center">
            {/* Left narrative */}
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.38 }}
                className="space-y-4"
              >
                <p className="inline-flex items-center gap-2 text-[12px] font-bold text-[#FDBA74]">
                  <span>{scene.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-white/80">{scene.speaker}</span>
                </p>

                <h3 className="font-display font-extrabold text-[26px] sm:text-[34px] leading-[1.12] tracking-tight text-white">
                  {scene.title}
                </h3>

                <blockquote className="pl-3.5 border-l-2 border-[#FC8019] text-[15px] sm:text-[16.5px] font-medium text-white/95 leading-snug">
                  {scene.dialogue}
                </blockquote>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onTryPartyMode}
                    className="px-4 py-2 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-extrabold text-[12.5px] inline-flex items-center gap-1.5"
                  >
                    Try Party Mode <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {sceneIdx < RIYA_SCENES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => goToScene(sceneIdx + 1)}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12px] font-bold"
                    >
                      Next scene
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Right contextual interactive mock */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`mock-${scene.id}`}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="bg-white text-[#161616] rounded-[22px] p-4 sm:p-5 shadow-2xl border border-white/20 max-w-[380px] w-full mx-auto"
              >
                {scene.id === 'problem' && (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold text-[#686B78] flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#EF4444]" /> Hostel Squad Chat (47 unread)
                    </p>
                    <div className="space-y-2 text-[12px]">
                      <div className="rounded-xl bg-[#F2F2F5] px-3 py-2">
                        <strong>Dev:</strong> Bro where are we even going?
                      </div>
                      <div className="rounded-xl bg-[#F2F2F5] px-3 py-2">
                        <strong>Meera:</strong> Keep it under ₹350 pls, month-end!
                      </div>
                      <div className="rounded-xl bg-[#FEF2F2] text-[#B91C1C] px-3 py-2 border border-[#EF4444]/25">
                        <strong>Riya:</strong> Who’s paying the advance deposit??
                      </div>
                    </div>
                  </div>
                )}

                {scene.id === 'plan' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-extrabold text-[14px]">Dineout · Party Mode ON</span>
                      <span className="px-2 py-0.5 rounded bg-[#E8F7F0] text-[#15803D] text-[10px] font-bold">Active</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                      <div className="rounded-xl bg-[#FFF8F1] border border-[#FC8019]/30 p-2.5">
                        <p className="text-[#686B78] text-[10px]">Occasion</p>
                        <p className="font-extrabold">Birthday</p>
                      </div>
                      <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] p-2.5">
                        <p className="text-[#686B78] text-[10px]">Group size</p>
                        <p className="font-extrabold tabular-nums">8 students</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#16181F] text-white p-3 flex items-center justify-between">
                      <span className="text-[12px] font-bold">Birthday Package</span>
                      <span className="font-mono font-extrabold text-[#FDBA74]">₹349/head</span>
                    </div>
                  </div>
                )}

                {scene.id === 'invite' && (
                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] px-3 py-2 flex items-center gap-2 text-[11px] font-mono text-[#4A5060]">
                      <Link2 className="w-3.5 h-3.5 text-[#FC8019] shrink-0" />
                      <span className="truncate">campus.swiggy.demo/party/riya-bday-8</span>
                    </div>
                    <div className="space-y-2 text-[11.5px]">
                      {[
                        { name: 'The Engineers Café', votes: 6, pct: 75 },
                        { name: 'Punjabi Angithi Lounge', votes: 1, pct: 13 },
                        { name: "Haldiram's Courtyard", votes: 1, pct: 12 },
                      ].map((v) => (
                        <div key={v.name} className="space-y-1">
                          <div className="flex justify-between font-semibold">
                            <span>{v.name}</span>
                            <span className="font-mono text-[#FC8019]">{v.votes}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#F2F2F5] overflow-hidden">
                            <div className="h-full bg-[#FC8019]" style={{ width: `${v.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] font-bold text-[#15803D] pt-1">8 of 8 RSVPs confirmed · Going</p>
                  </div>
                )}

                {scene.id === 'lock' && (
                  <div className="space-y-3 text-center">
                    <div className="w-11 h-11 rounded-2xl bg-[#E8F7F0] text-[#1BA672] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-display font-extrabold text-[18px]">Table Locked!</p>
                      <p className="text-[12px] text-[#686B78]">All 8 friends paid ₹50 mock deposit</p>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] p-3 flex items-center justify-between text-[12px] tabular-nums">
                      <span className="font-semibold text-[#686B78]">8 of 8 paid</span>
                      <span className="font-mono font-extrabold text-[#15803D]">₹400 held</span>
                    </div>
                    <p className="text-[10.5px] text-[#686B78]">
                      Deposit adjusted automatically in the final bill.
                    </p>
                  </div>
                )}

                {scene.id === 'checkin' && (
                  <div className="space-y-3 text-center">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F2F2F5] font-mono text-[11px] font-bold">
                      <QrCode className="w-3.5 h-3.5 text-[#FC8019]" /> PM-ENG-849 · Scanned
                    </div>
                    <p className="font-display font-extrabold text-[16px]">
                      The Engineers Café · 7:30 PM
                    </p>
                    <div className="rounded-xl bg-[#FFF2E7] border border-[#FC8019]/35 p-3 text-[12px] text-[#9A3412] font-semibold flex items-center justify-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#FC8019] shrink-0" />
                      Surprise dessert platter added for Riya!
                    </div>
                  </div>
                )}

                {scene.id === 'split' && (
                  <div className="space-y-2.5 text-[12px] tabular-nums">
                    <p className="font-display font-extrabold text-[14px]">Exact Final Bill Breakdown</p>
                    <div className="space-y-1 text-[#4A5060]">
                      <div className="flex justify-between">
                        <span>8 × ₹349 package</span>
                        <span className="font-mono font-bold text-[#161616]">₹2,792</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Extra drinks (shared by 4)</span>
                        <span className="font-mono font-bold text-[#161616]">+₹240</span>
                      </div>
                      <div className="flex justify-between text-[#15803D]">
                        <span>8 × ₹50 deposits paid</span>
                        <span className="font-mono font-bold">−₹400</span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#E9E9EB] flex justify-between font-extrabold text-[14px]">
                      <span>Total due</span>
                      <span className="font-mono text-[#FC8019]">₹2,632</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="rounded-xl bg-[#E8F7F0] p-2.5 text-center">
                        <p className="text-[10.5px] font-bold text-[#15803D]">4 friends (no extra)</p>
                        <p className="font-mono font-extrabold text-[16px] text-[#15803D]">₹299</p>
                      </div>
                      <div className="rounded-xl bg-[#FFF2E7] p-2.5 text-center">
                        <p className="text-[10.5px] font-bold text-[#C2410C]">4 friends (+₹60 drink)</p>
                        <p className="font-mono font-extrabold text-[16px] text-[#FF5200]">₹359</p>
                      </div>
                    </div>
                  </div>
                )}

                {scene.id === 'reward' && (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] p-4 text-white space-y-1.5">
                      <p className="text-[10.5px] font-bold text-white/85 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Riya&apos;s Birthday Party Card
                      </p>
                      <p className="font-display font-extrabold text-[18px]">8 Friends · Zero Awkward Splits</p>
                      <p className="text-[11px] text-white/90">+40 Campus Points earned by everyone</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleCopyCard}
                        className="h-9 rounded-xl border border-[#E9E9EB] text-[11.5px] font-bold flex items-center justify-center gap-1"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#FC8019]" />
                        {copiedCard ? 'Copied!' : 'Share card'}
                      </button>
                      <button
                        type="button"
                        onClick={handleClaim}
                        className={`h-9 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1 ${
                          claimed ? 'bg-[#E8F7F0] text-[#15803D]' : 'bg-[#161616] text-white'
                        }`}
                      >
                        {claimed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {claimed ? '+40 pts added' : 'Claim +40 pts'}
                      </button>
                    </div>
                  </div>
                )}

                {scene.id === 'loop' && (
                  <div className="space-y-3 text-center">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFF2E7] text-[#FC8019] flex items-center justify-center mx-auto">
                      <Repeat className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-display font-extrabold text-[16px]">Kabir taps “Plan mine”</p>
                      <p className="text-[11.5px] text-[#686B78]">
                        1 birthday party introduces 7 new friends to Dineout — and starts the next booking.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#15803D]">
                      <Users className="w-3.5 h-3.5" /> Riya’s table → Kabir’s Friday party
                    </div>
                    <button
                      type="button"
                      onClick={onTryPartyMode}
                      className="w-full h-10 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-extrabold text-[12.5px] inline-flex items-center justify-center gap-1.5"
                    >
                      Try Party Mode Now <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom subtitle & controls */}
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
                disabled={sceneIdx === RIYA_SCENES.length - 1}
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
