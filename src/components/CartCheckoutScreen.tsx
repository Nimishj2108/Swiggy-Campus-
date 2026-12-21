import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Tag, Ticket, Users, AlertCircle } from 'lucide-react';
import { AppState, MenuCatalogItem, PersonaProfile, ScreenId } from '../types';
import { calculateCheckoutTotals, formatRupees, isBrunchWindowOpen } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { SafeFoodImage, VegIcon } from './SharedUI';

interface CartCheckoutScreenProps {
  state: AppState;
  persona: PersonaProfile;
  catalog: MenuCatalogItem[];
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onAddToCart: (item: MenuCatalogItem) => void;
  onToggleTicket: (ticketId: string | null) => void;
  onToggleBrunchCoupon: (active: boolean) => void;
  onSelectDrop: (dropId: string | null) => void;
  onPlaceOrder: (paymentMethod: string) => void;
}

export const CartCheckoutScreen: React.FC<CartCheckoutScreenProps> = ({
  state,
  persona,
  catalog,
  onBack,
  onNavigate,
  onUpdateQty,
  onAddToCart,
  onToggleTicket,
  onToggleBrunchCoupon,
  onSelectDrop,
  onPlaceOrder,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Swiggy Money' | 'Card'>('UPI');
  const [instructions, setInstructions] = useState('Leave at Bay A rack');

  const selectedDrop = state.selectedDropId
    ? state.campusDrops.find((d) => d.id === state.selectedDropId) || null
    : null;
  const brunchOpen = isBrunchWindowOpen(state.demoHour, state.demoMinute);

  const totals = calculateCheckoutTotals({
    cart: state.cart,
    activeTicketId: state.activeTicketId,
    messVerified: persona.messVerified,
    brunchCouponActive: state.brunchCouponActive,
    brunchWeeklyUsed: state.brunchWeeklyUsed,
    isBrunchOpen: brunchOpen,
    selectedDrop,
  });

  const skipFeeActive = Boolean(state.freeDeliveryUntil);
  const netDeliveryBeforeSkip = Math.max(0, totals.deliveryChargePaise - totals.campusDropBenefitPaise);
  const skipFeeCreditPaise = skipFeeActive ? netDeliveryBeforeSkip : 0;
  const adjustedFinalPayablePaise = Math.max(0, totals.finalPayablePaise - skipFeeCreditPaise);
  const adjustedSavingsPaise = totals.totalSavingsPaise + skipFeeCreditPaise;

  const firstAvailableTicket = state.escapeTickets.find((t) => t.status !== 'redeemed');

  const addOnItem = catalog.find((c) => c.id === 'hd_rajma_chawal' || c.id === 'pa_paneer_lababdar');

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-28 animate-screen-in">
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center gap-2.5">
        <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
          <ArrowLeft className="w-4 h-4 text-[#161616]" />
        </button>
        <div>
          <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Cart & Checkout</h1>
          <p className="text-[11px] text-[#686B78] truncate max-w-[260px]">{state.deliveryAddress}</p>
        </div>
      </div>

      {state.cart.length === 0 ? (
        <div className="p-8 text-center">
          <ShoppingBag className="w-10 h-10 text-[#93959F] mx-auto mb-3" />
          <h2 className="font-display font-extrabold text-[17px] text-[#161616]">Your cart is empty</h2>
          <p className="text-[12px] text-[#686B78] mt-1">Explore Punjabi Angithi, Haldiram&apos;s or grab a Brunch combo within 5 km.</p>
          <button
            type="button"
            onClick={() => onNavigate('beyond-gate')}
            className="mt-4 px-5 py-2.5 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px]"
          >
            Browse Within 5 km
          </button>
        </div>
      ) : (
        <div className="p-4 space-y-3">
          {/* Deal Stacker Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-[#FFF2E7] to-[#FFF9F2] border border-[#FC8019]/35 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-extrabold text-[13px] text-[#161616] flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#FC8019]" />
                Deal Stacker · Save up to ₹50+
              </span>
              {state.monthEndMode && (
                <span className="text-[10px] font-bold text-[#3868D9]">Month-end Mode</span>
              )}
            </div>
            <p className="text-[11px] text-[#4A5060] leading-snug">
              Best valid mix: <strong className="text-[#161616]">1 meal pass</strong> (Mess Escape <em>or</em> BRUNCH75) + <strong className="text-[#161616]">Campus Drop / Skip-the-Fee</strong> delivery waiver.
            </p>
            <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#686B78]">
              <span>Escape &amp; Brunch don&apos;t stack · Delivery waivers do</span>
              <span className="font-mono font-bold text-[#1BA672] tabular-nums">
                Saving {formatRupees(adjustedSavingsPaise)}
              </span>
            </div>
          </div>

          {/* Items Card */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-3">
            {state.cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#F2F2F5]">
                  <SafeFoodImage src={item.image} alt={item.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <VegIcon isVeg={item.isVeg} />
                    <p className="font-display font-bold text-[13px] text-[#161616] truncate">{item.name}</p>
                  </div>
                  <p className="text-[10px] text-[#686B78] truncate">
                    {item.customSummary || item.restaurantName}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 border border-[#E9E9EB] rounded-lg px-1.5 py-1 bg-[#F8F8FA]">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.play('tap');
                      onUpdateQty(item.id, -1);
                    }}
                    className="p-0.5 text-[#1BA672]"
                    aria-label="Decrease"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono font-bold text-[12px] min-w-[16px] text-center tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.play('tap');
                      onUpdateQty(item.id, 1);
                    }}
                    className="p-0.5 text-[#1BA672]"
                    aria-label="Increase"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="font-mono font-bold text-[12px] text-[#161616] tabular-nums w-12 text-right">
                  {formatRupees(item.pricePaise * item.quantity)}
                </span>
              </div>
            ))}

            {totals.foodSubtotalPaise < 12900 && addOnItem && (
              <div className="pt-2.5 border-t border-[#F2F2F5] flex items-center justify-between text-[11px]">
                <span className="text-[#686B78]">
                  Need {formatRupees(12900 - totals.foodSubtotalPaise)} more for Mess Escape?
                </span>
                <button
                  type="button"
                  onClick={() => onAddToCart(addOnItem)}
                  className="font-bold text-[#FC8019]"
                >
                  + Add {addOnItem.name}
                </button>
              </div>
            )}
          </div>

          {/* Campus Drop Toggle */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1BA672]" />
                <div>
                  <p className="font-display font-bold text-[13px] text-[#161616]">Campus Drop Delivery</p>
                  <p className="text-[11px] text-[#686B78]">
                    {selectedDrop
                      ? `${selectedDrop.windowLabel} · ${selectedDrop.participants}/20 joined`
                      : 'Switch to Drop to save up to ₹25 delivery'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('tap');
                  onSelectDrop(selectedDrop ? null : state.campusDrops[0].id);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold ${
                  selectedDrop ? 'bg-[#1BA672] text-white' : 'border border-[#1BA672] text-[#1BA672]'
                }`}
              >
                {selectedDrop ? 'Applied' : 'Enable'}
              </button>
            </div>
          </div>

          {/* Offers & Benefits (Non-stacking between Escape & Brunch) */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-2.5">
            <h3 className="font-display font-bold text-[13px] text-[#161616]">Offers & Campus+ Benefits</h3>

            {/* Mess Escape Toggle */}
            <button
              type="button"
              disabled={!persona.messVerified || !firstAvailableTicket}
              onClick={() => {
                if (!firstAvailableTicket) return;
                audioEngine.play('coupon');
                if (state.activeTicketId) {
                  onToggleTicket(null);
                } else {
                  onToggleBrunchCoupon(false);
                  onToggleTicket(firstAvailableTicket.id);
                }
              }}
              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between ${
                state.activeTicketId
                  ? 'border-[#FF5200] bg-[#FFF2E7]'
                  : !persona.messVerified
                  ? 'border-[#E9E9EB] bg-[#F8F8FA] opacity-60'
                  : 'border-[#E9E9EB]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#FF5200]" />
                <div>
                  <p className="font-display font-bold text-[12px] text-[#161616]">
                    Mess Escape · 30% up to ₹50
                  </p>
                  <p className="text-[10px] text-[#686B78]">
                    {persona.messVerified ? 'Min ₹129 · Stacks with Campus Drop' : 'Requires verified mess'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-extrabold text-[#FF5200]">
                {state.activeTicketId ? 'REMOVE' : 'APPLY'}
              </span>
            </button>

            {/* BRUNCH75 Toggle */}
            <button
              type="button"
              onClick={() => {
                audioEngine.play('coupon');
                if (state.brunchCouponActive) {
                  onToggleBrunchCoupon(false);
                } else {
                  onToggleTicket(null);
                  onToggleBrunchCoupon(true);
                }
              }}
              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between ${
                state.brunchCouponActive ? 'border-[#3868D9] bg-[#F2F5FC]' : 'border-[#E9E9EB]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#3868D9]" />
                <div>
                  <p className="font-display font-bold text-[12px] text-[#161616]">
                    BRUNCH75 · Flat ₹75 OFF
                  </p>
                  <p className="text-[10px] text-[#686B78]">
                    Min ₹149 · 10 AM – 12 PM · {2 - state.brunchWeeklyUsed} left
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-extrabold text-[#3868D9]">
                {state.brunchCouponActive ? 'REMOVE' : 'APPLY'}
              </span>
            </button>

            {totals.blockReason && (
              <p className="text-[11px] text-[#FF5200] font-semibold flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {totals.blockReason}
              </p>
            )}
          </div>

          {/* Delivery Note */}
          <div className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
            <label className="text-[11px] font-bold text-[#686B78] block mb-1">Delivery Instructions</label>
            <input
              type="text"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full text-[12px] text-[#161616] focus:outline-none"
            />
          </div>

          {/* Exact Integer-Paise Bill Details */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-2 text-[12px]">
            <h3 className="font-display font-bold text-[13px] text-[#161616] mb-1">Bill Details</h3>

            <div className="flex justify-between">
              <span className="text-[#686B78]">Food subtotal</span>
              <span className="font-mono tabular-nums text-[#161616]">{formatRupees(totals.foodSubtotalPaise, true)}</span>
            </div>

            {totals.messEscapeDiscountPaise > 0 && (
              <div className="flex justify-between text-[#1BA672] font-semibold">
                <span>Mess Escape discount</span>
                <span className="font-mono tabular-nums">−{formatRupees(totals.messEscapeDiscountPaise, true)}</span>
              </div>
            )}

            {totals.brunchDiscountPaise > 0 && (
              <div className="flex justify-between text-[#3868D9] font-semibold">
                <span>Brunch Break (BRUNCH75)</span>
                <span className="font-mono tabular-nums">−{formatRupees(totals.brunchDiscountPaise, true)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-[#686B78]">Delivery charge</span>
              <span className="font-mono tabular-nums text-[#161616]">{formatRupees(totals.deliveryChargePaise, true)}</span>
            </div>

            {totals.campusDropBenefitPaise > 0 && (
              <div className="flex justify-between text-[#1BA672] font-semibold">
                <span>Campus Drop delivery benefit</span>
                <span className="font-mono tabular-nums">−{formatRupees(totals.campusDropBenefitPaise, true)}</span>
              </div>
            )}

            {skipFeeCreditPaise > 0 && (
              <div className="flex justify-between text-[#1BA672] font-semibold">
                <span>Skip-the-Fee Day ({state.freeDeliveryUntil})</span>
                <span className="font-mono tabular-nums">−{formatRupees(skipFeeCreditPaise, true)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-[#686B78]">Platform fee</span>
              <span className="font-mono tabular-nums text-[#161616]">{formatRupees(totals.platformFeePaise, true)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-[#686B78]">GST (5% on discounted food)</span>
              <span className="font-mono tabular-nums text-[#161616]">{formatRupees(totals.gstPaise, true)}</span>
            </div>

            <div className="pt-2 border-t border-[#E9E9EB] flex justify-between font-display font-extrabold text-[15px] text-[#161616]">
              <span>To Pay</span>
              <span className="font-mono tabular-nums">{formatRupees(adjustedFinalPayablePaise, true)}</span>
            </div>

            {adjustedSavingsPaise > 0 && (
              <div className="rounded-lg bg-[#F4FAF7] text-[#1BA672] px-2.5 py-1.5 text-[11px] font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                You saved {formatRupees(adjustedSavingsPaise, true)} on this order!
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
            <p className="text-[12px] font-bold text-[#161616] mb-2">Simulated Payment Method</p>
            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'Swiggy Money', 'Card'] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentMethod(pm)}
                  className={`py-2 rounded-xl border text-[11px] font-bold ${
                    paymentMethod === pm ? 'border-[#FC8019] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB] text-[#686B78]'
                  }`}
                >
                  {pm}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-[#93959F] mt-2">
              Demo checkout only — no real order or charge is placed.
            </p>
          </div>
        </div>
      )}

      {state.cart.length > 0 && (
        <div className="absolute bottom-0 inset-x-0 bg-white border-t border-[#E9E9EB] px-4 py-3 flex items-center justify-between gap-3 z-30">
          <div>
            <p className="font-mono font-extrabold text-[16px] text-[#161616] tabular-nums leading-none">
              {formatRupees(adjustedFinalPayablePaise, true)}
            </p>
            <p className="text-[10px] text-[#1BA672] font-bold mt-0.5">{paymentMethod} · Demo</p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.play('order_confirm');
              onPlaceOrder(paymentMethod);
            }}
            className="flex-1 h-12 rounded-xl bg-[#1BA672] text-white font-display font-extrabold text-[14px] active:scale-[0.98]"
          >
            Place Demo Order
          </button>
        </div>
      )}
    </div>
  );
};
