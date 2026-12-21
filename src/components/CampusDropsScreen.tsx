import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Crown, MapPin, Plus, Share2, Timer, Trophy, Users, Zap } from 'lucide-react';
import { AppState, CampusDrop, ScreenId } from '../types';
import {
  calculateConsolidationMetrics,
  formatRupees,
  getCampusDropBenefitPaise,
  getCampusDropTierLabel,
} from '../lib/engine';
import { audioEngine, VOICE_LINES } from '../lib/audio';
import { HOSTEL_LEADERBOARD } from '../data/growthData';
import { ConfettiBurst, ScoreRing } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface CampusDropsScreenProps {
  state: AppState;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onJoinDrop: (dropId: string) => void;
  onSimulateJoinOne: (dropId: string) => void;
}

export const CampusDropsScreen: React.FC<CampusDropsScreenProps> = ({
  state,
  onBack,
  onNavigate,
  onJoinDrop,
  onSimulateJoinOne,
}) => {
  const [selectedId, setSelectedId] = useState<string>(state.selectedDropId || state.campusDrops[0].id);
  const [compareMode, setCompareMode] = useState<'consolidated' | 'individual'>('consolidated');
  const [confetti, setConfetti] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [splitMembers, setSplitMembers] = useState(6);
  const [squadSec, setSquadSec] = useState(348); // 5:48 cutoff

  useEffect(() => {
    const id = window.setInterval(() => {
      setSquadSec((s) => (s > 1 ? s - 1 : 360));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const squadMins = Math.floor(squadSec / 60);
  const squadSecs = String(squadSec % 60).padStart(2, '0');
  const splitEach = Math.round(120 / splitMembers);

  const drop: CampusDrop = state.campusDrops.find((d) => d.id === selectedId) || state.campusDrops[0];
  const remaining = Math.max(0, drop.targetForFree - drop.participants);
  const pct = Math.min(100, Math.round((drop.participants / drop.targetForFree) * 100));
  const benefitPaise = getCampusDropBenefitPaise(drop.participants, drop.deliveryFeePaise);
  const consolidation = calculateConsolidationMetrics({
    ...state.consolidation,
    orderVolume: Math.max(4, drop.participants),
  });

  const handleSimNext = () => {
    audioEngine.unlock();
    const nextCount = drop.participants + 1;
    onSimulateJoinOne(drop.id);
    if (nextCount === 20) {
      setConfetti(true);
      audioEngine.play('celebrate');
      audioEngine.speak(VOICE_LINES.drop_reached[state.voiceSettings.language], 'celebrating');
      window.setTimeout(() => setConfetti(false), 1800);
    } else {
      audioEngine.play('drop_step', Math.min(5, Math.max(0, nextCount - 16)));
      const left = Math.max(0, 20 - nextCount);
      if (left > 0 && left <= 3) {
        audioEngine.speak(VOICE_LINES.drop_near[state.voiceSettings.language](left), 'excited');
      }
    }
  };

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in relative">
      <ConfettiBurst active={confetti} />

      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Campus Drops</h1>
            <p className="text-[11px] text-[#686B78]">Order together. Save together.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.play('tap');
            setShareCopied(true);
            window.setTimeout(() => setShareCopied(false), 1800);
          }}
          className="px-2.5 py-1.5 rounded-lg bg-[#F2F2F5] text-[11px] font-bold text-[#161616] flex items-center gap-1"
        >
          <Share2 className="w-3.5 h-3.5" />
          {shareCopied ? 'Copied!' : 'Invite'}
        </button>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Drop Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {state.campusDrops.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedId(d.id)}
              className={`px-3 py-2 rounded-xl border text-left shrink-0 ${
                selectedId === d.id
                  ? 'border-[#1BA672] bg-[#F4FAF7] text-[#161616]'
                  : 'border-[#E9E9EB] bg-white text-[#686B78]'
              }`}
            >
              <p className="font-display font-bold text-[11px] whitespace-nowrap">{d.windowLabel}</p>
              <p className="text-[10px] tabular-nums">{d.participants}/20 joined</p>
            </button>
          ))}
        </div>

        {/* Live Drop Progress Card */}
        <div className="bg-white rounded-[22px] p-4 border border-[#E9E9EB] shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#1BA672]">
                {drop.participants >= 20 ? 'FREE DELIVERY UNLOCKED' : 'LIVE CAMPUS DROP'}
              </p>
              <h2 className="font-display font-extrabold text-[17px] text-[#161616] leading-tight mt-0.5">
                {drop.title}
              </h2>
              <p className="text-[11px] text-[#686B78] mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#FC8019]" />
                {drop.collectionPoint} · {drop.windowLabel}
              </p>
            </div>
            <ScoreRing
              score={pct}
              size={72}
              strokeWidth={7}
              color={drop.participants >= 20 ? '#1BA672' : '#FC8019'}
              sublabel={`${drop.participants}/20`}
            />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex -space-x-1.5 overflow-hidden">
              {drop.avatars.slice(-7).map((av, idx) => (
                <span
                  key={`${av}-${idx}`}
                  className="w-6 h-6 rounded-full bg-[#FFF2E7] border border-white text-[#FF5200] text-[9px] font-extrabold flex items-center justify-center"
                >
                  {av}
                </span>
              ))}
              {drop.participants > 7 && (
                <span className="w-6 h-6 rounded-full bg-[#161616] border border-white text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  +{drop.participants - 7}
                </span>
              )}
            </div>
            <SwiggyBuddy
              mood={drop.participants >= 20 ? 'celebrating' : 'excited'}
              size={48}
              showShadow={false}
            />
          </div>

          <p className="text-[12px] font-bold text-[#161616] mt-2">
            {drop.participants >= 20
              ? 'Your campus did it! Delivery is on us.'
              : `${remaining} more ${remaining === 1 ? 'student' : 'students'} to unlock free delivery · Currently ${getCampusDropTierLabel(drop.participants)}`}
          </p>

          {/* Reward Tier Progress Bar */}
          <div className="mt-2.5 grid grid-cols-4 gap-1 text-[9px] font-bold text-center">
            {[
              { lbl: '1–4', sub: 'Std', active: drop.participants >= 1 },
              { lbl: '5–9', sub: '−₹10', active: drop.participants >= 5 },
              { lbl: '10–19', sub: '−₹20', active: drop.participants >= 10 },
              { lbl: '20+', sub: 'Free', active: drop.participants >= 20 },
            ].map((tier) => (
              <div
                key={tier.lbl}
                className={`rounded-lg py-1.5 ${
                  tier.active ? 'bg-[#1BA672] text-white' : 'bg-[#F2F2F5] text-[#93959F]'
                }`}
              >
                <div>{tier.lbl}</div>
                <div className="font-mono">{tier.sub}</div>
              </div>
            ))}
          </div>

          {/* Join & Simulate +1 Controls */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.play('coupon');
                onJoinDrop(drop.id);
              }}
              className={`h-11 rounded-xl font-display font-extrabold text-[12px] flex items-center justify-center gap-1.5 ${
                drop.hasUserJoined
                  ? 'bg-[#1BA672]/15 text-[#1BA672] border border-[#1BA672]'
                  : 'bg-[#FC8019] text-white'
              }`}
            >
              {drop.hasUserJoined ? <CheckCircle2 className="w-4 h-4" /> : <Users className="w-4 h-4" />}
              {drop.hasUserJoined ? 'Joined Drop' : 'Join Drop'}
            </button>
            <button
              type="button"
              onClick={handleSimNext}
              className="h-11 rounded-xl bg-[#161616] text-white font-display font-extrabold text-[12px] flex items-center justify-center gap-1 active:scale-95"
            >
              <Plus className="w-4 h-4" /> Sim student joins
            </button>
          </div>

          <p className="text-[10px] text-[#686B78] mt-2 text-center">
            Benefit capped at actual delivery fee ({formatRupees(benefitPaise)} off ₹{drop.deliveryFeePaise / 100})
          </p>
        </div>

        {/* SIGNATURE EXPERIENCE: THE CAMPUS MOMENT Map Comparison */}
        <div className="bg-white rounded-[22px] p-4 border border-[#E9E9EB]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-display font-extrabold text-[14px] text-[#161616]">The Campus Moment</h3>
              <p className="text-[10px] text-[#686B78]">Schematic DTU map · {drop.participants} orders</p>
            </div>
            <div className="flex p-0.5 rounded-lg bg-[#F2F2F5] text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setCompareMode('individual')}
                className={`px-2 py-1 rounded-md ${compareMode === 'individual' ? 'bg-white text-[#FF5200] shadow-xs' : 'text-[#686B78]'}`}
              >
                Solo
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('consolidated')}
                className={`px-2 py-1 rounded-md ${compareMode === 'consolidated' ? 'bg-white text-[#1BA672] shadow-xs' : 'text-[#686B78]'}`}
              >
                Drop
              </button>
            </div>
          </div>

          {/* Schematic Campus Route SVG */}
          <svg viewBox="0 0 320 175" className="w-full h-[175px] rounded-xl bg-[#F4F6F9] border border-[#E9E9EB]">
            {/* Road grid */}
            <path d="M 0 132 L 320 132 M 85 0 L 85 175 M 215 0 L 215 175" stroke="#DFE3EA" strokeWidth="6" />

            {/* Campus Buildings */}
            <rect x="18" y="18" width="54" height="36" rx="6" fill="#E9ECF2" stroke="#C7CDD8" />
            <text x="45" y="40" fontSize="8" fontWeight="700" fill="#4A5060" textAnchor="middle">Hostel B</text>

            <rect x="108" y="18" width="84" height="42" rx="6" fill="#E9ECF2" stroke="#C7CDD8" />
            <text x="150" y="42" fontSize="8" fontWeight="700" fill="#4A5060" textAnchor="middle">Academic Block 3</text>

            <rect x="234" y="22" width="68" height="34" rx="6" fill="#E9ECF2" stroke="#C7CDD8" />
            <text x="268" y="42" fontSize="8" fontWeight="700" fill="#4A5060" textAnchor="middle">Library</text>

            {/* Restaurant Hub */}
            <rect x="115" y="140" width="90" height="24" rx="6" fill="#FFF2E7" stroke="#FC8019" strokeWidth="1.5" />
            <text x="160" y="155" fontSize="8" fontWeight="800" fill="#FF5200" textAnchor="middle">Gate 1 Kitchen Hub</text>

            {/* Routes */}
            {compareMode === 'individual' ? (
              <g stroke="#FF5200" strokeWidth="1.3" strokeDasharray="4 3" fill="none" opacity="0.72">
                {Array.from({ length: 12 }).map((_, i) => (
                  <path
                    key={i}
                    d={`M 160 140 Q ${40 + (i * 22) % 240} ${95 + (i % 3) * 10} ${25 + (i * 25) % 270} ${46 + (i % 4) * 12}`}
                    className="animate-route-dash"
                  />
                ))}
              </g>
            ) : (
              <g fill="none">
                <path
                  d="M 160 140 L 160 95 L 85 95 L 45 54"
                  stroke="#1BA672"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                  className="animate-route-dash"
                />
                <path
                  d="M 160 140 L 160 95 L 215 95 L 250 56"
                  stroke="#1BA672"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                  className="animate-route-dash"
                />
                {/* Collection point pulses */}
                <circle cx="85" cy="132" r="6" fill="#1BA672" />
                <circle cx="85" cy="132" r="10" stroke="#1BA672" strokeWidth="1.5" className="animate-pulse-ring" style={{ transformOrigin: '85px 132px' }} />
                <circle cx="215" cy="132" r="6" fill="#1BA672" />
              </g>
            )}
          </svg>

          {/* Derived Operational Impact */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#F2F2F5] p-2">
              <p className="text-[9px] text-[#686B78] font-bold">TRIPS</p>
              <p className="font-mono font-extrabold text-[13px] text-[#161616] tabular-nums">
                {compareMode === 'individual' ? consolidation.individualTrips : consolidation.consolidatedTrips}
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F2F5] p-2">
              <p className="text-[9px] text-[#686B78] font-bold">COST / ORDER</p>
              <p className="font-mono font-extrabold text-[13px] text-[#1BA672] tabular-nums">
                ₹{compareMode === 'individual' ? consolidation.individualCostPerOrder : consolidation.consolidatedCostPerOrder}
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F2F5] p-2">
              <p className="text-[9px] text-[#686B78] font-bold">RIDER UTIL.</p>
              <p className="font-mono font-extrabold text-[13px] text-[#161616] tabular-nums">
                {consolidation.riderUtilisationPct}%
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('cart')}
            className="mt-3 w-full h-11 rounded-xl bg-[#1BA672] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5"
          >
            <Zap className="w-4 h-4" /> Checkout with this Campus Drop
          </button>
        </div>

        {/* Squad Orders: Join Prompt with Countdown + Bill Split */}
        <div className="bg-white rounded-[22px] p-4 border border-[#E9E9EB] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold text-[#FC8019] flex items-center gap-1">
                <Timer className="w-3 h-3" /> Cut-off in{' '}
                <span className="font-mono tabular-nums">{squadMins}:{squadSecs}</span>
              </p>
              <h3 className="font-display font-extrabold text-[15px] text-[#161616] mt-0.5">
                Riya order kar rahi hai — join Squad?
              </h3>
              <p className="text-[11px] text-[#686B78]">
                Ramanujan Block B · Group reward unlocks at 6 friends
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#B45309] bg-[#FEF3C7] px-2 py-1 rounded-lg shrink-0">
              <Crown className="w-3 h-3" /> Captain
            </span>
          </div>

          {/* Interactive Bill Split (₹120 ÷ N) */}
          <div className="rounded-xl bg-[#F8F9FC] border border-[#E9E9EB] p-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-bold text-[#686B78]">Split delivery + shared sides (₹120)</p>
              <p className="font-mono font-extrabold text-[15px] text-[#161616] tabular-nums mt-0.5">
                ₹120 ÷ {splitMembers} = ₹{splitEach} each
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {[4, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSplitMembers(n)}
                  className={`w-8 h-8 rounded-lg font-mono font-bold text-[11px] border ${
                    splitMembers === n
                      ? 'border-[#FC8019] bg-[#FC8019] text-white'
                      : 'border-[#E9E9EB] bg-white text-[#161616]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Hostel Leaderboard */}
          <div>
            <p className="font-display font-bold text-[12.5px] text-[#161616] flex items-center gap-1.5 mb-2">
              <Trophy className="w-3.5 h-3.5 text-[#FC8019]" />
              Hostel Leaderboard (This week)
            </p>
            <div className="divide-y divide-[#F2F2F5]">
              {HOSTEL_LEADERBOARD.map((row) => (
                <div
                  key={row.hostel}
                  className={`py-2 flex items-center justify-between gap-2 text-[11.5px] ${
                    row.isUserHostel ? 'font-bold text-[#161616]' : 'text-[#4A5060]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-bold text-[#FC8019] w-4 tabular-nums">
                      #{row.rank}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate">{row.hostel}</p>
                      <p className="text-[10px] text-[#686B78] font-normal truncate">
                        Captain: {row.captain} · {row.ordersThisWeek} orders
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#1BA672] tabular-nums shrink-0">
                    ₹{row.savedRupees.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
