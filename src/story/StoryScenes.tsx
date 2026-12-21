import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Coffee,
  MessageSquareHeart,
  Ticket,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppState } from '../types';
import { calculateConsolidationMetrics, calculateUnitEconomics } from '../lib/engine';
import { StoryScene } from './storyConfig';
import { SwiggyBuddy } from '../components/SwiggyBuddy';

interface KenBurnsBackdropProps {
  scene: StoryScene;
  isPlaying: boolean;
  desaturate?: boolean;
  scrimClass?: string;
}

export const KenBurnsBackdrop: React.FC<KenBurnsBackdropProps> = ({
  scene,
  isPlaying,
  desaturate = false,
  scrimClass = 'bg-gradient-to-r from-[#0E0F13]/92 via-[#0E0F13]/72 to-[#0E0F13]/38',
}) => {
  const kb = scene.kenBurns || {
    fromScale: 1.02,
    toScale: 1.08,
    fromX: 0,
    toX: 0,
    fromY: 0,
    toY: 0,
  };

  if (!scene.backdropImage) return null;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0E0F13]">
      <motion.img
        key={scene.id}
        src={scene.backdropImage}
        alt={scene.location}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${desaturate ? 'grayscale-[40%] contrast-[1.04]' : ''}`}
        initial={{ scale: kb.fromScale, x: kb.fromX, y: kb.fromY }}
        animate={
          isPlaying
            ? { scale: kb.toScale, x: kb.toX, y: kb.toY }
            : { scale: kb.fromScale + (kb.toScale - kb.fromScale) * 0.35, x: 0, y: 0 }
        }
        transition={{
          duration: scene.durationMs / 1000,
          ease: 'linear',
        }}
      />
      <div className={`absolute inset-0 ${scrimClass}`} />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0B0C0F] via-[#0B0C0F]/60 to-transparent" />
    </div>
  );
};

/* ---------- Chapter 1: Setting the Scene ---------- */
export const SceneSetting: React.FC<{ scene: StoryScene; isPlaying: boolean; onNext: () => void }> = ({
  scene,
  isPlaying,
  onNext,
}) => (
  <div className="relative w-full h-full flex items-center overflow-y-auto no-scrollbar">
    <KenBurnsBackdrop
      scene={scene}
      isPlaying={isPlaying}
      scrimClass="bg-gradient-to-r from-[#0E0F13]/92 via-[#0E0F13]/68 to-[#0E0F13]/22"
    />

    <div className="relative z-10 w-full max-w-[1220px] mx-auto px-6 sm:px-10 lg:px-14 grid lg:grid-cols-12 gap-8 items-end pb-24 pt-20">
      <div className="lg:col-span-7 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#FDBA74] tabular-nums"
        >
          <span>Chapter 1</span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="font-mono">{scene.timeStamp}</span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="text-white/80">{scene.location}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-extrabold text-[clamp(2.1rem,4.6vw,3.9rem)] text-white leading-[1.05] tracking-tight"
          style={{ textWrap: 'balance' }}
        >
          {scene.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
          className="text-[16px] sm:text-[18px] text-white/82 max-w-xl leading-relaxed"
        >
          {scene.hook}
        </motion.p>

        {scene.dialogue && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.45 }}
            className="pt-4 border-t border-white/15 max-w-lg"
          >
            <p className="text-[18px] sm:text-[20px] font-display font-semibold text-white leading-snug">
              {scene.dialogue.line}
            </p>
            <p className="text-[12.5px] text-white/60 mt-2">
              {scene.dialogue.speaker} · {scene.dialogue.role}
            </p>
          </motion.div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="lg:col-span-5 lg:justify-self-end w-full max-w-sm rounded-2xl bg-[#111319]/82 backdrop-blur-md border border-white/12 p-5 text-white"
      >
        <p className="text-[12px] font-medium text-white/60 mb-3">Nimish’s Tuesday morning</p>
        <div className="space-y-3 text-[13.5px] tabular-nums">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <span className="text-white/70">Mess breakfast</span>
            <span className="font-mono font-semibold text-[#FCA5A5]">Closed 9:00 AM</span>
          </div>
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <span className="text-white/70">Current time</span>
            <span className="font-mono font-semibold text-white">09:42 AM</span>
          </div>
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <span className="text-white/70">Prepaid mess fee</span>
            <span className="font-mono font-semibold text-white">Already paid</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/70">Next class gap</span>
            <span className="font-mono font-semibold text-[#FDBA74]">25 min free</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="mt-5 w-full h-11 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-bold text-[13px] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <span>Walk to the mess</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  </div>
);

/* ---------- Chapter 2: Experiencing the Problem ---------- */
export const SceneProblem: React.FC<{ scene: StoryScene; isPlaying: boolean; onNext: () => void }> = ({
  scene,
  isPlaying,
  onNext,
}) => {
  const painPoints = [
    {
      index: '01',
      title: 'Low breakfast attendance',
      detail: 'Early classes & late nights mean prepaid hostel breakfasts go unclaimed past 9:00 AM.',
    },
    {
      index: '02',
      title: 'Double-pay guilt on bad days',
      detail: 'Tuesday lunch serves lauki & watery dal (24% match). Ordering outside feels like paying twice.',
    },
    {
      index: '03',
      title: 'Solo fees & tight gaps',
      detail: 'A ₹25 single-order delivery charge and 25-minute lecture break kill everyday student orders.',
    },
  ];

  return (
    <div className="relative w-full h-full flex items-center overflow-y-auto no-scrollbar">
      <KenBurnsBackdrop
        scene={scene}
        isPlaying={isPlaying}
        desaturate
        scrimClass="bg-gradient-to-t from-[#0B0C0F]/95 via-[#0E1016]/82 to-[#0E1016]/62"
      />

      <div className="relative z-10 w-full max-w-[1220px] mx-auto px-6 sm:px-10 lg:px-14 pb-24 pt-20 space-y-8">
        <div className="max-w-3xl space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#FDA4AF] tabular-nums"
          >
            <span>Chapter 2</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="font-mono">{scene.timeStamp}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="text-white/80">{scene.location}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-extrabold text-[clamp(2rem,4.3vw,3.6rem)] text-white leading-[1.06] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            {scene.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="text-[16px] sm:text-[18px] text-white/78 max-w-2xl leading-relaxed"
          >
            {scene.hook}
          </motion.p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 lg:gap-6">
          {painPoints.map((pt, i) => (
            <motion.div
              key={pt.index}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25 + i * 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="border-t border-white/25 pt-4 text-white"
            >
              <span className="font-mono text-[12px] font-semibold text-[#FDA4AF] tabular-nums">
                {pt.index}
              </span>
              <h3 className="font-display font-bold text-[19px] text-white mt-2 leading-snug">
                {pt.title}
              </h3>
              <p className="text-[14px] text-white/72 mt-2 leading-relaxed">{pt.detail}</p>
            </motion.div>
          ))}
        </div>

        {scene.dialogue && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            className="flex flex-wrap items-center justify-between gap-4 pt-2"
          >
            <p className="text-[15px] text-white/85">
              <span className="text-[#FDA4AF] font-semibold">{scene.dialogue.speaker}:</span>{' '}
              {scene.dialogue.line}
            </p>
            <button
              type="button"
              onClick={onNext}
              className="h-11 px-5 rounded-xl bg-white text-[#161616] hover:bg-[#FFF2E7] font-display font-bold text-[13px] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <span>See the solution</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

/* ---------- Chapter 3: Discovering Our Solution ---------- */
export const SceneDiscovery: React.FC<{
  scene: StoryScene;
  isPlaying: boolean;
  onEnterProduct: () => void;
}> = ({ scene, isPlaying, onEnterProduct }) => {
  const pillars = [
    { icon: Coffee, label: 'Brunch Break', meta: '10 AM–12 PM · Flat ₹75 off · ≤ 5 km' },
    { icon: MessageSquareHeart, label: 'Campus Community', meta: 'Live hostel trigger alerts' },
    { icon: Ticket, label: 'Mess Escape', meta: '5 monthly passes · 30% off up to ₹50' },
    { icon: Users, label: 'Campus Drops', meta: '20 students · ₹0 gate delivery' },
  ];

  return (
    <div className="relative w-full h-full flex items-center overflow-y-auto no-scrollbar">
      <KenBurnsBackdrop
        scene={scene}
        isPlaying={isPlaying}
        scrimClass="bg-gradient-to-br from-[#0F0E0D]/90 via-[#1C120B]/82 to-[#FF5200]/35"
      />

      <div className="relative z-10 w-full max-w-[1220px] mx-auto px-6 sm:px-10 lg:px-14 pb-24 pt-20 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center gap-x-3 text-[13px] font-medium text-[#FDBA74]"
          >
            <span>Chapter 3</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span>Swiggy Campus+</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="text-white/80">{scene.location}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-extrabold text-[clamp(2.25rem,5vw,4.1rem)] text-white leading-[1.03] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            When the mess doesn’t work,{' '}
            <span className="text-[#FC8019]">Campus+</span> does.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="text-[17px] text-white/82 max-w-xl leading-relaxed"
          >
            {scene.hook}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            <button
              type="button"
              onClick={onEnterProduct}
              className="h-12 px-6 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-bold text-[14px] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Enter the live product</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-5"
        >
          <div className="flex items-center gap-4 pb-5 border-b border-white/15">
            <SwiggyBuddy mood="waving" size={76} showShadow={false} />
            <div>
              <p className="font-display font-bold text-[17px] text-white">
                The student’s second meal plan
              </p>
              <p className="text-[13.5px] text-white/70 mt-0.5">
                Four coordinated moments built for DTU.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {pillars.map((p, idx) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.label}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.3 + idx * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-[#FC8019] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-[15px] text-white">{p.label}</p>
                    <p className="text-[13px] text-white/68">{p.meta}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

/* ---------- Chapter 5: Transformation (Before vs After) ---------- */
export const SceneTransformation: React.FC<{ scene: StoryScene; isPlaying: boolean; onNext: () => void }> = ({
  scene,
  isPlaying,
  onNext,
}) => {
  const [view, setView] = useState<'compare' | 'after'>('compare');

  const shifts = [
    {
      moment: 'Missed breakfast (10:30 AM)',
      before: 'Skips meal or pays full cafe price far away',
      after: 'BRUNCH75 flat ₹75 off (min ₹149) · ≤ 5 km only',
    },
    {
      moment: 'Bad mess day (Lauki · 24%)',
      before: 'Walks to mess blind, waits, eats reluctantly or pays full retail',
      after: 'Community alert triggers 1 of 5 Mess Escapes (30% off, max ₹50)',
    },
    {
      moment: 'Lunch delivery charge',
      before: '₹25 solo rider fee per individual order',
      after: '₹0 delivery once 20 students join the DTU Main Gate Drop',
    },
    {
      moment: 'Tight 25–45 min class gap',
      before: 'Guesses which spot outside campus will make it back',
      after: 'Fit My Break checks walk + prep + dining + return + 5m buffer',
    },
  ];

  return (
    <div className="relative w-full h-full flex items-center overflow-y-auto no-scrollbar">
      <KenBurnsBackdrop
        scene={scene}
        isPlaying={isPlaying}
        scrimClass="bg-gradient-to-r from-[#0B0C0F]/94 via-[#0B0C0F]/84 to-[#0B0C0F]/56"
      />

      <div className="relative z-10 w-full max-w-[1220px] mx-auto px-6 sm:px-10 lg:px-14 pb-28 pt-20 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 text-[13px] font-medium text-[#6EE7B7]">
              <span>Chapter 5</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>Transformation</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="text-white/80">{scene.location}</span>
            </div>
            <h1
              className="font-display font-extrabold text-[clamp(2rem,4vw,3.3rem)] text-white leading-[1.06] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {scene.title}
            </h1>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setView('compare')}
              className={`px-3.5 py-2 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                view === 'compare' ? 'bg-white text-[#161616]' : 'text-white/75 hover:text-white'
              }`}
            >
              Before vs. After
            </button>
            <button
              type="button"
              onClick={() => setView('after')}
              className={`px-3.5 py-2 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                view === 'after' ? 'bg-[#1BA672] text-white' : 'text-white/75 hover:text-white'
              }`}
            >
              With Campus+
            </button>
          </div>
        </div>

        <div className="border-t border-white/15 divide-y divide-white/12">
          {shifts.map((row, idx) => (
            <motion.div
              key={row.moment}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 + idx * 0.1 }}
              className="py-4 grid md:grid-cols-12 gap-3 md:gap-6 items-baseline"
            >
              <div className="md:col-span-3 font-display font-semibold text-[15px] text-white">
                {row.moment}
              </div>
              {view === 'compare' && (
                <div className="md:col-span-4 text-[14px] text-white/55 line-through decoration-white/30">
                  {row.before}
                </div>
              )}
              <div
                className={`${
                  view === 'compare' ? 'md:col-span-5' : 'md:col-span-9'
                } text-[15px] font-semibold text-[#6EE7B7]`}
              >
                {row.after}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-[13.5px] text-white/70 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FC8019] shrink-0" />
            <span>Example meal: Punjabi Angithi Dal Makhani ₹149 → ₹104.30 food + ₹0 drop delivery (before ₹6 fee &amp; 5% GST).</span>
          </p>
          <button
            type="button"
            onClick={onNext}
            className="h-11 px-5 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-bold text-[13px] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>See business impact</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- Chapter 6: Strategic & Business Impact ---------- */
