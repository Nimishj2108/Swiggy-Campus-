import React from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { ScreenId } from '../types';
import {
  AARAV_TIMELINE,
  GROWTH_PILLARS,
  PILOT_GUARDRAILS,
  PILOT_PLAN,
} from '../data/growthData';

interface GrowthStoryScreenProps {
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
}

export const GrowthStoryScreen: React.FC<GrowthStoryScreenProps> = ({
  onBack,
  onNavigate,
}) => {
  return (
    <div className="min-h-full bg-[#F5F6F8] pb-24 animate-screen-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4 text-[#161616]" />
        </button>
        <div>
          <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Growth Story</h1>
          <p className="text-[11px] text-[#686B78]">Campus+ Growth Engine · 4 pillars</p>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Hero */}
        <div className="rounded-[24px] bg-gradient-to-br from-[#FC8019] to-[#FF5200] p-5 text-white shadow-sm">
          <p className="text-[11px] font-bold text-white/90">Marketing &amp; Growth Framework</p>
          <h2 className="font-display font-extrabold text-[22px] leading-tight mt-1">
            Break · Buddy · Squad · Save
          </h2>
          <p className="text-[12.5px] text-white/90 mt-1.5 leading-relaxed">
            Built around one real campus moment: a 30-minute class gap when students need food they can trust before the bell rings.
          </p>
        </div>

        {/* 4 Pillars */}
        <section className="space-y-3">
          <h3 className="font-display font-extrabold text-[15px] text-[#161616]">
            The 4-Step Growth Engine
          </h3>
          {GROWTH_PILLARS.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="font-display font-extrabold text-[16px] text-[#161616]">
                  {p.step}. {p.name}
                </h4>
                <span className="text-[11px] font-bold text-[#FC8019]">{p.tagline}</span>
              </div>
              <p className="text-[12px] text-[#4A5060] leading-snug">
                <strong className="text-[#161616]">Pain:</strong> {p.painPoint}
              </p>
              <p className="text-[12px] text-[#4A5060] leading-snug">
                <strong className="text-[#161616]">Mechanic:</strong> {p.mechanic}
              </p>
              <div className="pt-2 border-t border-[#F2F2F5] flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-[#686B78] truncate">{p.copyExample}</span>
                <button
                  type="button"
                  onClick={() => onNavigate(p.targetScreen)}
                  className="text-[11px] font-extrabold text-[#FC8019] inline-flex items-center gap-0.5 shrink-0"
                >
                  Try <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* Aarav's 30 minutes vertical timeline */}
        <section className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
          <p className="text-[11px] font-bold text-[#FC8019]">Storybook</p>
          <h3 className="font-display font-extrabold text-[17px] text-[#161616] mt-0.5">
            Aarav&apos;s 30 Minutes (10:42 – 11:10)
          </h3>
          <p className="text-[11.5px] text-[#686B78] mt-1">
            Illustrative Hostel B journey connecting every touchpoint in one window.
          </p>

          <div className="mt-4 space-y-4">
            {AARAV_TIMELINE.map((step, idx) => (
              <div key={step.time} className="flex gap-3">
                <div className="flex flex-col items-center shrink-0 w-16">
                  <span className="font-mono text-[10.5px] font-bold text-[#161616] tabular-nums">
                    {step.time}
                  </span>
                  {idx < AARAV_TIMELINE.length - 1 && (
                    <span className="w-px flex-1 bg-[#E9E9EB] mt-1.5" />
                  )}
                </div>
                <div className="flex-1 min-w-0 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display font-bold text-[13px] text-[#161616]">
                      {step.title}
                    </h4>
                    <span className="text-[10px] font-bold text-[#686B78] shrink-0">
                      {step.tag}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#686B78] mt-0.5 leading-snug">
                    {step.detail}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(step.target)}
                    className="mt-1.5 text-[11px] font-bold text-[#FC8019] inline-flex items-center gap-0.5"
                  >
                    {step.actionLabel} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Zero Upfront Cost Card */}
        <section className="rounded-2xl bg-[#16181F] text-white p-4 space-y-2">
          <div className="flex items-center gap-2 text-[#6EE7B7] text-[11.5px] font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Why Swiggy pays nothing upfront</span>
          </div>
          <p className="text-[12.5px] text-white/90 leading-relaxed">
            Rewards are triggered only when a Promise Pick misses its time slot — or co-funded by partner restaurants.
          </p>
          <div className="rounded-xl bg-white/10 px-3.5 py-2.5 font-mono text-[12px] font-bold text-[#FDBA74] tabular-nums">
            6% late × ₹25 reward = ₹1.50 per promised order (assumption)
          </div>
          <p className="text-[10.5px] text-white/60">
            Illustrative unit-cost assumption to be validated during the 8-week campus pilot.
          </p>
        </section>

        {/* 8-week pilot & guardrails */}
        <section className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3">
          <h3 className="font-display font-extrabold text-[15px] text-[#161616]">
            8-Week Pilot &amp; Guardrails
          </h3>
          <div className="space-y-2">
            {PILOT_PLAN.map((row) => (
              <div key={row.phase} className="flex items-start gap-2.5 text-[12px]">
                <span className="font-mono font-bold text-[#FC8019] shrink-0 w-20 tabular-nums">
                  {row.phase}
                </span>
                <span className="text-[#4A5060] leading-snug">{row.focus}</span>
              </div>
            ))}
          </div>
          <div className="pt-2.5 border-t border-[#F2F2F5] space-y-1.5">
            {PILOT_GUARDRAILS.map((g) => (
              <p key={g.title} className="text-[11.5px] text-[#686B78] leading-snug">
                <strong className="text-[#161616]">{g.title}:</strong> {g.detail}
              </p>
            ))}
          </div>
        </section>

        <p className="text-[10px] text-[#93959F] text-center">
          All restaurants, timings, prices &amp; reward math are illustrative demo data.
        </p>
      </div>
    </div>
  );
};
