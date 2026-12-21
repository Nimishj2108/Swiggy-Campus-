import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AppState, LastCallBox, MenuCatalogItem, PersonaProfile, ScreenId } from '../types';
import { formatRupees, isItemAllowedForUser } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { BUDGET_UNDER_80_ITEMS, getRagMeta } from '../data/growthData';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface CampusAiScreenProps {
  state: AppState;
  persona: PersonaProfile;
  catalog: MenuCatalogItem[];
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onAddToCart: (item: MenuCatalogItem) => void;
  onSimulateLate: (orderTitle: string) => void;
}

interface RagMessage {
  id: string;
  role: 'user' | 'buddy';
  text: string;
  confidencePct?: number;
  isPromisePick?: boolean;
  sources?: Array<{ label: string; value: string }>;
  item?: MenuCatalogItem;
  lastCallBox?: LastCallBox;
  budgetList?: typeof BUDGET_UNDER_80_ITEMS;
  followUps?: string[];
  canSimulateLate?: boolean;
}

const SUGGESTED_PROMPTS = [
  'Best food for my 30-minute break?',
  'Safest option before 11:05?',
  'Cheapest dinner under ₹80?',
  'Mess is closed, what now?',
];

export const CampusAiScreen: React.FC<CampusAiScreenProps> = ({
  state,
  persona,
  catalog,
  onBack,
  onNavigate,
  onAddToCart,
  onSimulateLate,
}) => {
  const [input, setInput] = useState('');
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<RagMessage[]>(() => {
    const introItem = catalog.find((c) => c.id === 'brunch_south') || catalog[0];
    const introMeta = getRagMeta(introItem.id);
    return [
      {
        id: 'welcome',
        role: 'buddy',
        text: state.messOff
          ? `Mess-off mode is on! I’ve prioritised Promise Picks under your usual mess-meal budget. ${introItem.restaurantName} (${formatRupees(introItem.pricePaise)}) reaches ${persona.hostelOrArea.split(',')[0]} in ${introMeta.prepAndEtaMin} min.`
          : `Hey ${persona.name}! Ask me what fits your break, safest delivery before your next class, or meals under ₹80. I check live menus, 30-day timing history, and rider availability near DTU gate.`,
        confidencePct: state.messOff ? introMeta.confidencePct : undefined,
        isPromisePick: state.messOff ? introMeta.confidencePct >= 90 : undefined,
        sources: state.messOff
          ? [
              { label: 'Live menu', value: `${introItem.restaurantName} · in stock` },
              { label: 'On-time record (30d)', value: `${introMeta.onTimeSlotPct}% on time in this slot` },
              { label: 'Rider availability', value: introMeta.riderStatus },
              { label: 'Hygiene rating', value: introMeta.hygieneRating },
              { label: 'Budget & diet', value: `Max ${formatRupees(state.mealMaxPaise)} · ${state.diet}` },
            ]
          : undefined,
        item: state.messOff ? introItem : undefined,
        canSimulateLate: state.messOff,
        followUps: SUGGESTED_PROMPTS,
      },
    ];
  });

  const buildRagReply = (rawQuery: string): RagMessage => {
    const q = rawQuery.toLowerCase();
    const allowed = catalog.filter((c) => isItemAllowedForUser(c, state.diet, state.allergies));
    const safeItem = (id: string) =>
      allowed.find((c) => c.id === id) || catalog.find((c) => c.id === id) || allowed[0] || catalog[0];

    // 1. Cheapest dinner under ₹80 -> include live Last-Call Bento!
    if (q.includes('80') || q.includes('cheap') || q.includes('dinner') || q.includes('last') || q.includes('bento') || q.includes('month') || q.includes('budget')) {
      const topLc = (state.lastCallBoxes || []).find((b) => b.boxesLeft > 0) || state.lastCallBoxes[0];
      return {
        id: `b-${Date.now()}`,
        role: 'buddy',
        text: topLc
          ? `Last-Call Bento at ${topLc.restaurantName}, ₹${topLc.lastCallPriceRupees} (was ₹${topLc.regularPriceRupees}), cooked today, eat by ${topLc.eatBy}, ${topLc.boxesLeft} boxes left. Good food saved — want me to reserve one?`
          : 'Found 3 verified meals under ₹80 (food price). Mini Idli-Sambar (₹70) is your highest-reliability pick at 94% on time.',
        confidencePct: 94,
        isPromisePick: true,
        lastCallBox: topLc,
        budgetList: BUDGET_UNDER_80_ITEMS,
        canSimulateLate: true,
        sources: [
          { label: 'Live Last-Call listings', value: topLc ? `${topLc.restaurantName} · ${topLc.boxesLeft} boxes left` : '3 open kitchens' },
          { label: 'Restaurant hygiene rating', value: topLc ? `${topLc.hygieneRating} audit` : '4.4 – 4.7 / 5' },
          { label: 'Food safety tags', value: topLc ? `Cooked today · Eat by ${topLc.eatBy}` : 'Same-day batch' },
          { label: 'Your budget & diet', value: `${state.diet.toUpperCase()} filter · Under ₹80` },
        ],
        followUps: ['Safest option before 11:05?', 'Mess is closed, what now?'],
      };
    }

    // 2. Safest option before 11:05
    if (q.includes('11:05') || q.includes('safest') || q.includes('safe') || q.includes('guarantee')) {
      const pick = safeItem('brunch_south');
      const meta = getRagMeta(pick.id);
      return {
        id: `b-${Date.now()}`,
        role: 'buddy',
        text: `${pick.restaurantName} idli-vada box, ${formatRupees(pick.pricePaise)}. On time in ${meta.onTimeSlotPct}% of orders for this time slot this month. Promise Pick: if it is late, I will pay you.`,
        confidencePct: meta.confidencePct,
        isPromisePick: meta.confidencePct >= 90,
        item: pick,
        canSimulateLate: true,
        sources: [
          { label: 'Live menu', value: `${pick.name} · ${pick.prepTimeMin} min prep` },
          { label: '30-day timing record', value: `${meta.onTimeSlotPct}% on time (10:30–11:15 AM)` },
          { label: 'Rider availability', value: meta.riderStatus },
          { label: 'Hygiene rating', value: meta.hygieneRating },
          { label: 'Student budget & diet', value: `Fits ${state.diet} filter · ${formatRupees(pick.pricePaise)}` },
        ],
        followUps: ['Best food for my 30-minute break?', 'Cheapest dinner under ₹80?'],
      };
    }

    // 3. Mess closed / Mess-off mode -> include Last-Call Bento option too!
    if (q.includes('mess') || q.includes('closed') || q.includes('off')) {
      const pick = safeItem('chole_combo');
      const meta = getRagMeta(pick.id);
      const topLc = (state.lastCallBoxes || []).find((b) => b.boxesLeft > 0);
      return {
        id: `b-${Date.now()}`,
        role: 'buddy',
        text: topLc
          ? `Mess closed? Second Meal Plan is active. Best value right now: Last-Call Bento at ${topLc.restaurantName} for ₹${topLc.lastCallPriceRupees} (cooked today, eat by ${topLc.eatBy}, ${topLc.boxesLeft} boxes left). Also ready: ${pick.restaurantName} (${formatRupees(pick.pricePaise)}).`
          : `Mess closed? Second Meal Plan is active. Top budget Promise Pick: ${pick.restaurantName} (${formatRupees(pick.pricePaise)}, 0.2 km away). ${meta.confidencePct}% on-time confidence.`,
        confidencePct: meta.confidencePct,
        isPromisePick: meta.confidencePct >= 90,
        lastCallBox: topLc,
        item: pick,
        canSimulateLate: true,
        sources: [
          { label: 'Live Last-Call listings', value: topLc ? `${topLc.restaurantName} · ₹${topLc.lastCallPriceRupees}` : 'None active' },
          { label: 'Live menu', value: `${pick.name} · ready in ${pick.prepTimeMin} min` },
          { label: '30-day timing record', value: `${meta.onTimeSlotPct}% on time this month` },
          { label: 'Hygiene rating', value: meta.hygieneRating },
          { label: 'Budget & diet', value: `Under mess-meal cap · ${state.diet}` },
        ],
        followUps: ['Cheapest dinner under ₹80?', 'Safest option before 11:05?'],
      };
    }

    // 4. 30-minute break (or general time-fit query)
    const isTight = q.includes('15') || q.includes('20');
    const pick = isTight ? safeItem('chole_combo') : safeItem('brunch_paratha');
    const altPick = safeItem('hd_rajma_chawal');
    const useLowerConfidence = q.includes('biryani') || q.includes('paneer') || q.includes('rajma');
    const chosen = useLowerConfidence ? altPick : pick;
    const meta = getRagMeta(chosen.id);

    return {
      id: `b-${Date.now()}`,
      role: 'buddy',
      text:
        meta.confidencePct >= 90
          ? `Best pick for your ${state.selectedBreakMin}-min break: ${chosen.name} from ${chosen.restaurantName} (${formatRupees(chosen.pricePaise)}, ~${meta.prepAndEtaMin} min). Promise Pick: if this is late, we pay you.`
          : `Closest match is ${chosen.name} from ${chosen.restaurantName} (~${meta.prepAndEtaMin} min, ${meta.confidencePct}% confidence). Marked “Likely, not guaranteed” because lunch queues add ~4 min buffer.`,
      confidencePct: meta.confidencePct,
      isPromisePick: meta.confidencePct >= 90,
      item: chosen,
      canSimulateLate: true,
      sources: [
        { label: 'Live menu', value: `${chosen.name} · ${chosen.prepTimeMin} min kitchen prep` },
        { label: '30-day timing record', value: `${meta.onTimeSlotPct}% on time for this slot` },
        { label: 'Rider availability', value: meta.riderStatus },
        { label: 'Hygiene rating', value: meta.hygieneRating },
        { label: 'Student budget & diet', value: `Target ≤ ${formatRupees(state.mealMaxPaise)} · ${state.diet}` },
      ],
      followUps: ['Safest option before 11:05?', 'Cheapest dinner under ₹80?', 'Mess is closed, what now?'],
    };
  };

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    audioEngine.unlock();
    audioEngine.play('tap');
    setInput('');
    const userMsg: RagMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const buddyMsg = buildRagReply(trimmed);
    setMessages((prev) => [...prev, userMsg, buddyMsg]);
    setExpandedSources((prev) => ({ ...prev, [buddyMsg.id]: false }));
  };

  return (
    <div className="min-h-full h-full flex flex-col bg-[#F5F6F8] animate-screen-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <SwiggyBuddy mood="excited" size={38} showShadow={false} />
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-[15px] text-[#161616] truncate">
              Campus AI Buddy
            </h1>
            <p className="text-[10.5px] text-[#686B78] truncate">
              Live menu · 30-day timing · Rider checks
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSimulateLate('Dakshina Tiffin Co. · South Indian Breakfast Box')}
          className="px-2.5 py-1.5 rounded-lg border border-[#FC8019]/40 bg-[#FFF2E7] text-[#FF5200] text-[10.5px] font-bold whitespace-nowrap shrink-0"
        >
          Simulate late
        </button>
      </div>

      {/* Mess-off context banner */}
      {state.messOff && (
        <div className="bg-[#FFF2E7] border-b border-[#FC8019]/25 px-4 py-2 text-[11px] font-semibold text-[#C2410C] flex items-center justify-between gap-2 shrink-0">
          <span>Mess-off mode active · Leading with budget Promise Picks</span>
          <span className="font-mono text-[10px] font-bold tabular-nums">{state.campusPoints} pts</span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-6">
        {messages.map((m) => {
          const isOpen = Boolean(expandedSources[m.id]);
          return (
            <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-3 text-[12.5px] leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#161616] text-white'
                    : 'bg-white border border-[#E9E9EB] text-[#161616] shadow-xs'
                }`}
              >
                <p>{m.text}</p>

                {/* Confidence bar & Promise Pick status */}
                {m.role === 'buddy' && typeof m.confidencePct === 'number' && (
                  <div className="mt-3 pt-2.5 border-t border-[#F2F2F5] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                          m.isPromisePick ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {m.isPromisePick ? (
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {m.isPromisePick ? 'Promise Pick' : 'Likely, not guaranteed'}
                      </span>
                      <span className="font-mono text-[11px] font-bold tabular-nums text-[#161616]">
                        {m.confidencePct}% on-time
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F2F2F5] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${m.confidencePct}%`,
                          backgroundColor: m.isPromisePick ? '#1BA672' : '#D97706',
                        }}
                      />
                    </div>
                    <p className="text-[10.5px] text-[#686B78]">
                      {m.isPromisePick
                        ? 'If this is late, we pay you (50 pts, Skip-the-Fee Day, or streak bonus).'
                        : 'Confidence is below 90% right now — allow an extra 5 min buffer.'}
                    </p>
                  </div>
                )}

                {/* Sources Used expander */}
                {m.role === 'buddy' && m.sources && (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSources((prev) => ({ ...prev, [m.id]: !prev[m.id] }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3868D9]"
                    >
                      <span>Sources used ({m.sources.length})</span>
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {isOpen && (
                      <div className="mt-2 rounded-xl bg-[#F8F9FC] border border-[#E9E9EB] p-2.5 space-y-1.5 text-[10.5px]">
                        {m.sources.map((src) => (
                          <div key={src.label} className="flex items-start justify-between gap-2">
                            <span className="font-bold text-[#161616] shrink-0">{src.label}</span>
                            <span className="text-[#686B78] text-right">{src.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Last-Call Bento Reserve Card */}
              {m.lastCallBox && (
                <div className="w-full max-w-[92%] mt-2 rounded-2xl bg-[#16181F] text-white p-3 border border-[#FC8019]/50 flex items-center gap-2.5">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-white/10">
                    <SafeFoodImage src={m.lastCallBox.image} alt={m.lastCallBox.itemName} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-[#FDBA74] truncate">
                      Last-Call Bento · {m.lastCallBox.restaurantName}
                    </p>
                    <p className="font-display font-bold text-[12px] truncate">{m.lastCallBox.itemName}</p>
                    <p className="text-[10px] text-white/75 tabular-nums">
                      ₹{m.lastCallBox.lastCallPriceRupees} <span className="line-through opacity-60">₹{m.lastCallBox.regularPriceRupees}</span> · {m.lastCallBox.boxesLeft} left · Eat by {m.lastCallBox.eatBy}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('last-call')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FC8019] text-white font-display font-extrabold text-[11px] shrink-0"
                  >
                    Reserve
                  </button>
                </div>
              )}

              {/* Single Recommended Food Card */}
              {m.item && (
                <div className="w-full max-w-[92%] mt-2 bg-white rounded-2xl border border-[#E9E9EB] p-2.5 flex items-center gap-2.5">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#F2F2F5]">
                    <SafeFoodImage src={m.item.image} alt={m.item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <VegIcon isVeg={m.item.isVeg} />
                      <p className="font-display font-bold text-[12.5px] text-[#161616] truncate">{m.item.name}</p>
                    </div>
                    <p className="text-[10.5px] text-[#686B78] truncate">
                      {m.item.restaurantName} · {formatRupees(m.item.pricePaise)} · {m.item.prepTimeMin}m prep
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.play('food_pop');
                      onAddToCart(m.item!);
                      onNavigate('cart');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[11px] shrink-0"
                  >
                    ADD
                  </button>
                </div>
              )}

              {/* Budget Under ₹80 List */}
              {m.budgetList && (
                <div className="w-full max-w-[92%] mt-2 space-y-1.5">
                  {m.budgetList.map((b) => (
                    <div
                      key={b.id}
                      className="bg-white rounded-xl border border-[#E9E9EB] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <VegIcon isVeg={b.isVeg} />
                          <p className="font-display font-bold text-[12px] text-[#161616] truncate">{b.name}</p>
                        </div>
                        <p className="text-[10px] text-[#686B78] mt-0.5 tabular-nums">
                          {b.restaurantName} · {b.prepAndEtaMin}m · {b.confidencePct}% on time
                        </p>
                      </div>
                      <span className="font-mono font-extrabold text-[12.5px] text-[#161616] tabular-nums shrink-0">
                        ₹{b.priceRupees}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Simulate Late Delivery Trigger */}
              {m.canSimulateLate && (
                <button
                  type="button"
                  onClick={() =>
                    onSimulateLate(
                      m.item ? `${m.item.restaurantName} · ${m.item.name}` : 'Dakshina Tiffin Co. · Mini Idli-Sambar'
                    )
                  }
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF2E7] border border-[#FC8019]/35 text-[#FF5200] text-[11px] font-bold"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Simulate late delivery (Class-Ready Promise)
                </button>
              )}

              {/* Follow-up Prompts */}
              {m.followUps && (
                <div className="flex flex-wrap gap-1.5 mt-2 max-w-[95%]">
                  {m.followUps.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E9E9EB] hover:border-[#FC8019] text-[11px] font-semibold text-[#161616] transition-colors text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <p className="text-[10px] text-[#93959F] text-center pt-1 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" /> Simulated RAG demo using illustrative DTU campus data
        </p>
      </div>

      {/* Input row */}
      <div className="p-3 bg-white border-t border-[#E9E9EB] flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend(input);
          }}
          placeholder="Ask Buddy about breaks, safety, budget..."
          className="flex-1 h-11 rounded-xl bg-[#F2F2F5] px-3.5 text-[12.5px] text-[#161616] focus:outline-none focus:ring-2 focus:ring-[#FC8019]/40"
        />
        <button
          type="button"
          onClick={() => handleSend(input)}
          className="w-11 h-11 rounded-xl bg-[#FC8019] text-white flex items-center justify-center shrink-0 active:scale-95"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
