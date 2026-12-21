import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ScreenId } from '../types';
import {
  GROWTH_PILLARS,
  PILOT_GUARDRAILS,
  PILOT_PLAN,
} from '../data/growthData';
import { AaravStoryPlayer } from './AaravStoryPlayer';
import { PromiseRewardType } from './PromiseMissedSheet';
import { LastCallBuddyPopup } from './LastCallBuddyPopup';
import { RiyaPartyStoryPlayer } from './RiyaPartyStoryPlayer';
import { PartyGrowthSection } from './PartyGrowthSection';
import { FOOD_IMAGES } from '../data/campusData';

interface GrowthStoryPageProps {
  onOpenStudentScreen: (screen: ScreenId) => void;
  onOpenOpsCentre: () => void;
  onSimulateLate: () => void;
  onClaimReward?: (reward: PromiseRewardType) => void;
  onBackToApp: () => void;
  onTryPartyMode?: () => void;
  onAwardPoints?: (pts: number) => void;
}

const CHANNEL_MATRIX = [
  {
    channel: 'Push Notification',
    timing: 'Max 2 / day · Quiet during exams',
    copy: '“30-min gap before your 11:10 AM lab. 3 Promise Picks reach Hostel B before 11:05.”',
    target: 'nudge-lab' as ScreenId,
    targetLabel: 'Test in Nudge Lab',
  },
  {
    channel: 'In-App Popups',
    timing: 'Break gap / Squad cutoff / Cart',
    copy: '“Riya order kar rahi hai — join before 8:08 PM and pay ₹20 split (₹120 ÷ 6).”',
    target: 'campus-drops' as ScreenId,
    targetLabel: 'Open Squad Drops',
  },
  {
    channel: 'Campus AI Buddy (RAG)',
    timing: 'On demand · Floating entry',
    copy: '“Udupi / Dakshina idli-vada, ₹90. 94% on time this month. Late hua to hum pay karenge.”',
    target: 'campus-ai' as ScreenId,
    targetLabel: 'Chat with Buddy',
  },
  {
    channel: 'Campus+ Hub & Wallet',
    timing: 'Post-order · Month-end · Wrapped',
    copy: '“You saved ₹1,240 this semester — share your Campus+ Savings Card.”',
    target: 'profile' as ScreenId,
    targetLabel: 'Open Campus+ Hub',
  },
];

const NOTIFICATION_CALENDAR = [
  { window: '10:00 – 10:45 AM', trigger: 'Class gap / Brunch Break', rule: 'Push #1 (silent on exams)' },
  { window: '12:45 – 1:10 PM', trigger: 'Lunch Drop cutoff (17/20)', rule: 'Push #2 (batch reminder)' },
  { window: '7:40 PM (if closed)', trigger: 'Mess-Off Mode backup', rule: 'Replaces Push #2 when mess is off' },
  { window: '11:30 PM (exam week)', trigger: 'Quiet study drop', rule: 'No sound · No vibration' },
];

const PILOT_KPIS = [
  { label: 'Promise Pick Hit Rate', target: '≥ 92%', note: 'Orders arriving within promised slot' },
  { label: 'Repeat Without Promo', target: '≥ 38%', note: 'Students reordering post-week 4' },
  { label: 'Squad / Drop Share', target: '≥ 45%', note: 'Orders batched at campus gates' },
  { label: 'Contingent Cost / Order', target: '≤ ₹1.50', note: 'Assumption: 6% late × ₹25 avg reward' },
];

