import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Ticket } from 'lucide-react';
import { AppState, MenuCatalogItem, PersonaProfile, ScreenId } from '../types';
import { formatRupees, isItemAllowedForUser } from '../lib/engine';
import { audioEngine, VOICE_LINES } from '../lib/audio';
import { ConfettiBurst, SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface MessEscapeScreenProps {
  state: AppState;
  persona: PersonaProfile;
  catalog: MenuCatalogItem[];
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onActivateTicket: (ticketId: string | null) => void;
  onAddToCart: (item: MenuCatalogItem) => void;
  onBuyMoreTickets?: () => void;
}

export const MessEscapeScreen: React.FC<MessEscapeScreenProps> = ({
  state,
  persona,
  catalog,
  onBack,
  onNavigate,
  onActivateTicket,
  onAddToCart,
  onBuyMoreTickets,
}) => {
  const [tearingId, setTearingId] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);

  const eligibleItems = catalog.filter(
    (c) => c.isEscapeEligible && isItemAllowedForUser(c, state.diet, state.allergies)
  );
  const activeTicket = state.escapeTickets.find((t) => t.id === state.activeTicketId);

  const handleActivate = (ticketId: string) => {
    audioEngine.unlock();
    if (state.activeTicketId === ticketId) {
      onActivateTicket(null);
      audioEngine.play('tap');
      return;
    }
    setTearingId(ticketId);
    audioEngine.play('ticket_tear');
    window.setTimeout(() => {
      setTearingId(null);
      onActivateTicket(ticketId);
      setConfetti(true);
      audioEngine.play('coupon');
      audioEngine.speak(VOICE_LINES.escape_activated[state.voiceSettings.language], 'jumping_out');
      window.setTimeout(() => setConfetti(false), 1600);
    }, 520);
  };

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in relative">
      <ConfettiBurst active={confetti} />

      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Mess Escape</h1>
            <p className="text-[11px] text-[#686B78]">Five meals a month. Your rules.</p>
          </div>
        </div>
        <span className="font-mono text-[12px] font-bold text-[#ff5200] tabular-nums">
          {persona.messVerified ? `${state.escapeTickets.filter((t) => t.status !== 'redeemed').length}/${state.escapeTickets.length} left` : 'Locked'}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {!persona.messVerified ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-[#E9E9EB]">
            <Lock className="w-8 h-8 text-[#93959F] mx-auto mb-2" />
            <h2 className="font-display font-extrabold text-[17px] text-[#161616]">
              Verified Mess Membership Required
            </h2>
            <p className="text-[12px] text-[#686B78] mt-1.5 leading-relaxed">
              Claim one of our 3 demo mess cards to unlock 5 monthly Escapes instantly. You still get Brunch Break (₹75 OFF), Community alerts, popular spots within 5 km &amp; Campus Drops!
            </p>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px]"
            >
              Verify Mess ID
            </button>
          </div>
        ) : (
          <>
            {/* Active Hero Banner */}
            <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] flex items-center gap-3">
              <SwiggyBuddy mood={activeTicket ? 'jumping_out' : 'protecting_tickets'} size={72} showShadow={false} />
              <div className="flex-1 min-w-0">
                <h2 className="font-display font-extrabold text-[16px] text-[#161616]">
                  {activeTicket ? 'Your lunch escape is ready!' : 'Tap a ticket to unlock 30% off'}
                </h2>
                <p className="text-[11px] text-[#686B78] mt-0.5 leading-snug">
                  Up to ₹50 off on orders ≥ ₹129. Ticket is only deducted after a completed order.
                </p>
                {activeTicket && (
                  <button
                    type="button"
                    onClick={() => onActivateTicket(null)}
                    className="mt-1.5 text-[11px] font-bold text-[#FF5200] underline"
                  >
                    Deactivate {activeTicket.ticketNumber}
                  </button>
                )}
              </div>
            </div>

            {/* 5 Perforated Orange Tickets */}
            <div className="space-y-2.5">
              {state.escapeTickets.map((t, i) => {
                const isActive = state.activeTicketId === t.id;
                const isRedeemed = t.status === 'redeemed';
                const isTearing = tearingId === t.id;

                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={isRedeemed}
                    onClick={() => handleActivate(t.id)}
                    className={`w-full relative overflow-hidden rounded-2xl flex items-stretch text-left transition-all ${
                      isTearing ? 'animate-ticket-tear' : ''
                    } ${
                      isRedeemed
                        ? 'bg-[#E9E9EB] text-[#93959F] cursor-not-allowed'
                        : isActive
                        ? 'bg-gradient-to-r from-[#1BA672] to-[#138A5E] text-white shadow-md ring-2 ring-[#1BA672]/30'
                        : 'bg-gradient-to-r from-[#FF5200] to-[#FC8019] text-white shadow-sm active:scale-[0.98]'
                    }`}
                  >
                    {/* Ticket semicircle cutouts */}
                    <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F2F2F5]" />
                    <span className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F2F2F5]" />

                    <div className="flex-1 pl-5 pr-3 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Ticket className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[10px] font-bold tracking-wider opacity-90">
                          {t.ticketNumber}
                        </span>
                      </div>
                      <p className="font-display font-extrabold text-[15px] mt-0.5">
                        30% OFF up to ₹50
                      </p>
                      <p className="text-[10px] opacity-90 mt-0.5">
                        {isRedeemed
                          ? `Redeemed · ${t.redeemedMeal || 'Completed order'}`
                          : 'Min subtotal ₹129 · Not stackable with BRUNCH75'}
                      </p>
                    </div>

                    <div className="w-[88px] border-l border-dashed border-white/45 flex flex-col items-center justify-center px-2 py-3 text-center">
                      {isRedeemed ? (
                        <span className="text-[10px] font-bold">USED</span>
                      ) : isActive ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 mb-0.5" />
                          <span className="text-[10px] font-extrabold">ACTIVE</span>
                        </>
                      ) : (
                        <>
                          <span className="font-display font-extrabold text-[12px]">#{i + 1}</span>
                          <span className="text-[10px] font-bold underline mt-0.5">ACTIVATE</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Paid Refill Pack: 5 more Mess Escape coupons at ₹149 */}
            <div className="rounded-2xl bg-gradient-to-r from-[#02060c] to-[#1e1a18] text-white p-4 flex items-center justify-between gap-3 border border-[#ff5200]/35">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#0eaf79]">Out of free monthly passes?</p>
                <p className="font-display font-extrabold text-[14px] leading-tight mt-0.5">
                  Buy 5 more Mess Escape cards · ₹149
                </p>
                <p className="text-[10.5px] text-white/70 mt-0.5">
                  Up to ₹250 savings value · Demo pack (no real charge)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('celebrate');
                  setConfetti(true);
                  onBuyMoreTickets?.();
                  window.setTimeout(() => setConfetti(false), 1400);
                }}
                className="px-3.5 py-2 rounded-[12px] bg-[#ff5200] hover:bg-[#e64a00] text-white font-display font-bold text-[12px] shrink-0"
              >
                Buy +5
              </button>
            </div>

            {/* Dynamic Discount Illustration Examples */}
            <div className="bg-white rounded-2xl p-3.5 border border-[#e2e2e7]">
              <h3 className="font-display font-bold text-[12px] text-[#02060c] mb-2">
                How your discount calculates
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { bill: '₹129', save: '−₹38.70' },
                  { bill: '₹149', save: '−₹44.70' },
                  { bill: '₹199', save: '−₹50 max' },
                ].map((ex) => (
                  <div key={ex.bill} className="rounded-xl bg-[#FFF2E7] p-2">
                    <p className="font-mono font-bold text-[12px] text-[#161616] tabular-nums">{ex.bill}</p>
                    <p className="font-mono font-extrabold text-[11px] text-[#FF5200] tabular-nums">{ex.save}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Eligible Meals */}
            <div>
              <h3 className="font-display font-extrabold text-[14px] text-[#161616] mb-2">
                Eligible campus meals
              </h3>
              <div className="space-y-2.5">
                {eligibleItems.slice(0, 5).map((item) => {
                  const meetsMin = item.pricePaise >= 12900;
                  const disc = meetsMin ? Math.min(5000, Math.round(item.pricePaise * 0.3)) : 0;
                  return (
                    <div key={item.id} className="bg-white rounded-2xl p-2.5 border border-[#E9E9EB] flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#F2F2F5]">
                        <SafeFoodImage src={item.image} alt={item.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <VegIcon isVeg={item.isVeg} />
                          <p className="font-display font-bold text-[13px] text-[#161616] truncate">{item.name}</p>
                        </div>
                        <p className="text-[11px] text-[#686B78] truncate">
                          {meetsMin
                            ? `With Escape: ${formatRupees(item.pricePaise - disc, true)}`
                            : `Add ${formatRupees(12900 - item.pricePaise)} more to apply Escape`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.play('food_pop');
                          onAddToCart(item);
                          onNavigate('cart');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FC8019] text-white font-display font-extrabold text-[11px] shrink-0"
                      >
                        ADD
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