export const SceneImpact: React.FC<{
  scene: StoryScene;
  isPlaying: boolean;
  appState: AppState;
  onExploreApp: () => void;
  onOpenOpsCentre: () => void;
  onRestart: () => void;
}> = ({ scene, isPlaying, appState, onExploreApp, onOpenOpsCentre, onRestart }) => {
  const [dropPct, setDropPct] = useState(appState.unitEconomics.dropParticipationPct);

  const econ = useMemo(
    () => calculateUnitEconomics({ ...appState.unitEconomics, dropParticipationPct: dropPct }),
    [appState.unitEconomics, dropPct]
  );

  const consolidation = useMemo(
    () => calculateConsolidationMetrics({ ...appState.consolidation, orderVolume: 20 }),
    [appState.consolidation]
  );

  const sensitivityData = useMemo(
    () =>
      [0, 20, 40, 60, 80, 100].map((pct) => {
        const res = calculateUnitEconomics({ ...appState.unitEconomics, dropParticipationPct: pct });
        return { pct: `${pct}%`, value: res.contributionPerOrder };
      }),
    [appState.unitEconomics]
  );

  return (
    <div className="relative w-full h-full flex items-center overflow-y-auto no-scrollbar">
      <KenBurnsBackdrop
        scene={scene}
        isPlaying={isPlaying}
        scrimClass="bg-gradient-to-t from-[#0B0C0F]/96 via-[#0E0F14]/88 to-[#12100E]/74"
      />

      <div className="relative z-10 w-full max-w-[1260px] mx-auto px-6 sm:px-10 lg:px-14 pb-28 pt-20 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-3 text-[13px] font-medium text-[#FDBA74]">
              <span>Chapter 6</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>Strategic Impact</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="text-white/75">Illustrative DTU Pilot Simulation</span>
            </div>
            <h1
              className="font-display font-extrabold text-[clamp(1.9rem,3.8vw,3.1rem)] text-white leading-[1.06] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {scene.title}
            </h1>
          </div>

          <p className="text-[12px] text-white/55 max-w-xs leading-snug">
            Modelled using Campus+ pilot formulas in this app — illustrative assumptions, not verified Swiggy actuals.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Live Derived KPIs + Drop Participation Control */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-5">
              <div>
                <p className="text-[12px] text-white/60">Contribution / order</p>
                <p
                  className={`font-mono font-bold text-[28px] tabular-nums mt-1 ${
                    econ.contributionPerOrder >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {econ.contributionPerOrder >= 0 ? '+' : ''}₹{econ.contributionPerOrder}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-white/60">Break-even drop share</p>
                <p className="font-mono font-bold text-[28px] text-white tabular-nums mt-1">
                  {econ.breakEvenDropPct !== null ? `${econ.breakEvenDropPct}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-white/60">Trip reduction (20 orders)</p>
                <p className="font-mono font-bold text-[26px] text-[#FC8019] tabular-nums mt-1">
                  −{consolidation.tripReductionPct}%
                </p>
              </div>
              <div>
                <p className="text-[12px] text-white/60">Effective delivery cost</p>
                <p className="font-mono font-bold text-[26px] text-white tabular-nums mt-1">
                  ₹{econ.effectiveFulfilmentCost}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 space-y-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-white/85">Simulated Campus Drop participation</span>
                <span className="font-mono font-bold text-[#FC8019] tabular-nums">{dropPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={dropPct}
                onChange={(e) => setDropPct(Number(e.target.value))}
                className="w-full accent-[#FC8019] cursor-pointer"
                aria-label="Campus Drop participation percentage"
              />
              <p className="text-[12px] text-white/60 leading-snug tabular-nums">
                Drag to test how batching {consolidation.effectiveBatchSize} orders/rider at DTU gates shifts unit profitability from solo deliveries.
              </p>
            </div>
          </div>

          {/* Right: Sensitivity Chart */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111319]/88 border border-white/12 p-5 flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="font-display font-semibold text-[15px] text-white">
                Contribution per order vs. Campus Drop adoption
              </p>
              <span className="text-[12px] text-white/55 tabular-nums whitespace-nowrap">
                AOV ₹{appState.unitEconomics.aovRupees}
              </span>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sensitivityData}>
                  <defs>
                    <linearGradient id="storyContribGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1BA672" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#1BA672" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                  <XAxis dataKey="pct" stroke="rgba(255,255,255,0.45)" tick={{ fontSize: 12 }} />
                  <YAxis stroke="rgba(255,255,255,0.45)" tick={{ fontSize: 12 }} />
                  <ReferenceLine y={0} stroke="rgba(252,128,25,0.65)" strokeDasharray="4 4" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#16181F',
                      border: '1px solid rgba(255,255,255,0.16)',
                      borderRadius: 10,
                      fontSize: 12,
                      color: '#FFF',
                    }}
                    formatter={(v) => [`₹${v ?? 0}`, 'Contribution / order']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#1BA672"
                    strokeWidth={2.5}
                    fill="url(#storyContribGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Closing Statement + Actions */}
        <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-5">
          <p
            className="font-display font-bold text-[19px] sm:text-[22px] text-white max-w-2xl leading-snug"
            style={{ textWrap: 'balance' }}
          >
            Campus+ doesn’t compete with the hostel mess.{' '}
            <span className="text-[#FC8019]">It becomes the student’s second meal plan.</span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onExploreApp}
              className="h-11 px-5 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-bold text-[13px] whitespace-nowrap transition-colors"
            >
              Explore Full App
            </button>
            <button
              type="button"
              onClick={onOpenOpsCentre}
              className="h-11 px-4 rounded-xl border border-white/20 text-white hover:bg-white/10 font-display font-semibold text-[13px] whitespace-nowrap transition-colors"
            >
              Open Intelligence Centre
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="h-11 px-4 rounded-xl text-white/75 hover:text-white font-display font-semibold text-[13px] whitespace-nowrap transition-colors"
            >
              Replay Story
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