export const GrowthStoryPage: React.FC<GrowthStoryPageProps> = ({
  onOpenStudentScreen,
  onOpenOpsCentre,
  onSimulateLate,
  onClaimReward,
  onBackToApp,
  onTryPartyMode,
  onAwardPoints,
}) => {
  const handleTryParty = () => {
    if (onTryPartyMode) onTryPartyMode();
    else onOpenStudentScreen('beyond-gate');
  };
  const pillarIcons = [Tag, Sparkles, Users, TrendingUp];

  return (
    <div className="flex-1 w-full bg-[#F5F6F8] overflow-y-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 space-y-10 pb-16">
        {/* Top back link + Hero */}
        <section className="space-y-4">
          <button
            type="button"
            onClick={onBackToApp}
            className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#686B78] hover:text-[#161616] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Student App
          </button>

          <div className="rounded-[28px] bg-gradient-to-br from-[#FC8019] via-[#F97316] to-[#FF5200] text-white p-7 sm:p-10 shadow-sm flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-[12px] font-bold text-white/90">
                Swiggy Campus+ Growth Engine · Complete Framework &amp; Storybook
              </p>
              <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] leading-[1.1] tracking-tight text-balance">
                Break. Buddy. Squad. Save.
              </h1>
              <p className="text-[14.5px] sm:text-[16px] text-white/95 leading-relaxed max-w-[60ch]">
                How Campus+ owns the 30-minute class gap with trusted ETAs, contingent rewards, squad fee splits, and transparent semester savings — with zero upfront subsidy cost.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenStudentScreen('campus-ai')}
                className="px-4 py-2.5 rounded-xl bg-white text-[#FF5200] font-display font-extrabold text-[13px] inline-flex items-center gap-1.5 hover:bg-[#FFF5EC] transition-colors"
              >
                <MessageSquare className="w-4 h-4" /> Try Campus AI
              </button>
              <button
                type="button"
                onClick={() => onOpenStudentScreen('nudge-lab')}
                className="px-4 py-2.5 rounded-xl bg-[#161616]/90 text-white font-display font-extrabold text-[13px] inline-flex items-center gap-1.5 hover:bg-[#161616] transition-colors"
              >
                <Bell className="w-4 h-4" /> Open Nudge Lab
              </button>
            </div>
          </div>
        </section>

        {/* 1. Four Pillars Grid */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-[22px] text-[#161616]">
                1. The 4-Step Growth Engine
              </h2>
              <p className="text-[13px] text-[#686B78]">
                Every pillar solves one specific student friction point and links directly to a live screen.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GROWTH_PILLARS.map((p, idx) => {
              const Icon = pillarIcons[idx] || Tag;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E9E9EB] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-[#FFF2E7] text-[#FC8019] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <h3 className="font-display font-extrabold text-[17px] text-[#161616] leading-tight">
                            {p.step}. {p.name}
                          </h3>
                          <p className="text-[11.5px] font-bold text-[#FC8019]">{p.tagline}</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#686B78] hidden sm:inline">
                        {p.channel}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#4A5060] leading-relaxed">
                      <strong className="text-[#161616]">Student pain:</strong> {p.painPoint}
                    </p>
                    <p className="text-[13px] text-[#4A5060] leading-relaxed">
                      <strong className="text-[#161616]">Mechanic:</strong> {p.mechanic}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F2F2F5] flex items-center justify-between gap-3">
                    <span className="text-[11.5px] text-[#686B78] italic truncate">
                      {p.copyExample}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenStudentScreen(p.targetScreen)}
                      className="text-[12px] font-extrabold text-[#FC8019] inline-flex items-center gap-1 shrink-0 hover:underline"
                    >
                      Try live <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 1B. Module A — Last-Call Bento Chapter (after Save pillar) */}
        <section className="rounded-[26px] bg-white border border-[#E9E9EB] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11.5px] font-bold text-[#FC8019]">New Chapter · Under Save Pillar</p>
              <h2 className="font-display font-extrabold text-[24px] sm:text-[28px] text-[#161616] leading-tight">
                Last-Call Bento: good food saved, not wasted
              </h2>
              <p className="text-[13.5px] text-[#4A5060] leading-relaxed">
                After peak hours, partner kitchens list a limited count of same-day-cooked portions at closing time. Separate from main menus, so brand value and regular prices stay untouched.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenStudentScreen('last-call')}
              className="px-4 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-extrabold text-[12.5px] inline-flex items-center gap-1.5 shrink-0"
            >
              Open Last-Call Bento <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3-Column: Student View | 4-Step Flow | Restaurant View + Buddy Spotlight */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {/* Left: Student View */}
            <div className="rounded-2xl bg-[#F8F9FB] border border-[#E9E9EB] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-[#FC8019]">Student View</p>
                <h3 className="font-display font-extrabold text-[15.5px] text-[#161616]">
                  Same-day dinner for ₹59
                </h3>
                <p className="text-[12.5px] text-[#4A5060] leading-snug">
                  Clear <strong>Cooked today</strong> and <strong>Eat by 10:30 PM</strong> tags, audited hygiene rating, and pickup code or Squad-batched Hostel B delivery.
                </p>
              </div>
              <div className="rounded-xl bg-white border border-[#E9E9EB] p-3 flex items-center justify-between text-[12px] tabular-nums">
                <span className="text-[#686B78]">Illustrative price</span>
                <span>
                  <span className="line-through text-[#93959F] mr-1.5 font-mono">₹150</span>
                  <strong className="font-mono text-[#15803D] text-[15px]">₹59</strong>
                </span>
              </div>
            </div>

            {/* Centre: 4-Step Flow */}
            <div className="rounded-2xl bg-[#FFF8F1] border border-[#FC8019]/30 p-4 space-y-2.5">
              <p className="text-[11px] font-bold text-[#FF5200]">4-Step Marketplace Flow</p>
              <ol className="space-y-2 text-[12.5px] text-[#161616]">
                <li className="flex gap-2"><span className="font-mono font-bold text-[#FC8019]">01</span><span>Restaurant lists surplus at closing time</span></li>
                <li className="flex gap-2"><span className="font-mono font-bold text-[#FC8019]">02</span><span>Campus AI matches it to student budget</span></li>
                <li className="flex gap-2"><span className="font-mono font-bold text-[#FC8019]">03</span><span>Student reserves &amp; pays in the app</span></li>
                <li className="flex gap-2"><span className="font-mono font-bold text-[#FC8019]">04</span><span>Pickup code or Squad hostel-gate drop</span></li>
              </ol>
            </div>

            {/* Right: Restaurant View */}
            <div className="rounded-2xl bg-[#F8F9FB] border border-[#E9E9EB] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-[#1BA672]">Restaurant View</p>
                <h3 className="font-display font-extrabold text-[15.5px] text-[#161616]">
                  Why restaurants say yes
                </h3>
                <p className="text-[12.5px] text-[#4A5060] leading-snug">
                  Listed separately from the main menu with a <strong>40% price floor</strong> so brand image and regular prices are protected — solving the hesitation seen with some Japanese businesses.
                </p>
              </div>
              <p className="text-[11px] font-semibold text-[#15803D]">
                Recovers food cost · Less waste · Main menu untouched
              </p>
            </div>
          </div>

          {/* Buddy Pop-Out Spotlight Showcase + Research Evidence */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6 items-center pt-2">
            <div className="rounded-[24px] bg-gradient-to-br from-[#16181F] to-[#26170F] p-5 flex justify-center">
              <LastCallBuddyPopup
                open
                inline
                box={{
                  id: 'lc_growth_preview',
                  restaurantName: 'Udupi Corner',
                  itemName: 'Idli-Vada & Sambar Bento Box',
                  description: 'Fresh evening batch · good food saved.',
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
            </div>

            <div className="space-y-4">
              {/* Highlighted Primary Research Line */}
              <div className="rounded-2xl bg-[#E8F7F0] border border-[#1BA672]/35 p-4">
                <p className="text-[11px] font-bold text-[#15803D]">Primary Research Signal</p>
                <p className="font-display font-extrabold text-[17px] text-[#161616] mt-0.5 leading-snug">
                  Acceptable to students, based on the primary research we have done: <span className="text-[#15803D]">60% of students surveyed</span> would buy Last-Call Bento.
                </p>
              </div>

              {/* Three Benefit Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
                <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] p-3">
                  <p className="font-display font-extrabold text-[#161616]">Student</p>
                  <p className="text-[#686B78] mt-0.5">Cheaper same-day meal under ₹80</p>
                </div>
                <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] p-3">
                  <p className="font-display font-extrabold text-[#161616]">Restaurant</p>
                  <p className="text-[#686B78] mt-0.5">Recovers cost, less waste, main menu safe</p>
                </div>
                <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] p-3">
                  <p className="font-display font-extrabold text-[#161616]">Swiggy</p>
                  <p className="text-[#686B78] mt-0.5">No upfront cost, off-peak riders</p>
                </div>
              </div>

              {/* Japan Inspiration Caption */}
              <p className="text-[11.5px] text-[#686B78] leading-relaxed">
                <strong className="text-[#161616]">Inspired by Japan&apos;s bento model:</strong> Tabete launched in 2018 to sell end-of-day surplus at a discount, and reported about 1.32 million registered users as of July 2026 (FN News, Oct 2026).
              </p>
            </div>
          </div>
        </section>

        {/* 2. Aarav's 30 Minutes — Interactive Cinematic Story Mode Player */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11.5px] font-bold text-[#FC8019]">Interactive Storybook Mode</p>
              <h2 className="font-display font-extrabold text-[22px] text-[#161616] mt-0.5">
                2. Aarav&apos;s 30 Minutes (10:42 AM – 11:10 AM)
              </h2>
              <p className="text-[13px] text-[#686B78] mt-1 max-w-[65ch]">
                Play Aarav&apos;s narrated journey step-by-step from a missed breakfast push at Hostel B to claiming an instant late-delivery reward — or jump straight to any timestamp.
              </p>
            </div>
            <button
              type="button"
              onClick={onSimulateLate}
              className="px-4 py-2 rounded-xl bg-[#FFF2E7] border border-[#FC8019]/40 text-[#FF5200] font-display font-extrabold text-[12px] shrink-0"
            >
              Open Reward Sheet
            </button>
          </div>

          <AaravStoryPlayer
            onOpenStudentScreen={onOpenStudentScreen}
            onClaimReward={onClaimReward}
            onSimulateLate={onSimulateLate}
          />
        </section>

        {/* 2B. Riya's Birthday — Party Mode Story & Viral Growth Visual */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11.5px] font-bold text-[#FC8019]">New Story Chapter · Dineout Party Mode</p>
              <h2 className="font-display font-extrabold text-[22px] text-[#161616] mt-0.5">
                Riya&apos;s Birthday: one plan, eight students
              </h2>
              <p className="text-[13px] text-[#686B78] mt-1 max-w-[65ch]">
                Eight scenes showing how one link, ₹50 mock deposits, QR check-in, and exact bill splitting turn one birthday into the next campus booking.
              </p>
            </div>
            <button
              type="button"
              onClick={handleTryParty}
              className="px-4 py-2 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[12px] inline-flex items-center gap-1.5 shrink-0"
            >
              Try Party Mode <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <RiyaPartyStoryPlayer
            onTryPartyMode={handleTryParty}
            onClaimPartyPoints={onAwardPoints}
          />

          <PartyGrowthSection onTryPartyMode={handleTryParty} />
        </section>

        {/* 3. Channel Plan & Notification Calendar */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-stretch">
          <div className="bg-white rounded-[24px] border border-[#E9E9EB] p-6 space-y-4">
            <h2 className="font-display font-extrabold text-[19px] text-[#161616]">
              3. Channel Plan &amp; Copy Examples
            </h2>
            <div className="divide-y divide-[#F2F2F5]">
              {CHANNEL_MATRIX.map((row) => (
                <div key={row.channel} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-display font-bold text-[13.5px] text-[#161616]">
                      {row.channel} <span className="text-[11px] font-normal text-[#686B78]">· {row.timing}</span>
                    </p>
                    <p className="text-[12px] text-[#4A5060] leading-snug">{row.copy}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenStudentScreen(row.target)}
                    className="text-[11.5px] font-bold text-[#FC8019] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                  >
                    {row.targetLabel} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-[#E9E9EB] p-6 space-y-4">
            <h2 className="font-display font-extrabold text-[19px] text-[#161616] flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[#FC8019]" />
              Notification Calendar
            </h2>
            <div className="space-y-3">
              {NOTIFICATION_CALENDAR.map((slot) => (
                <div key={slot.window} className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] p-3">
                  <p className="font-mono text-[11px] font-bold text-[#FC8019] tabular-nums">
                    {slot.window}
                  </p>
                  <p className="font-display font-bold text-[13px] text-[#161616] mt-0.5">
                    {slot.trigger}
                  </p>
                  <p className="text-[11px] text-[#686B78]">{slot.rule}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Zero Upfront Cost Economics */}
        <section className="rounded-[24px] bg-[#16181F] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-[#6EE7B7] text-[12px] font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Why Swiggy pays nothing upfront</span>
            </div>
            <h2 className="font-display font-extrabold text-[22px] leading-tight">
              Contingent rewards only fire when a promise fails — or restaurants co-fund them.
            </h2>
            <p className="text-[13.5px] text-white/80 leading-relaxed">
              Instead of burning flat coupons on every order, Class-Ready Promise locks the Promise Pick badge behind a ≥ 90% 30-day slot reliability threshold.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 shrink-0 space-y-2 lg:min-w-[330px]">
            <p className="text-[11px] font-semibold text-white/70">Illustrative unit-cost formula</p>
            <p className="font-mono font-extrabold text-[17px] text-[#FDBA74] tabular-nums">
              6% late × ₹25 reward = ₹1.50
            </p>
            <p className="text-[11.5px] text-white/75">
              per promised order (assumption — validated in 8-week pilot)
            </p>
            <button
              type="button"
              onClick={onOpenOpsCentre}
              className="mt-1 inline-flex items-center gap-1 text-[12px] font-bold text-[#6EE7B7] hover:underline"
            >
              Inspect full unit economics <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* 5. 8-Week Pilot, KPIs & Guardrails */}
        <section className="space-y-4">
          <h2 className="font-display font-extrabold text-[22px] text-[#161616]">
            5. 8-Week Pilot Plan, KPIs &amp; Guardrails
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PILOT_KPIS.map((k) => (
              <div key={k.label} className="bg-white rounded-2xl border border-[#E9E9EB] p-4">
                <p className="font-mono font-extrabold text-[22px] text-[#FC8019] tabular-nums">
                  {k.target}
                </p>
                <p className="font-display font-bold text-[13px] text-[#161616] mt-0.5">
                  {k.label}
                </p>
                <p className="text-[11px] text-[#686B78] mt-1">{k.note}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-[#E9E9EB] p-5 space-y-3">
              <h3 className="font-display font-extrabold text-[15px] text-[#161616]">
                Rollout Schedule (DTU Pilot)
              </h3>
              {PILOT_PLAN.map((row) => (
                <div key={row.phase} className="flex items-start gap-3 text-[12.5px]">
                  <span className="font-mono font-bold text-[#FC8019] shrink-0 w-24 tabular-nums">
                    {row.phase}
                  </span>
                  <span className="text-[#4A5060] leading-snug">{row.focus}</span>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl border border-[#E9E9EB] p-5 space-y-3">
              <h3 className="font-display font-extrabold text-[15px] text-[#161616]">
                Safety &amp; Trust Guardrails
              </h3>
              {PILOT_GUARDRAILS.map((g) => (
                <div key={g.title} className="flex items-start gap-2.5 text-[12.5px]">
                  <CheckCircle2 className="w-4 h-4 text-[#1BA672] shrink-0 mt-0.5" />
                  <p className="text-[#4A5060] leading-snug">
                    <strong className="text-[#161616]">{g.title}:</strong> {g.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA & Disclaimer */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#E2E4EA]">
          <p className="text-[11.5px] text-[#686B78]">
            All restaurants, prices, timings, and reward percentages are illustrative demo data.
          </p>
          <button
            type="button"
            onClick={onBackToApp}
            className="px-4 py-2 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[12.5px] inline-flex items-center gap-1.5"
          >
            <Smartphone className="w-4 h-4" /> Explore Student App
          </button>
        </div>
      </div>
    </div>
  );
};
