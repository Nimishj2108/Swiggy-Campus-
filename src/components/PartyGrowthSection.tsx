import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  PartyPopper,
  Repeat,
  Store,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { PARTY_GROWTH_KPIS } from '../data/partyModeData';

interface PartyGrowthSectionProps {
  onTryPartyMode?: () => void;
}

const LOOP_STEPS = [
  { id: 0, label: '1 Host', sub: 'Books Party Mode', icon: PartyPopper },
  { id: 1, label: 'Invites 7 Friends', sub: 'One link · Vote & RSVP', icon: UserPlus },
  { id: 2, label: 'Friends Try Dineout', sub: '₹50 lock + split bill', icon: Users },
  { id: 3, label: '1 Becomes Next Host', sub: 'Taps “Plan mine”', icon: Repeat },
];

export const PartyGrowthSection: React.FC<PartyGrowthSectionProps> = ({
  onTryPartyMode,
}) => {
  const [activeStep, setActiveStep] = useState(0);

  // Calculator sliders
  const [partiesPerMonth, setPartiesPerMonth] = useState(40);
  const [guestsPerParty, setGuestsPerParty] = useState(8);
  const [hostPct, setHostPct] = useState(12.5);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveStep((s) => (s + 1) % LOOP_STEPS.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  const guestVisits = Math.round(partiesPerMonth * guestsPerParty);
  const nextRoundParties = (partiesPerMonth * guestsPerParty * (hostPct / 100)).toFixed(1);

  return (
    <section className="space-y-5">
      {/* Animated Growth Loop */}
      <div className="rounded-[26px] bg-white border border-[#E9E9EB] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11.5px] font-bold text-[#FC8019]">Viral Referral Loop</p>
            <h3 className="font-display font-extrabold text-[22px] text-[#161616] mt-0.5">
              How one birthday fuels the next Dineout cohort
            </h3>
          </div>
          {onTryPartyMode && (
            <button
              type="button"
              onClick={onTryPartyMode}
              className="px-4 py-2 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-extrabold text-[12.5px] inline-flex items-center gap-1.5 shrink-0"
            >
              Try Party Mode <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
          {LOOP_STEPS.map((st, idx) => {
            const Icon = st.icon;
            const active = idx === activeStep;
            return (
              <div key={st.label} className="relative flex items-center gap-2">
                <motion.div
                  animate={{
                    scale: active ? 1.03 : 1,
                    borderColor: active ? '#FC8019' : '#E9E9EB',
                    backgroundColor: active ? '#FFF8F1' : '#F8F9FB',
                  }}
                  transition={{ duration: 0.35 }}
                  className="w-full rounded-2xl border p-4 space-y-1.5 h-full"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        active ? 'bg-[#FC8019] text-white' : 'bg-white text-[#FC8019] border border-[#E9E9EB]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#93959F]">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="font-display font-extrabold text-[15px] text-[#161616]">
                    {st.label}
                  </p>
                  <p className="text-[12px] text-[#686B78]">{st.sub}</p>
                </motion.div>
                {idx < LOOP_STEPS.length - 1 && (
                  <ArrowRight
                    className={`hidden lg:block w-4 h-4 shrink-0 transition-colors ${
                      active ? 'text-[#FC8019]' : 'text-[#CBD5E1]'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Who wins cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2">
          <div className="rounded-2xl bg-[#F8F9FB] border border-[#E9E9EB] p-4 space-y-1">
            <p className="font-display font-extrabold text-[14px] text-[#161616] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#FC8019]" /> Students win
            </p>
            <p className="text-[12.5px] text-[#4A5060] leading-snug">
              Easy planning from one link, upfront pricing, no deposit drama, and fair instant split.
            </p>
          </div>
          <div className="rounded-2xl bg-[#F8F9FB] border border-[#E9E9EB] p-4 space-y-1">
            <p className="font-display font-extrabold text-[14px] text-[#161616] flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#1BA672]" /> Restaurants win
            </p>
            <p className="text-[12.5px] text-[#4A5060] leading-snug">
              Predictable group bookings during quiet weekday hours with ₹50/head no-show protection.
            </p>
          </div>
          <div className="rounded-2xl bg-[#F8F9FB] border border-[#E9E9EB] p-4 space-y-1">
            <p className="font-display font-extrabold text-[14px] text-[#161616] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#3868D9]" /> Swiggy wins
            </p>
            <p className="text-[12.5px] text-[#4A5060] leading-snug">
              Low-CAC Dineout user acquisition, higher booking volume, and recurring group commissions.
            </p>
          </div>
        </div>
      </div>

      {/* Growth Calculator + KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-stretch">
        {/* Calculator */}
        <div className="rounded-[24px] bg-[#16181F] text-white p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-[#FDBA74]">Party Growth Calculator</p>
              <h4 className="font-display font-extrabold text-[19px]">
                Estimate monthly loop momentum
              </h4>
            </div>
            <span className="text-[10.5px] font-semibold text-white/65 border border-white/15 rounded-lg px-2 py-1">
              Illustrative assumption, not real Swiggy data
            </span>
          </div>

          <div className="space-y-3.5 text-[12px]">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-white/80">Parties per month</span>
                <span className="font-mono font-bold text-[#FDBA74] tabular-nums">{partiesPerMonth}</span>
              </div>
              <input
                type="range"
                min={10}
                max={200}
                step={5}
                value={partiesPerMonth}
                onChange={(e) => setPartiesPerMonth(Number(e.target.value))}
                className="w-full accent-[#FC8019]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-white/80">Guests per party</span>
                <span className="font-mono font-bold text-[#FDBA74] tabular-nums">{guestsPerParty}</span>
              </div>
              <input
                type="range"
                min={4}
                max={30}
                step={1}
                value={guestsPerParty}
                onChange={(e) => setGuestsPerParty(Number(e.target.value))}
                className="w-full accent-[#FC8019]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-white/80">% of guests who later host</span>
                <span className="font-mono font-bold text-[#6EE7B7] tabular-nums">{hostPct}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                step={0.5}
                value={hostPct}
                onChange={(e) => setHostPct(Number(e.target.value))}
                className="w-full accent-[#1BA672]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
              <p className="text-[11px] text-white/70">Guest visits / month</p>
              <p className="font-mono font-extrabold text-[24px] text-white tabular-nums mt-0.5">
                {guestVisits.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
              <p className="text-[11px] text-white/70">Next-round parties</p>
              <p className="font-mono font-extrabold text-[24px] text-[#6EE7B7] tabular-nums mt-0.5">
                {nextRoundParties}
              </p>
              <p className="text-[10px] text-white/55 font-mono mt-0.5">
                {partiesPerMonth} × {guestsPerParty} × {hostPct}%
              </p>
            </div>
          </div>
        </div>

        {/* KPIs to Track */}
        <div className="rounded-[24px] bg-white border border-[#E9E9EB] p-6 space-y-3.5">
          <h4 className="font-display font-extrabold text-[18px] text-[#161616] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#FC8019]" /> KPIs to track
          </h4>
          <div className="divide-y divide-[#F2F2F5]">
            {PARTY_GROWTH_KPIS.map((k) => (
              <div key={k.label} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <span className="font-display font-bold text-[13px] text-[#161616] shrink-0">
                  {k.label}
                </span>
                <span className="text-[11.5px] text-[#686B78] text-right">
                  {k.detail}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10.5px] text-[#93959F] pt-1">
            Concept demo metrics only · No live analytics or real Swiggy bookings are recorded.
          </p>
        </div>
      </div>
    </section>
  );
};
