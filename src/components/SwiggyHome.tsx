import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  MapPin,
  Search,
  Star,
  User,
  ShoppingBag,
  UtensilsCrossed,
  Zap,
  Sparkles,
  ArrowRight,
  Clock,
  Tag,
} from 'lucide-react';
import { AppState, PersonaProfile, Restaurant, ScreenId } from '../types';
import { FOOD_IMAGES } from '../data/campusData';
import { formatRupees } from '../lib/engine';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface SwiggyHomeProps {
  state: AppState;
  persona: PersonaProfile;
  restaurants: Restaurant[];
  onOpenCampusPlus: () => void;
  onNavigate: (s: ScreenId) => void;
  onAddQuickRestaurantItem: (restaurantId: string) => void;
  onCycleAddress: () => void;
}

const SEARCH_HINTS = [
  'Search "Punjabi Angithi"',
  'Search "Haldiram’s"',
  'Search "Biryani Blues"',
  'Search "Aloo Paratha"',
  'Search "Chole Bhature"',
];

const CATEGORIES = [
  { name: 'Dal Makhani', img: FOOD_IMAGES.punjabiAngithi, screen: 'beyond-gate' as ScreenId },
  { name: 'Biryani', img: FOOD_IMAGES.biryaniPot, screen: 'mess-escape' as ScreenId },
  { name: 'Parathas', img: FOOD_IMAGES.alooParatha, screen: 'brunch-break' as ScreenId },
  { name: 'South Indian', img: FOOD_IMAGES.southIndian, screen: 'brunch-break' as ScreenId },
  { name: 'Chole', img: FOOD_IMAGES.choleBhature, screen: 'beyond-gate' as ScreenId },
];

