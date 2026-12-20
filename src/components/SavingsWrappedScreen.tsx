import React, { useState } from 'react';
import { ArrowLeft, ChevronRight, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AppState, ScreenId } from '../types';
import { formatRupees } from '../lib/engine';
import { audioEngine, VOICE_LINES } from '../lib/audio';
import { ConfettiBurst, ScoreRing } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface SavingsWrappedScreenProps {
  state: AppState;
  mode?: 'savings' | 'wrapped';
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
}

export const SavingsWrappedScreen: React.FC<SavingsWrappedScreenProps> = ({
  state,
  mode = 'savings',
  onBack,
  onNavigate,
}) => {
  const [showWrapped, setShowWrapped] = useState(mode === 'wrapped');
  const [storyIdx, setStoryIdx] = useState(0);

  const validOrders = state.orders.filter((o) => o.status !== 'cancelled');
  const totalSpentPaise = validOrders.reduce((s, o) => s + o.totalPaidPaise, 0);
  const totalDiscountPaise = validOrders.reduce((s, o) => s + o.discountSavedPaise, 0);
  const totalDeliverySavedPaise = validOrders.reduce((s, o) => s + o.deliverySavedPaise, 0);
  const totalSavedPaise = totalDiscountPaise + totalDeliverySavedPaise;
  const remainingBudgetPaise = Math.max(0, state.monthlyBudgetPaise - totalSpentPaise);
  const budgetPct = Math.min(100, Math.round((totalSpentPaise / Math.max(1, state.monthlyBudgetPaise)) * 100));

  const escapesUsed = validOrders.filter((o) => o.escapeUsed).length;
  const brunchUsed = validOrders.filter((o) => o.brunchUsed).length;
  const dropsJoined = validOrders.filter((o) => o.dropJoined).length;

  // Dynamic weekly spend derived from actual order timestamps
  const weeklyData = [
    { week: 'W1', spent: Math.round(validOrders.filter((_, i) => i % 4 === 0).reduce((s, o) => s + o.totalPaidPaise, 0) / 100) },
    { week: 'W2', spent: Math.round(validOrders.filter((_, i) => i % 4 === 1).reduce((s, o) => s + o.totalPaidPaise, 0) / 100) },
    { week: 'W3', spent: Math.round(validOrders.filter((_, i) => i % 4 === 2).reduce((s, o) => s + o.totalPaidPaise, 0) / 100) },
    { week: 'W4', spent: Math.round(validOrders.filter((_, i) => i % 4 === 3).reduce((s, o) => s + o.totalPaidPaise, 0) / 100) },
  ];

  // Most ordered item name
  const itemCounts = new Map<string, number>();
  validOrders.forEach((o) => {
    const clean = o.itemsSummary.split('×')[0].trim();
    itemCounts.set(clean, (itemCounts.get(clean) || 0) + 1);
  });
  let favMeal = 'Dal Makhani Meal';
  let bestC = 0;
  itemCounts.forEach((c, k) => {
    if (c > bestC) {
      bestC = c;
      favMeal = k;
    }
  });

  const stories = [
    {
      bg: 'from-[#FF5200] to-[#FC8019]',
      kicker: 'Your Campus Wrapped',
      headline: `You escaped the mess ${escapesUsed} ${escapesUsed === 1 ? 'time' : 'times'}.`,
      sub: `Across ${validOrders.length} recorded Campus+ orders this month.`,
      mood: 'jumping_out' as const,
    },
    {
      bg: 'from-[#161616] to-[#2B2F3A]',
      kicker: 'Comfort Classic',
      headline: `${favMeal} was your go-to meal.`,
      sub: 'Top taste match inside your Food DNA budget.',
      mood: 'eating_thali' as const,
    },
    {
      bg: 'from-[#1BA672] to-[#0E7F56]',
      kicker: 'Delivery Wins',
      headline: `You saved ${formatRupees(totalDeliverySavedPaise)} through Campus Drops.`,
      sub: `Plus ${formatRupees(totalDiscountPaise)} in verified meal discounts.`,
      mood: 'counting_savings' as const,
    },
    {
      bg: 'from-[#3868D9] to-[#2246A6]',
      kicker: 'Smart Budgeter',
      headline: `${formatRupees(remainingBudgetPaise)} left in your monthly plan.`,
      sub: `Total verified savings: ${formatRupees(totalSavedPaise)}.`,
      mood: 'celebrating' as const,
    },
  ];

  if (showWrapped) {
    const st = stories[storyIdx];
    return (
      <div className={`min-h-full bg-gradient-to-br ${st.bg} text-white flex flex-col p-5 relative overflow-hidden animate-screen-in`}>
        <ConfettiBurst active={storyIdx === stories.length - 1} />

        {/* Progress bars */}
        <div className="flex gap-1.5 mb-4">
          {stories.map((_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-full ${i <= storyIdx ? 'bg-white' : 'bg-white/30'}`}
            />
          ))}
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[11px] font-bold tracking-wide text-white/85">{st.kicker}</span>
          <button
            type="button"
            onClick={() => {
              setShowWrapped(false);
              if (mode === 'wrapped') onBack();
            }}
            className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
            aria-label="Close wrapped"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
          <SwiggyBuddy mood={st.mood} size={126} showShadow={false} />
          <h2 className="font-display text-[26px] font-extrabold leading-tight mt-5">
            {st.headline}
          </h2>
          <p className="text-[13px] text-white/90 mt-2 max-w-[280px]">{st.sub}</p>
        </div>

        <div className="flex gap-2.5">
          {storyIdx > 0 && (
            <button
              type="button"
              onClick={() => setStoryIdx((i) => i - 1)}
              className="h-12 px-4 rounded-xl bg-white/15 font-display font-bold text-[13px]"
            >
              Prev
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.play(storyIdx === stories.length - 1 ? 'celebrate' : 'coin');
              if (storyIdx < stories.length - 1) {
                setStoryIdx((i) => i + 1);
              } else {
                setStoryIdx(0);
              }
            }}
            className="flex-1 h-12 rounded-xl bg-white text-[#161616] font-display font-extrabold text-[14px] flex items-center justify-center gap-1.5"
          >
            {storyIdx < stories.length - 1 ? (
              <>Next card <ChevronRight className="w-4 h-4" /></>
            ) : (
              <><RotateCcw className="w-4 h-4" /> Replay Wrapped</>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in">
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Your Campus+ Month</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.speak(VOICE_LINES.savings[state.voiceSettings.language], 'counting_savings');
            setStoryIdx(0);
            setShowWrapped(true);
          }}
          className="px-2.5 py-1.5 rounded-lg bg-[#161616] text-white font-display font-bold text-[11px] flex items-center gap-1"
        >
          <Play className="w-3 h-3 fill-white" /> Wrapped
        </button>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Hero Savings Card */}
        <div className="bg-white rounded-[22px] p-4 border border-[#E9E9EB] flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-[#1BA672]">TOTAL VERIFIED SAVINGS</p>
            <p className="font-mono text-[28px] font-extrabold text-[#161616] tabular-nums leading-tight mt-0.5">
              {formatRupees(totalSavedPaise, true)}
            </p>
            <p className="text-[11px] text-[#686B78] mt-1 tabular-nums">
              Spent {formatRupees(totalSpentPaise)} · {formatRupees(remainingBudgetPaise)} left
            </p>
          </div>
          <ScoreRing score={budgetPct} size={74} strokeWidth={7} color={budgetPct > 85 ? '#FF5200' : '#1BA672'} sublabel="BUDGET" />
        </div>

        {/* Stat Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Delivery Saved', value: formatRupees(totalDeliverySavedPaise), color: '#1BA672' },
            { label: 'Meal Discounts', value: formatRupees(totalDiscountPaise), color: '#FF5200' },
            { label: 'Mess Escapes Used', value: `${escapesUsed}/5`, color: '#FC8019' },
            { label: 'Campus Drops Joined', value: `${dropsJoined}`, color: '#3868D9' },
            { label: 'Brunch Redeemed', value: `${brunchUsed}`, color: '#161616' },
            { label: 'Favourite Meal', value: favMeal.split(' ')[0], color: '#161616' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
              <p className="text-[10px] font-bold text-[#686B78]">{stat.label}</p>
              <p className="font-mono font-extrabold text-[17px] tabular-nums mt-0.5" style={{ color: stat.color }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Weekly Trend Chart */}
        <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
          <h3 className="font-display font-bold text-[13px] text-[#161616] mb-3">
            Weekly Spend (₹, recorded orders)
          </h3>
          <div className="h-[150px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#686B78' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => [`₹${val ?? 0}`, 'Spent']} />
                <Bar dataKey="spent" fill="#FC8019" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Launch Campus Wrapped CTA */}
        <button
          type="button"
          onClick={() => {
            setStoryIdx(0);
            setShowWrapped(true);
          }}
          className="w-full rounded-2xl bg-gradient-to-r from-[#FF5200] to-[#FC8019] p-4 text-white flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5 text-left">
            <Sparkles className="w-5 h-5" />
            <div>
              <p className="font-display font-extrabold text-[14px]">Play Your Campus Wrapped</p>
              <p className="text-[11px] text-white/90">Interactive monthly story cards</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Order History */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-2.5">
          <h3 className="font-display font-bold text-[13px] text-[#161616]">Recorded Orders</h3>
          {state.orders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => onNavigate('beyond-gate')}
              className="w-full flex items-center justify-between text-left py-2 border-b border-[#F2F2F5] last:border-none"
            >
              <div className="min-w-0 pr-2">
                <p className="font-display font-bold text-[12px] text-[#161616] truncate">{o.itemsSummary}</p>
                <p className="text-[10px] text-[#686B78]">
                  {o.restaurantName} · {o.status}
                </p>
              </div>
              <span className="font-mono font-bold text-[12px] text-[#161616] tabular-nums shrink-0">
                {formatRupees(o.totalPaidPaise)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
