import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { AppState, LastCallBox, LastCallReservation, ScreenId } from '../types';
import { FOOD_IMAGES } from '../data/campusData';
import { audioEngine } from '../lib/audio';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { LastCallBuddyPopup } from './LastCallBuddyPopup';

interface LastCallBentoScreenProps {
  state: AppState;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onReserveBox: (box: LastCallBox, mode: 'pickup' | 'squad_delivery') => LastCallReservation;
  onRefundReservation: (resId: string) => void;
  onAddRestaurantBox: (box: LastCallBox) => void;
}

export const LastCallBentoScreen: React.FC<LastCallBentoScreenProps> = ({
  state,
  onBack,
  onNavigate,
  onReserveBox,
  onRefundReservation,
  onAddRestaurantBox,
}) => {
  const [viewMode, setViewMode] = useState<'student' | 'restaurant'>('student');
  const [buddyPopOpen, setBuddyPopOpen] = useState(false);
  const [selectedBox, setSelectedBox] = useState<LastCallBox | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<'pickup' | 'squad_delivery'>('pickup');
  const [confirmation, setConfirmation] = useState<LastCallReservation | null>(null);
  const [refundedMsg, setRefundedMsg] = useState(false);

  // Live countdown to next 9:00 PM drop
  const [secLeft, setSecLeft] = useState(2 * 3600 + 18 * 60 + 44);
  useEffect(() => {
    const id = window.setInterval(() => setSecLeft((s) => (s > 1 ? s - 1 : 3600)), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Restaurant Mode form state (demo supply side with 40% price floor)
  const [restName, setRestName] = useState('Udupi Corner');
  const [itemTitle, setItemTitle] = useState('Mini Masala Dosa & Chutney Box');
  const [regularPrice, setRegularPrice] = useState(150);
  const [priceSliderPct, setPriceSliderPct] = useState(40); // floor 40% of regular price
  const [qty, setQty] = useState(4);
  const [pickupSlot, setPickupSlot] = useState('9:15 – 10:00 PM');
  const [listedNotice, setListedNotice] = useState(false);

  const minFloorPrice = Math.ceil(regularPrice * 0.4);
  const computedLastCallPrice = Math.max(minFloorPrice, Math.round((regularPrice * priceSliderPct) / 100));

  const hrs = Math.floor(secLeft / 3600);
  const mins = String(Math.floor((secLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secLeft % 60).padStart(2, '0');
  const totalBoxesLeft = state.lastCallBoxes.reduce((sum, b) => sum + b.boxesLeft, 0);
  const featuredBox = state.lastCallBoxes.find((b) => b.boxesLeft > 0) || state.lastCallBoxes[0];

  const handleConfirmReserve = () => {
    if (!selectedBox) return;
    audioEngine.unlock();
    audioEngine.play('celebrate');
    const rec = onReserveBox(selectedBox, deliveryMode);
    setSelectedBox(null);
    setRefundedMsg(false);
    setConfirmation(rec);
  };

  const handleAddSupply = (e: React.FormEvent) => {
    e.preventDefault();
    const newBox: LastCallBox = {
      id: `lc-custom-${Date.now()}`,
      restaurantName: restName.trim() || 'Partner Kitchen',
      itemName: itemTitle.trim() || 'Same-day Bento Box',
      description: 'Same-day cooked surplus listed directly by restaurant partner.',
      regularPriceRupees: regularPrice,
      lastCallPriceRupees: computedLastCallPrice,
      boxesLeft: qty,
      pickupWindow: pickupSlot,
      eatBy: '11:00 PM',
      isVeg: true,
      hygieneRating: '4.6 / 5',
      distanceKm: 1.1,
      image: FOOD_IMAGES.rajmaRice,
    };
    onAddRestaurantBox(newBox);
    setListedNotice(true);
    window.setTimeout(() => {
      setListedNotice(false);
      setViewMode('student');
    }, 1000);
  };

  return (
    <div className="min-h-full bg-[#F5F6F8] pb-24 animate-screen-in">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-[15px] text-[#161616] truncate">
              Last-Call Bento
            </h1>
            <p className="text-[10.5px] text-[#686B78] truncate">
              Good food saved · Cooked today
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.play('notify_drop');
            setBuddyPopOpen(true);
          }}
          className="px-2.5 py-1.5 rounded-lg bg-[#FFF2E7] border border-[#FC8019]/40 text-[#FF5200] text-[10.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3 h-3" /> Buddy Pop
        </button>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Student vs Restaurant Mode toggle (demo only) */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#E8EAEE]">
          <button
            type="button"
            onClick={() => setViewMode('student')}
            className={`py-2 rounded-lg text-[11.5px] font-bold transition-colors ${
              viewMode === 'student' ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            Student View ({totalBoxesLeft} left)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('restaurant')}
            className={`py-2 rounded-lg text-[11.5px] font-bold inline-flex items-center justify-center gap-1 transition-colors ${
              viewMode === 'restaurant' ? 'bg-white text-[#FC8019] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            <Store className="w-3.5 h-3.5" /> Restaurant Mode
          </button>
        </div>

        {viewMode === 'student' ? (
          <>
            {/* Drop Banner + Meals Saved */}
            <div className="rounded-[22px] bg-gradient-to-br from-[#16181F] via-[#1D202A] to-[#2B1910] text-white p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10.5px] font-bold text-[#FDBA74]">
                    Next drop in <span className="font-mono tabular-nums">{hrs}:{mins}:{secs}</span>
                  </p>
                  <h2 className="font-display font-extrabold text-[17px] leading-snug mt-0.5">
                    Same-day cooked. Up to 61% off.
                  </h2>
                </div>
                <div className="rounded-xl bg-white/10 px-2.5 py-1.5 text-center shrink-0">
                  <p className="font-mono font-extrabold text-[16px] text-[#6EE7B7] leading-none tabular-nums">
                    {state.mealsSavedCount}
                  </p>
                  <p className="text-[9.5px] text-white/75 mt-0.5">Meals saved</p>
                </div>
              </div>
              <p className="text-[11px] text-white/80 leading-snug">
                Inspired by Japan&apos;s end-of-day bento model. Listed separately from regular menus so restaurant prices and brand value stay protected.
              </p>
            </div>

            {/* Confirmation Card after reserving */}
            {confirmation && (
              <div className="rounded-2xl bg-[#E8F7F0] border border-[#1BA672]/40 p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-extrabold text-[#15803D] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {refundedMsg ? 'Demo refund issued' : 'Reserved! Good food saved'}
                    </p>
                    <h3 className="font-display font-extrabold text-[14px] text-[#161616] mt-0.5">
                      {confirmation.restaurantName} · {confirmation.itemName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0"
                    aria-label="Dismiss"
                  >
                    <X className="w-3.5 h-3.5 text-[#161616]" />
                  </button>
                </div>
                {!refundedMsg && (
                  <>
                    <div className="rounded-xl bg-white px-3 py-2 flex items-center justify-between text-[12px]">
                      <span className="text-[#686B78]">
                        {confirmation.mode === 'pickup' ? 'Pickup Code' : 'Squad Gate Batch'}
                      </span>
                      <span className="font-mono font-extrabold text-[#161616] tabular-nums">
                        {confirmation.pickupCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#15803D] font-semibold">
                      Meals saved: {state.mealsSavedCount} · Eat by {confirmation.eatBy} · Saved ₹{confirmation.savedRupees}
                    </p>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <button
                        type="button"
                        onClick={() => onNavigate('profile')}
                        className="font-bold text-[#15803D] underline underline-offset-2"
                      >
                        View Wallet &amp; Bonus Points
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRefundReservation(confirmation.id);
                          setRefundedMsg(true);
                        }}
                        className="font-bold text-[#B45309] underline underline-offset-2"
                      >
                        Report an issue (demo refund)
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Restaurant Last-Call Cards */}
            <div className="space-y-3">
              {state.lastCallBoxes.map((box) => {
                const offPct = Math.max(
                  1,
                  Math.round(((box.regularPriceRupees - box.lastCallPriceRupees) / Math.max(1, box.regularPriceRupees)) * 100)
                );
                return (
                  <div
                    key={box.id}
                    className="bg-white rounded-2xl border border-[#E9E9EB] overflow-hidden"
                  >
                    <div className="flex gap-3 p-3">
                      <div className="w-[92px] h-[92px] rounded-xl overflow-hidden shrink-0 bg-[#F2F2F5]">
                        <SafeFoodImage src={box.image} alt={box.itemName} />
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10.5px] font-bold text-[#FC8019] truncate">
                            {box.restaurantName}
                          </span>
                          <span className="font-mono text-[10px] font-extrabold text-[#15803D] shrink-0 tabular-nums">
                            {offPct}% OFF
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <VegIcon isVeg={box.isVeg} />
                          <h3 className="font-display font-bold text-[13.5px] text-[#161616] truncate">
                            {box.itemName}
                          </h3>
                        </div>
                        <p className="text-[10.5px] text-[#686B78] mt-0.5">
                          Cooked today · Eat by {box.eatBy}
                        </p>
                        <p className="text-[10px] text-[#686B78] flex items-center gap-1 mt-0.5 tabular-nums">
                          <ShieldCheck className="w-3 h-3 text-[#1BA672] shrink-0" />
                          {box.hygieneRating} · {box.pickupWindow}
                        </p>
                        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5 tabular-nums">
                            <span className="font-mono font-extrabold text-[15px] text-[#161616]">
                              ₹{box.lastCallPriceRupees}
                            </span>
                            <span className="font-mono text-[11px] text-[#93959F] line-through">
                              ₹{box.regularPriceRupees}
                            </span>
                            <span className="text-[10px] font-bold text-[#FF5200]">
                              · {box.boxesLeft} left
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={box.boxesLeft <= 0}
                            onClick={() => {
                              audioEngine.unlock();
                              audioEngine.play('tap');
                              setSelectedBox(box);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#FC8019] disabled:bg-[#D1D5DB] text-white font-display font-extrabold text-[11px] shrink-0"
                          >
                            {box.boxesLeft > 0 ? 'Reserve' : 'Sold out'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Safety & Quality Rules */}
            <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-1.5 text-[11px] text-[#4A5060]">
              <p className="font-display font-extrabold text-[12.5px] text-[#161616] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1BA672]" />
                Quality &amp; Safety Rules
              </p>
              <p>• Same-day cooked food only — never reheated or next-day stock.</p>
              <p>• Clear eat-by time &amp; audited hygiene rating on every listing.</p>
              <p>• Instant issue reporting with full demo refund.</p>
            </div>
          </>
        ) : (
          /* Restaurant Supply-Side Demo Mode */
          <form onSubmit={handleAddSupply} className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3.5">
            <div>
              <p className="text-[11px] font-bold text-[#FC8019]">Partner Demo Mode</p>
              <h2 className="font-display font-extrabold text-[16px] text-[#161616]">
                List End-of-Day Surplus Boxes
              </h2>
              <p className="text-[11px] text-[#686B78] mt-0.5">
                Listed separately from your main menu to protect regular pricing and brand image.
              </p>
            </div>

            <div className="space-y-2.5 text-[12px]">
              <label className="block">
                <span className="font-bold text-[#161616]">Restaurant name</span>
                <input
                  type="text"
                  value={restName}
                  onChange={(e) => setRestName(e.target.value)}
                  className="mt-1 w-full h-10 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] px-3 text-[12.5px]"
                />
              </label>
              <label className="block">
                <span className="font-bold text-[#161616]">Bento box item</span>
                <input
                  type="text"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="mt-1 w-full h-10 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] px-3 text-[12.5px]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="font-bold text-[#161616]">Regular price (₹)</span>
                  <input
                    type="number"
                    min={80}
                    max={400}
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(Math.max(80, Number(e.target.value) || 150))}
                    className="mt-1 w-full h-10 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] px-3 font-mono tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-[#161616]">Boxes available</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 4)))}
                    className="mt-1 w-full h-10 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] px-3 font-mono tabular-nums"
                  />
                </label>
              </div>
              <label className="block">
                <div className="flex justify-between">
                  <span className="font-bold text-[#161616]">Last-Call Price Slider</span>
                  <span className="font-mono font-extrabold text-[#FC8019] tabular-nums">
                    ₹{computedLastCallPrice} ({priceSliderPct}%)
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={70}
                  step={1}
                  value={priceSliderPct}
                  onChange={(e) => setPriceSliderPct(Number(e.target.value))}
                  className="w-full accent-[#FC8019] mt-1.5"
                />
                <span className="text-[10.5px] text-[#686B78]">
                  Floor enforced at 40% (₹{minFloorPrice}) to protect regular brand value.
                </span>
              </label>
              <label className="block">
                <span className="font-bold text-[#161616]">Pickup window</span>
                <input
                  type="text"
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="mt-1 w-full h-10 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] px-3 text-[12.5px]"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px]"
            >
              {listedNotice ? 'Published to Student View!' : `Publish ${qty} Last-Call Boxes`}
            </button>
          </form>
        )}

        <p className="text-[10px] text-[#93959F] text-center">
          Illustrative demo prices, timings &amp; quantities · No real charge.
        </p>
      </div>

      {/* Reservation Modal */}
      {selectedBox && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4"
          onClick={() => setSelectedBox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Reserve Last-Call Bento"
        >
          <div
            className="w-full max-w-[400px] bg-white rounded-t-[26px] sm:rounded-[26px] p-5 space-y-3.5 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[#FC8019]">{selectedBox.restaurantName}</p>
                <h3 className="font-display font-extrabold text-[16px] text-[#161616]">
                  {selectedBox.itemName}
                </h3>
                <p className="text-[11px] text-[#686B78] tabular-nums">
                  ₹{selectedBox.lastCallPriceRupees} (was ₹{selectedBox.regularPriceRupees}) · Eat by {selectedBox.eatBy}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBox(null)}
                className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-[#161616]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryMode('pickup')}
                className={`p-3 rounded-xl border text-left ${
                  deliveryMode === 'pickup' ? 'border-[#FC8019] bg-[#FFF8F1]' : 'border-[#E9E9EB]'
                }`}
              >
                <Tag className="w-4 h-4 text-[#FC8019] mb-1" />
                <p className="font-display font-bold text-[12px] text-[#161616]">Self Pickup</p>
                <p className="text-[10px] text-[#686B78]">₹0 fee · Instant code</p>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode('squad_delivery')}
                className={`p-3 rounded-xl border text-left ${
                  deliveryMode === 'squad_delivery' ? 'border-[#1BA672] bg-[#F4FAF7]' : 'border-[#E9E9EB]'
                }`}
              >
                <Users className="w-4 h-4 text-[#1BA672] mb-1" />
                <p className="font-display font-bold text-[12px] text-[#161616]">Squad Gate Drop</p>
                <p className="text-[10px] text-[#686B78]">Batched to Hostel B</p>
              </button>
            </div>

            {!state.hasFirstLastCallBonus && (
              <p className="text-[11px] font-bold text-[#15803D] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                First Last-Call order earns +30 bonus Campus Points!
              </p>
            )}

            <button
              type="button"
              onClick={handleConfirmReserve}
              className="w-full h-11 rounded-xl bg-[#1BA672] text-white font-display font-extrabold text-[13.5px]"
            >
              Pay ₹{selectedBox.lastCallPriceRupees} &amp; Reserve (Demo)
            </button>
          </div>
        </div>
      )}

      {/* Animated Swiggy Buddy Pop-Out Overlay */}
      {featuredBox && (
        <LastCallBuddyPopup
          open={buddyPopOpen}
          box={featuredBox}
          onClose={() => setBuddyPopOpen(false)}
          onReserve={(box) => {
            setBuddyPopOpen(false);
            setSelectedBox(box);
          }}
        />
      )}
    </div>
  );
};