export const SwiggyHome: React.FC<SwiggyHomeProps> = ({
  state,
  persona,
  restaurants,
  onOpenCampusPlus,
  onNavigate,
  onAddQuickRestaurantItem,
  onCycleAddress,
}) => {
  const [hintIdx, setHintIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setHintIdx((i) => (i + 1) % SEARCH_HINTS.length), 2800);
    return () => window.clearInterval(id);
  }, []);

  const filteredRestaurants = searchQuery.trim()
    ? restaurants.filter(
        (r) =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : restaurants;

  const totalCartQty = state.cart.reduce((s, c) => s + c.quantity, 0);

  return (
    <div className="min-h-full bg-white pb-20 animate-screen-in">
      {/* Authentic Swiggy top address header */}
      <div className="sticky top-0 z-20 bg-white px-4 pt-3 pb-2.5 border-b border-[#F2F2F5]">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onCycleAddress}
            className="flex items-start gap-1.5 text-left min-w-0 flex-1 active:opacity-80"
          >
            <MapPin className="w-4 h-4 text-[#FC8019] fill-[#FC8019]/20 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-display font-extrabold text-[15px] text-[#161616] truncate">
                  {persona.campusShort}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#161616] shrink-0" />
              </div>
              <p className="text-[11px] text-[#686B78] truncate">{state.deliveryAddress}</p>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-extrabold tracking-wide text-[#FF5200] bg-[#FFF2E7] px-2 py-1 rounded-md border border-[#FC8019]/30">
              ONE
            </span>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="w-8 h-8 rounded-full bg-[#161616] text-white flex items-center justify-center active:scale-95"
              aria-label="Profile"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="mt-2.5 relative flex items-center bg-[#F2F2F5] rounded-xl px-3 h-10 border border-[#E9E9EB]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={SEARCH_HINTS[hintIdx]}
            className="w-full bg-transparent text-[13px] text-[#161616] placeholder:text-[#686B78] focus:outline-none pr-8"
          />
          <Search className="w-4 h-4 text-[#686B78] shrink-0" />
        </div>
      </div>

      <div className="px-4 pt-3 space-y-4">
        {/* Swiggy Ecosystem Entry Row: Food, Instamart, Dineout */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onOpenCampusPlus}
            className="rounded-2xl bg-[#FFF2E7] p-2.5 text-left border border-[#FC8019]/25 active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center justify-between mb-1">
              <UtensilsCrossed className="w-4 h-4 text-[#FF5200]" />
              <span className="text-[9px] font-bold text-[#FF5200]">FOOD</span>
            </div>
            <p className="font-display font-bold text-[12px] text-[#161616] leading-tight">Food Delivery</p>
            <p className="text-[10px] text-[#686B78] mt-0.5">16–24 mins</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('campus-drops')}
            className="rounded-2xl bg-[#F4F6FA] p-2.5 text-left border border-[#E9E9EB] active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center justify-between mb-1">
              <Zap className="w-4 h-4 text-[#3868D9]" />
              <span className="text-[9px] font-bold text-[#3868D9]">HOSTEL</span>
            </div>
            <p className="font-display font-bold text-[12px] text-[#161616] leading-tight">Instamart</p>
            <p className="text-[10px] text-[#686B78] mt-0.5">Snacks in 10m</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('beyond-gate')}
            className="rounded-2xl bg-[#F4FAF7] p-2.5 text-left border border-[#1BA672]/20 active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center justify-between mb-1">
              <Tag className="w-4 h-4 text-[#1BA672]" />
              <span className="text-[9px] font-bold text-[#1BA672]">DINEOUT</span>
            </div>
            <p className="font-display font-bold text-[12px] text-[#161616] leading-tight">Dineout</p>
            <p className="text-[10px] text-[#686B78] mt-0.5">Near Gate 1</p>
          </button>
        </div>

        {/* Prominent Animated CAMPUS+ Promotional Banner */}
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenCampusPlus}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenCampusPlus(); }}
          className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#FF5200] via-[#FC8019] to-[#FF9B3D] p-4 text-white shadow-md cursor-pointer active:scale-[0.985] transition-transform"
        >
          {/* Floating subtle ingredient steam shapes */}
          <span className="pointer-events-none absolute top-3 right-24 w-2 h-2 rounded-full bg-white/30 animate-float" />
          <span className="pointer-events-none absolute bottom-5 right-28 w-1.5 h-1.5 rounded-full bg-[#FFF2E7]/60 animate-float" style={{ animationDelay: '0.8s' }} />
          <span className="pointer-events-none absolute top-8 right-10 w-3 h-3 rounded-full bg-white/15 animate-steam" />

          <div className="flex items-center justify-between gap-2 relative z-10">
            <div className="max-w-[63%]">
              <p className="text-[11px] font-bold tracking-wide text-[#FFF2E7]">Introducing Campus+</p>
              <h2 className="font-display text-[19px] font-extrabold leading-[1.15] mt-0.5">
                Your campus. Your cravings. Your budget.
              </h2>
              <p className="text-[11px] text-white/90 mt-1.5 leading-snug">
                5 Mess Escapes · Community · Brunch Break · Drops (≤ 5 km)
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 bg-white text-[#FF5200] font-display font-extrabold text-[12px] px-3.5 py-2 rounded-xl shadow-sm">
                Explore Campus+
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Buddy emerging from lunchbox */}
            <div className="relative w-[108px] h-[112px] flex flex-col items-center justify-end shrink-0">
              <div className="animate-buddy-peek mb-[-16px] z-10">
                <SwiggyBuddy mood="waving" size={76} showShadow={false} />
              </div>
              <div className="w-[82px] h-[28px] rounded-b-xl rounded-t-md bg-[#E9E9EB] border-2 border-white shadow-inner flex items-center justify-center relative z-20">
                <span className="w-10 h-1.5 rounded-full bg-[#93959F]/60" />
              </div>
            </div>
          </div>
        </div>

        {/* Category Carousel */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-[14px] font-extrabold text-[#161616]">
              {persona.name}, what's on your mind?
            </h3>
            <button
              type="button"
              onClick={onOpenCampusPlus}
              className="text-[11px] font-bold text-[#FC8019]"
            >
              Campus+ menu
            </button>
          </div>
          <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => onNavigate(cat.screen)}
                className="flex flex-col items-center shrink-0 w-[68px] active:scale-95 transition-transform"
              >
                <div className="w-14 h-14 rounded-full overflow-hidden border border-[#E9E9EB] bg-[#F2F2F5]">
                  <SafeFoodImage src={cat.img} alt={cat.name} />
                </div>
                <span className="text-[11px] font-semibold text-[#161616] mt-1.5 text-center leading-tight whitespace-nowrap">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact Campus Offer Strip */}
        <button
          type="button"
          onClick={() => onNavigate('brunch-break')}
          className="w-full rounded-2xl border border-[#E9E9EB] bg-[#F8F9FC] px-3.5 py-2.5 flex items-center justify-between text-left active:bg-[#F2F2F5]"
        >
          <div>
            <p className="font-display text-[12px] font-extrabold text-[#3868D9]">FLAT ₹75 OFF · BRUNCH75</p>
            <p className="text-[11px] text-[#686B78]">Missed mess breakfast? 10 AM – 12 PM for DTU students</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#3868D9] shrink-0" />
        </button>

        {/* Restaurant Recommendations */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="font-display text-[15px] font-extrabold text-[#161616]">
              Top picks around DTU
            </h3>
            <span className="text-[11px] text-[#686B78] tabular-nums">{filteredRestaurants.length} open</span>
          </div>

          <div className="space-y-4">
            {filteredRestaurants.map((r) => (
              <div
                key={r.id}
                className="flex gap-3 items-start pb-3.5 border-b border-[#E9E9EB] last:border-none"
              >
                <button
                  type="button"
                  onClick={() => onAddQuickRestaurantItem(r.id)}
                  className="relative w-[108px] h-[116px] rounded-2xl overflow-hidden shrink-0 bg-[#F2F2F5] text-left active:scale-[0.98] transition-transform"
                >
                  <SafeFoodImage src={r.image} alt={r.name} />
                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 flex flex-col justify-end">
                    <span className="text-[11px] font-extrabold text-white leading-tight truncate">
                      {r.studentOffer || `From ${formatRupees(r.costForOnePaise)}`}
                    </span>
                  </div>
                </button>

                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <VegIcon isVeg={r.isVegOnly} />
                        <h4 className="font-display font-bold text-[14px] text-[#161616] truncate">{r.name}</h4>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#161616] mt-0.5 tabular-nums">
                        <span className="inline-flex items-center gap-0.5 text-[#1BA672]">
                          <Star className="w-3 h-3 fill-[#1BA672]" />
                          {r.rating}
                        </span>
                        <span aria-hidden="true" className="text-[#93959F]">·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="w-3 h-3 text-[#686B78]" />
                          {r.deliveryTimeMin} min
                        </span>
                        <span aria-hidden="true" className="text-[#93959F]">·</span>
                        <span className="text-[#686B78]">{r.distanceKm} km</span>
                      </div>
                      <p className="text-[11px] text-[#686B78] truncate mt-1">{r.cuisine}</p>
                      <p className="text-[11px] text-[#686B78] mt-0.5 tabular-nums">
                        {formatRupees(r.costForOnePaise)} for one · {r.walkTimeMin}m walk
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAddQuickRestaurantItem(r.id)}
                      className="px-3 py-1 rounded-lg border border-[#E9E9EB] bg-white text-[#1BA672] font-display font-extrabold text-[11px] shadow-xs hover:bg-[#F4FAF7] active:scale-95"
                    >
                      VIEW & ADD
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('beyond-gate')}
                      className="text-[11px] font-semibold text-[#686B78] hover:text-[#161616]"
                    >
                      Dineout
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Demo profile subtle note */}
        <p className="text-[10px] text-[#93959F] text-center pt-1 pb-2">
          Swiggy Campus+ Competition Prototype · Fictional DTU demo data
        </p>
      </div>

      {/* Authentic Swiggy bottom nav */}
      <nav className="absolute bottom-0 inset-x-0 bg-white border-t border-[#E9E9EB] grid grid-cols-5 h-[58px] items-center z-30">
        <button type="button" onClick={() => onNavigate('swiggy-home')} className="flex flex-col items-center text-[#FC8019]">
          <UtensilsCrossed className="w-4 h-4" />
          <span className="text-[10px] font-bold mt-1">Swiggy</span>
        </button>
        <button type="button" onClick={onOpenCampusPlus} className="flex flex-col items-center text-[#686B78] hover:text-[#FC8019]">
          <Sparkles className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-1">Campus+</span>
        </button>
        <button type="button" onClick={() => onNavigate('campus-drops')} className="flex flex-col items-center text-[#686B78] hover:text-[#FC8019]">
          <Zap className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-1">Drops</span>
        </button>
        <button type="button" onClick={() => onNavigate('beyond-gate')} className="flex flex-col items-center text-[#686B78] hover:text-[#FC8019]">
          <Tag className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-1">Dineout</span>
        </button>
        <button type="button" onClick={() => onNavigate('cart')} className="flex flex-col items-center text-[#686B78] hover:text-[#FC8019] relative">
          <ShoppingBag className="w-4 h-4" />
          {totalCartQty > 0 && (
            <span className="absolute -top-0.5 right-4 min-w-[15px] h-[15px] px-1 rounded-full bg-[#FF5200] text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
              {totalCartQty}
            </span>
          )}
          <span className="text-[10px] font-semibold mt-1">Cart</span>
        </button>
      </nav>
    </div>
  );
};
