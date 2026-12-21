import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, List, Map, PartyPopper, Star, Users } from 'lucide-react';
import { Restaurant, ScreenId } from '../types';
import { evaluateRestaurantBreakFit, formatRupees } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { BottomSheet, SafeFoodImage, VegIcon } from './SharedUI';
import { PartyModeFlow } from './PartyModeFlow';
import { SwiggyTopTabs } from './SwiggyTopTabs';

interface BeyondGateScreenProps {
  restaurants: Restaurant[];
  bookedTables: Array<{ restaurantId: string; restaurantName: string; guests: number; slot: string; confirmedAt: string }>;
  onBack: () => void;
  onBookTable: (r: Restaurant, guests: number, slot: string) => void;
  initialPartyMode?: boolean;
  onPartyModeChange?: (open: boolean) => void;
  onAwardPoints?: (pts: number) => void;
  onNavigate?: (s: ScreenId) => void;
}

const CATEGORIES = ['All', 'Meals under ₹150', 'Walking distance', 'Between lectures', 'Cafés', 'Group hangouts', 'Late-night bites'];
const BREAK_OPTIONS = [20, 30, 45, 60, 90];

export const BeyondGateScreen: React.FC<BeyondGateScreenProps> = ({
  restaurants,
  bookedTables,
  onBack,
  onBookTable,
  initialPartyMode = false,
  onPartyModeChange,
  onAwardPoints,
  onNavigate,
}) => {
  const [view, setView] = useState<'list' | 'map'>('list');
  const [partyModeOpen, setPartyModeOpen] = useState<boolean>(initialPartyMode);
  const [category, setCategory] = useState('All');
  const [breakMinutes, setBreakMinutes] = useState<number>(45);
  const [bookingRest, setBookingRest] = useState<Restaurant | null>(null);
  const [guests, setGuests] = useState(4);
  const [slot, setSlot] = useState('1:15 PM');

  useEffect(() => {
    if (initialPartyMode) {
      setPartyModeOpen(true);
    }
  }, [initialPartyMode]);

  const setPartyOpen = (next: boolean) => {
    setPartyModeOpen(next);
    onPartyModeChange?.(next);
  };

  const filtered = restaurants.filter((r) =>
    category === 'All' ? true : r.categories.includes(category)
  );

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 pt-3 pb-2 border-b border-[#E9E9EB] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
              <ArrowLeft className="w-4 h-4 text-[#161616]" />
            </button>
            <div>
              <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Dineout · Beyond the Gate</h1>
              <p className="text-[11px] text-[#686B78]">Tables, breaks &amp; Party Mode</p>
            </div>
          </div>
          <div className="flex p-0.5 rounded-lg bg-[#F2F2F5]">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`p-1.5 rounded-md ${view === 'list' ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('map')}
              className={`p-1.5 rounded-md ${view === 'map' ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'}`}
              aria-label="Map view"
            >
              <Map className="w-4 h-4" />
            </button>
          </div>
        </div>
        {onNavigate && (
          <SwiggyTopTabs
            active="dineout"
            theme="dineout"
            instamartEtaLabel="14 mins"
            onSelect={(_tab, screen) => onNavigate(screen)}
          />
        )}
      </div>

      <div className="p-4 space-y-3.5">
        {partyModeOpen ? (
          <PartyModeFlow
            onExit={() => setPartyOpen(false)}
            onCompleteParty={(pts) => onAwardPoints?.(pts)}
          />
        ) : (
        <>
        {/* Party Mode Hero Toggle Card */}
        <button
          type="button"
          onClick={() => {
            audioEngine.play('coupon');
            setPartyOpen(true);
          }}
          className="w-full rounded-2xl bg-gradient-to-r from-[#022C22] via-[#064E3B] to-[#0B664A] p-4 text-left text-white border border-[#0eaf79]/45 shadow-sm flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#0eaf79] flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              <PartyPopper className="w-5 h-5 text-white" />
            </span>
            <div className="min-w-0">
              <p className="font-display font-extrabold text-[15px] leading-tight">
                Party Mode <span className="text-[11px] font-bold text-[#6EE7B7] ml-1">4–40 students</span>
              </p>
              <p className="text-[11px] text-white/85 mt-0.5 leading-snug">
                Fixed packages from ₹249/head, invite &amp; vote link, ₹50 deposit lock &amp; live bill split.
              </p>
            </div>
          </div>
          <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <ArrowRight className="w-4 h-4 text-[#6EE7B7]" />
          </span>
        </button>

        {/* Fit My Break Selector */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock className="w-4 h-4 text-[#0eaf79]" />
            <h2 className="font-display font-extrabold text-[13px] text-[#02060c]">
              Fit My Break — Time before next class?
            </h2>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {BREAK_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  audioEngine.play('tap');
                  setBreakMinutes(m);
                }}
                className={`py-2 rounded-xl text-[12px] font-mono font-bold tabular-nums border ${
                  breakMinutes === m
                    ? 'bg-[#0eaf79] border-[#0eaf79] text-white'
                    : 'bg-[#f0f0f5] border-[#e2e2e7] text-[#02060c]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#686B78] mt-2">
            Calculates outbound walk + prep + dining + return walk + 5m safety buffer.
          </p>
        </div>

        {/* Category Filter Scroller */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border ${
                category === c
                  ? 'bg-[#161616] border-[#161616] text-white'
                  : 'bg-white border-[#E9E9EB] text-[#686B78]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {bookedTables.length > 0 && (
          <div className="rounded-xl bg-[#F4FAF7] border border-[#1BA672]/30 px-3 py-2 text-[11px] text-[#1BA672] font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Table booked: {bookedTables[0].restaurantName} · {bookedTables[0].guests} guests at {bookedTables[0].slot} (Demo)
          </div>
        )}

        {view === 'map' ? (
          <div className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
            <svg viewBox="0 0 320 220" className="w-full h-[220px] rounded-xl bg-[#EEF2F6]">
              <path d="M 0 120 L 320 120 M 110 0 L 110 220" stroke="#D5DCE6" strokeWidth="8" />
              <rect x="20" y="25" width="75" height="75" rx="8" fill="#E0E6F0" />
              <text x="57" y="65" fontSize="9" fontWeight="800" fill="#4A5568" textAnchor="middle">DTU Campus</text>
              <circle cx="110" cy="120" r="6" fill="#3868D9" />
              <text x="110" y="140" fontSize="8" fontWeight="700" fill="#3868D9" textAnchor="middle">Main Gate</text>

              {filtered.map((r, i) => {
                const fit = evaluateRestaurantBreakFit(r, breakMinutes);
                const x = 150 + (i % 3) * 58;
                const y = 45 + Math.floor(i / 3) * 105;
                return (
                  <g key={r.id} onClick={() => setBookingRest(r)} className="cursor-pointer">
                    <circle cx={x} cy={y} r="13" fill={fit.fits ? '#1BA672' : '#93959F'} />
                    <text x={x} y={y + 3} fontSize="8" fontWeight="800" fill="#FFF" textAnchor="middle">
                      {r.walkTimeMin}m
                    </text>
                    <text x={x} y={y + 24} fontSize="7.5" fontWeight="700" fill="#161616" textAnchor="middle">
                      {r.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="text-[10px] text-[#686B78] mt-2 text-center">
              Green pins fit your {breakMinutes}m break · Tap a pin to reserve (simulated)
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => {
              const fit = evaluateRestaurantBreakFit(r, breakMinutes);
              return (
                <div key={r.id} className="bg-white rounded-2xl overflow-hidden border border-[#E9E9EB]">
                  <div className="relative h-[126px] bg-[#F2F2F5]">
                    <SafeFoodImage src={r.image} alt={r.name} />
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 to-transparent p-3 flex items-end justify-between">
                      <div>
                        <p className="font-display font-extrabold text-[15px] text-white leading-tight">{r.name}</p>
                        <p className="text-[11px] text-white/85">{r.cuisine}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-[#1BA672] text-white text-[11px] font-bold flex items-center gap-0.5 tabular-nums">
                        <Star className="w-3 h-3 fill-white" /> {r.rating}
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-[#161616] font-semibold">
                        <VegIcon isVeg={r.isVegOnly} />
                        {r.walkTimeMin}m walk · {formatRupees(r.costForOnePaise)}/person
                      </span>
                      <span className={`font-bold tabular-nums ${fit.fits ? 'text-[#1BA672]' : 'text-[#FF5200]'}`}>
                        {fit.fits ? `Fits (${fit.total}m)` : `Tight (${fit.total}m)`}
                      </span>
                    </div>

                    {/* Visual Time Breakdown */}
                    <div className="mt-2 h-2 rounded-full bg-[#F2F2F5] overflow-hidden flex">
                      <span style={{ width: `${(fit.outbound / Math.max(fit.total, 1)) * 100}%` }} className="bg-[#3868D9]" title="Outbound walk" />
                      <span style={{ width: `${(fit.prep / Math.max(fit.total, 1)) * 100}%` }} className="bg-[#FC8019]" title="Prep" />
                      <span style={{ width: `${(fit.dining / Math.max(fit.total, 1)) * 100}%` }} className="bg-[#1BA672]" title="Dining" />
                      <span style={{ width: `${(fit.returnWalk / Math.max(fit.total, 1)) * 100}%` }} className="bg-[#3868D9]/70" title="Return walk" />
                    </div>
                    <p className="text-[10px] text-[#686B78] mt-1 tabular-nums">
                      {fit.fits
                        ? `You can make it back with ${fit.marginMin}m spare (${fit.outbound}m walk + ${fit.prep}m prep + ${fit.dining}m dine + ${fit.returnWalk}m back + 5m buffer).`
                        : 'Insufficient time before next class — try a quicker spot or Campus Drop.'}
                    </p>

                    <div className="mt-2.5 pt-2.5 border-t border-[#F2F2F5] flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#FF5200] truncate pr-2">
                        {r.studentOffer || 'Student friendly'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.play('tap');
                          setBookingRest(r);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#161616] text-white font-display font-bold text-[11px] shrink-0"
                      >
                        Book table
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </>
        )}
      </div>

      {/* Simulated Table Booking Sheet */}
      <BottomSheet
        open={Boolean(bookingRest)}
        onClose={() => setBookingRest(null)}
        title={bookingRest ? `Book at ${bookingRest.name}` : 'Book table'}
      >
        {bookingRest && (
          <div className="space-y-4">
            <p className="text-[12px] text-[#686B78]">{bookingRest.address} · Open till {bookingRest.openUntil}</p>
            <div>
              <p className="text-[12px] font-bold text-[#161616] mb-1.5 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Group size
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[2, 4, 6, 8].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGuests(g)}
                    className={`py-2 rounded-xl border text-[12px] font-bold ${
                      guests === g ? 'border-[#FC8019] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#161616] mb-1.5">Preferred slot</p>
              <div className="grid grid-cols-3 gap-2">
                {['12:45 PM', '1:15 PM', '5:30 PM', '7:30 PM', '8:15 PM', '9:00 PM'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSlot(t)}
                    className={`py-2 rounded-xl border text-[11px] font-bold ${
                      slot === t ? 'border-[#1BA672] bg-[#F4FAF7] text-[#1BA672]' : 'border-[#E9E9EB]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.play('verify_success');
                onBookTable(bookingRest, guests, slot);
                setBookingRest(null);
              }}
              className="w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px]"
            >
              Confirm Simulated Table
            </button>
            <p className="text-[10px] text-[#93959F] text-center">No real reservation is created in demo mode.</p>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
