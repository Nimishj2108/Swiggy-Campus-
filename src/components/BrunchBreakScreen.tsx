import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, ShieldCheck, Sunrise } from 'lucide-react';
import { AppState, MenuCatalogItem, ScreenId } from '../types';
import { formatClock, formatRupees, getBrunchCountdownText, isBrunchWindowOpen } from '../lib/engine';
import { audioEngine, VOICE_LINES } from '../lib/audio';
import { getRagMeta } from '../data/growthData';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface BrunchBreakScreenProps {
  state: AppState;
  catalog: MenuCatalogItem[];
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onSetClock: (hour: number, minute: number) => void;
  onSetBrunchUsed: (used: number) => void;
  onApplyBrunchAndAdd: (item: MenuCatalogItem) => void;
  onSelectBreakMin?: (mins: 15 | 30 | 45 | 60) => void;
  onSimulateLate?: (orderTitle: string) => void;
}

export const BrunchBreakScreen: React.FC<BrunchBreakScreenProps> = ({
  state,
  catalog,
  onBack,
  onNavigate,
  onSetClock,
  onSetBrunchUsed,
  onApplyBrunchAndAdd,
  onSelectBreakMin,
  onSimulateLate,
}) => {
  const [maxBudgetRupees, setMaxBudgetRupees] = useState<60 | 100 | 150 | 200>(200);
  const [pureVegOnly, setPureVegOnly] = useState(state.diet === 'veg');

  const isOpen = isBrunchWindowOpen(state.demoHour, state.demoMinute);
  const exhausted = state.brunchWeeklyUsed >= 2;
  const eligible = isOpen && !exhausted;
  const breakMin = state.selectedBreakMin || 30;

  const baseItems = catalog.filter((c) => c.isBrunchEligible || c.category === 'escape' || c.pricePaise <= 16000);
  const filteredItems = baseItems.filter((item) => {
    const rag = getRagMeta(item.id);
    const effPaise = eligible && item.isBrunchEligible ? Math.max(0, item.pricePaise - 7500) : item.pricePaise;
    const fitsBudget = effPaise <= maxBudgetRupees * 100;
    const fitsVeg = !pureVegOnly || item.isVeg;
    const fitsTime = rag.prepAndEtaMin <= breakMin + 5;
    return fitsBudget && fitsVeg && fitsTime;
  });
  const displayItems = filteredItems.length > 0 ? filteredItems : baseItems.slice(0, 4);

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Brunch Break</h1>
            <p className="text-[11px] text-[#686B78]">10 AM – 12 PM · All audiences · Within 5 km</p>
          </div>
        </div>
        <span className="font-mono text-[11px] font-bold text-[#3868D9] tabular-nums">
          {formatClock(state.demoHour, state.demoMinute)}
        </span>
      </div>

      {/* Sunrise Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#FF8C3B] via-[#FC8019] to-[#FFD166] px-4 pt-5 pb-4 text-white">
        <div className="flex items-center justify-between gap-2 relative z-10">
          <div className="max-w-[65%]">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-white/95">
              <Sunrise className="w-4 h-4" />
              <span>{getBrunchCountdownText(state.demoHour, state.demoMinute)}</span>
            </div>
            <h2 className="font-display text-[21px] font-extrabold leading-tight mt-1">
              Missed breakfast? Make it brunch.
            </h2>
            <p className="text-[12px] text-white/95 mt-1 font-medium">
              Flat ₹75 off orders ≥ ₹149 with <span className="font-mono font-extrabold">BRUNCH75</span> · 5 km only for low delivery fees
            </p>
          </div>
          <SwiggyBuddy
            mood={eligible ? 'waking' : exhausted ? 'sleeping' : 'checking_time'}
            size={84}
            showShadow={false}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.speak(
              VOICE_LINES.brunch_offer[state.voiceSettings.language],
              'excited'
            );
          }}
          className="mt-2 text-[11px] font-bold underline underline-offset-2 text-white/95"
        >
          Hear Buddy announce offer
        </button>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Interactive Demonstration Clock Selector */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
          <p className="font-display font-bold text-[12px] text-[#161616] flex items-center gap-1.5 mb-2">
            <Clock className="w-3.5 h-3.5 text-[#3868D9]" />
            Demo Clock (Test brunch states)
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: '9:15 AM (Before)', h: 9, m: 15, used: 0 },
              { label: '10:30 AM (Live)', h: 10, m: 30, used: 0 },
              { label: '1:10 PM (Closed)', h: 13, m: 10, used: 0 },
              { label: '2/2 Exhausted', h: 10, m: 45, used: 2 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  audioEngine.play('calendar');
                  onSetClock(opt.h, opt.m);
                  onSetBrunchUsed(opt.used);
                }}
                className="px-2.5 py-2 rounded-xl border border-[#E9E9EB] bg-[#F8F9FC] text-[11px] font-bold text-[#161616] hover:border-[#3868D9] active:scale-95"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Break Bites Interactive Filters */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-extrabold text-[13px] text-[#161616]">
              Class mein kitna time hai?
            </p>
            <button
              type="button"
              onClick={() => setPureVegOnly((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-bold ${
                pureVegOnly
                  ? 'border-[#1BA672] bg-[#E8F7F0] text-[#15803D]'
                  : 'border-[#E9E9EB] bg-[#F8F8FA] text-[#686B78]'
              }`}
            >
              {pureVegOnly ? 'Pure Veg: ON' : 'All Diets'}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {([15, 30, 45, 60] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => onSelectBreakMin?.(min)}
                className={`py-2 rounded-xl border text-[11.5px] font-extrabold tabular-nums ${
                  breakMin === min
                    ? 'border-[#FC8019] bg-[#FC8019] text-white'
                    : 'border-[#E9E9EB] bg-[#F8F9FC] text-[#161616]'
                }`}
              >
                {min} min
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10.5px] font-bold text-[#686B78] shrink-0 mr-1">Budget:</span>
            {([60, 100, 150, 200] as const).map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setMaxBudgetRupees(amt)}
                className={`flex-1 py-1.5 rounded-lg border text-[10.5px] font-bold tabular-nums ${
                  maxBudgetRupees === amt
                    ? 'border-[#161616] bg-[#161616] text-white'
                    : 'border-[#E9E9EB] bg-white text-[#686B78]'
                }`}
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>

        {/* Eligibility Banner */}
        <div
          className={`rounded-2xl p-3 border flex items-start gap-2.5 text-[12px] ${
            eligible
              ? 'bg-[#F4FAF7] border-[#1BA672]/30 text-[#1BA672]'
              : 'bg-white border-[#E9E9EB] text-[#686B78]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              {exhausted
                ? 'Both weekly redemptions used (2/2).'
                : !isOpen
                ? 'Brunch Break opens 10:00 AM – 12:00 PM.'
                : `Eligible! ${2 - state.brunchWeeklyUsed} of 2 weekly redemptions remaining.`}
            </p>
            <p className="text-[11px] opacity-85 mt-0.5">
              Promise Pick requires ≥90% 30-day on-time confidence. Demo data only.
            </p>
          </div>
        </div>

        {/* Brunch & Break Bites Meals with Promise Pick Badges */}
        <div className="space-y-3">
          {filteredItems.length === 0 && (
            <p className="text-[11px] text-[#686B78] px-1">
              No exact match for {breakMin} min / ₹{maxBudgetRupees}. Showing closest quick options:
            </p>
          )}
          {displayItems.map((item) => {
            const rag = getRagMeta(item.id);
            const isPromise = rag.confidencePct >= 90;
            const effPrice = eligible && item.isBrunchEligible ? Math.max(0, item.pricePaise - 7500) : item.pricePaise;
            return (
              <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-[#E9E9EB]">
                <div className="flex gap-3 p-3">
                  <div className="w-[92px] h-[92px] rounded-xl overflow-hidden shrink-0 bg-[#F2F2F5]">
                    <SafeFoodImage src={item.image} alt={item.name} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <VegIcon isVeg={item.isVeg} />
                      <h3 className="font-display font-bold text-[13.5px] text-[#161616] truncate">{item.name}</h3>
                    </div>
                    <p className="text-[10.5px] text-[#686B78] truncate">
                      {item.restaurantName} · ~{rag.prepAndEtaMin}m ETA · {rag.confidencePct}% on-time
                    </p>
                    <div
                      className={`mt-1 inline-flex items-center gap-1 text-[10.5px] font-extrabold ${
                        isPromise ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {isPromise ? (
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate">
                        {isPromise ? 'Promise Pick · If late, we pay you' : 'Likely, not guaranteed'}
                      </span>
                    </div>
                    <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="font-mono font-extrabold text-[15px] text-[#161616]">
                          {formatRupees(effPrice)}
                        </span>
                        {eligible && item.isBrunchEligible && (
                          <span className="text-[11px] text-[#93959F] line-through">
                            {formatRupees(item.pricePaise)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.play('coupon');
                          onApplyBrunchAndAdd(item);
                          onNavigate('cart');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[11px] active:scale-95 shrink-0"
                      >
                        {eligible && item.isBrunchEligible ? 'APPLY & ADD' : 'ADD'}
                      </button>
                    </div>
                  </div>
                </div>
                {isPromise && onSimulateLate && (
                  <button
                    type="button"
                    onClick={() => onSimulateLate(`${item.restaurantName} · ${item.name}`)}
                    className="w-full px-3 py-2 border-t border-[#F2F2F5] bg-[#FAFBFC] text-[10.5px] font-bold text-[#FF5200] text-left hover:bg-[#FFF6EE] transition-colors"
                  >
                    Simulate late delivery on this Promise Pick →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
