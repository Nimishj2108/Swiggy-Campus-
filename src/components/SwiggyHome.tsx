import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CakeSlice,
  ChefHat,
  ChevronRight,
  Clock,
  Gift,
  Heart,
  LayoutGrid,
  Menu,
  Mic,
  PartyPopper,
  Play,
  RotateCcw,
  ScanLine,
  Search,
  Sparkles,
  Star,
  Tag,
  UtensilsCrossed,
  X,
  Zap,
} from 'lucide-react';
import { AppState, PersonaProfile, Restaurant, ScreenId } from '../types';
import { FOOD_IMAGES } from '../data/campusData';
import { formatRupees } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';
import { SwiggyTopTabs } from './SwiggyTopTabs';

interface SwiggyHomeProps {
  state: AppState;
  persona: PersonaProfile;
  restaurants: Restaurant[];
  onOpenCampusPlus: () => void;
  onOpenStoryMode?: () => void;
  onOpenPartyMode?: () => void;
  onOpenLanding?: () => void;
  onNavigate: (s: ScreenId) => void;
  onAddQuickRestaurantItem: (restaurantId: string) => void;
  onCycleAddress: () => void;
}

const SEARCH_HINTS = [
  "Try 'Cake'",
  'Try "Punjabi Angithi"',
  'Try "Haldiram’s"',
  'Try "Biryani Blues"',
  'Try "Chole Bhature"',
];

const QUICK_OFFERS = [
  { id: 'scan', title: 'Scan Red & Win ₹1000', bg: 'from-[#0E7A38] to-[#064E23]' },
  { id: 'party', title: 'Party Under ₹999', bg: 'from-[#166534] to-[#14532D]' },
  { id: 'cakes', title: 'Cakes & Desserts', bg: 'from-[#15803D] to-[#052E16]' },
  { id: 'lastcall', title: 'Last-Call Bento ₹59', bg: 'from-[#EA580C] to-[#9A3412]' },
];

export const SwiggyHome: React.FC<SwiggyHomeProps> = ({
  state,
  persona,
  restaurants,
  onOpenCampusPlus,
  onOpenStoryMode,
  onOpenPartyMode,
  onOpenLanding,
  onNavigate,
  onAddQuickRestaurantItem,
  onCycleAddress,
}) => {
  const [hintIdx, setHintIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [chip, setChip] = useState<'All' | 'Gourmet' | 'Offers' | 'Party' | 'Bolt' | 'EatRight'>('All');
  const [rankTab, setRankTab] = useState<'top' | 'fast'>('top');
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanClaimed, setScanClaimed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setHintIdx((i) => (i + 1) % SEARCH_HINTS.length), 2800);
    return () => window.clearInterval(id);
  }, []);

  const filteredRestaurants = useMemo(() => {
    let list = restaurants.filter((r) => {
      if (vegOnly && !r.isVegOnly) return false;
      if (chip === 'EatRight' && !r.isVegOnly) return false;
      if (chip === 'Bolt' && r.deliveryTimeMin > 22) return false;
      if (rankTab === 'fast' && r.deliveryTimeMin > 24) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q);
      }
      return true;
    });
    if (rankTab === 'fast') {
      list = [...list].sort((a, b) => a.deliveryTimeMin - b.deliveryTimeMin);
    } else {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [restaurants, vegOnly, chip, rankTab, searchQuery]);

  const toggleLike = (id: string) => {
    audioEngine.play('tap');
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const promoLabelFor = (idx: number) =>
    idx === 0 ? 'ITEMS AT ₹37' : idx === 1 ? 'ITEMS AT ₹99' : '70% OFF UPTO ₹140';

  return (
    <div className="min-h-full bg-white pb-[74px] animate-screen-in">
      {/* Deep Festive Emerald-Green Header matching Food screenshot */}
      <div className="bg-gradient-to-b from-[#062E15] via-[#0B3D1D] to-[#0E4A24] text-white px-3.5 pt-3 pb-3.5 rounded-b-[26px] shadow-md">
        {/* Location row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onCycleAddress}
            className="text-left min-w-0 flex-1 active:opacity-80"
          >
            <div className="flex items-center gap-0.5">
              <span className="font-display font-extrabold text-[15px] text-white truncate">
                Home
              </span>
              <ChevronRight className="w-4 h-4 text-white/90 shrink-0" />
            </div>
            <p className="text-[11px] text-white/80 truncate">{state.deliveryAddress}</p>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCampusPlus}
              className="px-2 py-1 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] text-white text-[9.5px] font-extrabold border border-white/40 shadow-sm"
            >
              FREE · C+
            </button>
            <button
              type="button"
              onClick={() => (onOpenLanding ? onOpenLanding() : onNavigate('profile'))}
              className="w-8 h-8 rounded-full bg-white/15 border border-white/25 flex items-center justify-center"
              aria-label="Menu / Landing"
              title="Back to Landing Page"
            >
              <Menu className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Shared Curved 4-Tab Toggle Header */}
        <div className="mt-2">
          <SwiggyTopTabs
            active="food"
            theme="food"
            instamartEtaLabel="16 mins"
            onSelect={(_tab, screen) => onNavigate(screen)}
          />
        </div>

        {/* Search Bar + Mic + VEG Toggle */}
        <div className="mt-2.5 flex items-center gap-2">
          <div className="flex-1 flex items-center bg-white rounded-2xl h-11 px-3 shadow-sm">
            <Search className="w-4 h-4 text-[#686B78] mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={SEARCH_HINTS[hintIdx]}
              className="w-full bg-transparent text-[13px] text-[#161616] placeholder:text-[#686B78] focus:outline-none pr-1"
            />
            <button
              type="button"
              onClick={() => onNavigate('campus-ai')}
              className="pl-2 border-l border-[#E9E9EB] text-[#FC8019]"
              aria-label="Ask Campus AI by voice"
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.play('tap');
              setVegOnly((v) => !v);
            }}
            className={`w-[54px] h-11 rounded-2xl border flex flex-col items-center justify-center shrink-0 transition-colors ${
              vegOnly
                ? 'bg-[#E8F7F0] border-[#1BA672] text-[#15803D]'
                : 'bg-white border-white text-[#161616]'
            }`}
          >
            <span className="text-[9px] font-extrabold leading-none">VEG</span>
            <span
              className={`mt-1 w-7 h-3 rounded-full p-0.5 flex items-center transition-colors ${
                vegOnly ? 'bg-[#1BA672] justify-end' : 'bg-[#D1D5DB] justify-start'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white shadow-xs" />
            </span>
          </button>
        </div>

        {/* Category Icon Strip: All, Gourmet, Offers, Party, Bolt, EatRight */}
        <div className="mt-3 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'All', label: 'All', icon: LayoutGrid },
              { id: 'Gourmet', label: 'Gourmet', icon: ChefHat },
              { id: 'Offers', label: 'Offers', icon: Tag },
              { id: 'Party', label: 'Party', icon: PartyPopper },
              { id: 'Bolt', label: 'Bolt', icon: Zap, sub: '15 MIN' },
              { id: 'EatRight', label: 'EatRight', icon: Heart },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = chip === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  audioEngine.play('tap');
                  if (item.id === 'Party') {
                    onOpenPartyMode ? onOpenPartyMode() : onNavigate('beyond-gate');
                    return;
                  }
                  if (item.id === 'Offers') {
                    onNavigate('brunch-break');
                    return;
                  }
                  setChip(item.id);
                }}
                className={`relative flex flex-col items-center min-w-[54px] pb-1.5 transition-opacity ${
                  active ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                }`}
              >
                <Icon className="w-4 h-4 text-white" />
                <span className="text-[10px] font-bold text-white mt-1 leading-none">
                  {item.label}
                </span>
                {'sub' in item && item.sub && (
                  <span className="text-[7px] font-extrabold text-[#FDE047] leading-none mt-0.5">
                    {item.sub}
                  </span>
                )}
                {active && (
                  <span className="absolute bottom-0 w-9 h-0.5 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Festive Hero Strip */}
        <div className="mt-2.5 text-center py-2">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#FDE68A]">
            CELEBRATE WITH
          </p>
          <p className="font-display font-extrabold text-[22px] text-[#FEF08A] leading-tight">
            MIN. ₹100 OFF
          </p>
        </div>

        {/* Horizontal Promo Mini-Cards */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {QUICK_OFFERS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                audioEngine.play('coupon');
                if (card.id === 'scan') setScanOpen(true);
                else if (card.id === 'party') onOpenPartyMode ? onOpenPartyMode() : onNavigate('beyond-gate');
                else if (card.id === 'lastcall') onNavigate('last-call');
                else onNavigate('brunch-break');
              }}
              className={`min-w-[118px] h-[82px] shrink-0 rounded-2xl bg-gradient-to-br ${card.bg} border border-white/15 p-2.5 text-left flex flex-col justify-between shadow-sm`}
            >
              <span className="font-display font-extrabold text-[11.5px] leading-tight text-white">
                {card.title}
              </span>
              <span className="text-[9.5px] font-bold text-[#FEF08A] flex items-center gap-0.5">
                {card.id === 'scan' ? <Gift className="w-3 h-3" /> : <CakeSlice className="w-3 h-3" />}
                Tap now
              </span>
            </button>
          ))}
        </div>

        {/* Powered By Strip */}
        <div className="mt-2.5 flex items-center justify-center gap-2 text-[9px] font-bold text-white/65">
          <span>POWERED BY</span>
          <span className="px-2 py-0.5 rounded bg-white/95 text-[#BE185D] font-extrabold">Theobroma</span>
          <span className="px-2 py-0.5 rounded bg-white/95 text-[#1D4ED8] font-extrabold">Angithi</span>
          <span className="px-2 py-0.5 rounded bg-white/95 text-[#B91C1C] font-extrabold">Haldiram&apos;s</span>
        </div>
      </div>

      {/* White Body Content */}
      <div className="px-3.5 pt-3.5 space-y-4">
        {/* TOP RATED | FOOD IN 15 MINS Segmented Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#EEF0F4]">
          <button
            type="button"
            onClick={() => setRankTab('top')}
            className={`py-2 rounded-full text-[11px] font-extrabold tracking-wide transition-colors ${
              rankTab === 'top' ? 'bg-white text-[#15803D] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            TOP RATED
          </button>
          <button
            type="button"
            onClick={() => setRankTab('fast')}
            className={`py-2 rounded-full text-[11px] font-extrabold tracking-wide transition-colors ${
              rankTab === 'fast' ? 'bg-white text-[#15803D] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            FOOD IN 15 MINS
          </button>
        </div>

        {/* Horizontal Restaurant Cards matching screenshot 2 */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {filteredRestaurants.map((r, idx) => {
            const liked = likedIds.includes(r.id);
            return (
              <div key={r.id} className="w-[144px] shrink-0">
                <div className="relative h-[152px] rounded-2xl overflow-hidden bg-[#F2F2F5]">
                  <button
                    type="button"
                    onClick={() => onAddQuickRestaurantItem(r.id)}
                    className="w-full h-full block text-left"
                  >
                    <SafeFoodImage src={r.image} alt={r.name} />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2 flex flex-col justify-end">
                      <span className="font-display font-extrabold text-[13px] leading-tight text-white">
                        {promoLabelFor(idx)}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLike(r.id)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/35 flex items-center justify-center"
                    aria-label="Favorite restaurant"
                  >
                    <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-[#EF4444] text-[#EF4444]' : 'text-white'}`} />
                  </button>
                </div>
                <p className="font-display font-bold text-[12.5px] text-[#161616] truncate mt-1.5">
                  {r.name}
                </p>
                <p className="text-[10.5px] font-semibold text-[#161616] flex items-center gap-1 tabular-nums">
                  <Star className="w-3 h-3 fill-[#1BA672] text-[#1BA672]" />
                  <span>{r.rating} · {r.deliveryTimeMin - 6}-{r.deliveryTimeMin} mins</span>
                </p>
                <p className="text-[10px] text-[#686B78] truncate">{r.cuisine}</p>
              </div>
            );
          })}
        </div>

        {/* Preserved Campus+ Promotional Banner */}
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenCampusPlus}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenCampusPlus();
          }}
          className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#FF5200] via-[#FC8019] to-[#FF9B3D] p-4 text-white shadow-md cursor-pointer active:scale-[0.985] transition-transform"
        >
          <div className="flex items-center justify-between gap-2 relative z-10">
            <div className="max-w-[64%]">
              <p className="text-[10.5px] font-bold tracking-wide text-[#FFF2E7]">
                Swiggy Campus+ · {persona.campusShort}
              </p>
              <h2 className="font-display text-[17.5px] font-extrabold leading-[1.15] mt-0.5">
                Mess Escape, Break Bites &amp; Drops
              </h2>
              <p className="text-[10.5px] text-white/90 mt-1">
                5 Escapes · Last-Call Bento ₹59 · Party Mode
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-white text-[#FF5200] font-display font-extrabold text-[11.5px] px-3 py-1.5 rounded-xl shadow-sm">
                Explore Campus+ <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="relative w-[96px] h-[96px] flex flex-col items-center justify-end shrink-0">
              <div className="animate-buddy-peek mb-[-12px] z-10">
                <SwiggyBuddy mood="waving" size={70} showShadow={false} />
              </div>
              <div className="w-[74px] h-[24px] rounded-b-xl rounded-t-md bg-[#E9E9EB] border-2 border-white flex items-center justify-center relative z-20">
                <span className="w-8 h-1 rounded-full bg-[#93959F]/60" />
              </div>
            </div>
          </div>
        </div>

        {/* Experience Story Mode Entry */}
        {onOpenStoryMode && (
          <button
            type="button"
            onClick={onOpenStoryMode}
            className="w-full rounded-2xl bg-[#161616] text-white px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#FC8019] text-white flex items-center justify-center shrink-0">
                <Play className="w-4 h-4 fill-white ml-0.5" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-extrabold text-[13px] leading-tight truncate">
                  Experience Story Mode
                </p>
                <p className="text-[11px] text-white/70 mt-0.5 truncate">
                  Nimish’s Tuesday &amp; Riya’s Birthday chapters
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#FC8019] shrink-0" />
          </button>
        )}

        {/* Full List */}
        <div className="space-y-3">
          <h3 className="font-display text-[14.5px] font-extrabold text-[#161616]">
            All picks near {persona.campusShort}
          </h3>
          {filteredRestaurants.map((r) => (
            <div
              key={`row-${r.id}`}
              className="flex gap-3 items-start pb-3 border-b border-[#E9E9EB] last:border-none"
            >
              <button
                type="button"
                onClick={() => onAddQuickRestaurantItem(r.id)}
                className="relative w-[96px] h-[96px] rounded-2xl overflow-hidden shrink-0 bg-[#F2F2F5]"
              >
                <SafeFoodImage src={r.image} alt={r.name} />
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <VegIcon isVeg={r.isVegOnly} />
                  <h4 className="font-display font-bold text-[13.5px] text-[#161616] truncate">
                    {r.name}
                  </h4>
                </div>
                <p className="text-[11px] text-[#686B78] truncate mt-0.5">{r.cuisine}</p>
                <p className="text-[11px] font-semibold text-[#161616] mt-1 flex items-center gap-1 tabular-nums">
                  <Clock className="w-3 h-3 text-[#686B78]" /> {r.deliveryTimeMin} min · {formatRupees(r.costForOnePaise)}/one
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddQuickRestaurantItem(r.id)}
                    className="px-2.5 py-1 rounded-lg border border-[#E9E9EB] text-[#1BA672] font-extrabold text-[10.5px]"
                  >
                    ADD ITEM
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('beyond-gate')}
                    className="text-[10.5px] font-bold text-[#686B78]"
                  >
                    Dineout
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Food Bottom Navigation Footer matching screenshot 2! */}
      <nav className="absolute bottom-0 inset-x-0 bg-white border-t border-[#E9E9EB] grid grid-cols-5 h-[58px] items-center z-30">
        <button
          type="button"
          onClick={() => setChip('All')}
          className="flex flex-col items-center text-[#FF5200]"
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span className="text-[10px] font-bold mt-1">Food</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setChip('Bolt');
            setRankTab('fast');
          }}
          className={`flex flex-col items-center relative ${chip === 'Bolt' ? 'text-[#FF5200]' : 'text-[#686B78]'}`}
        >
          <Zap className="w-4 h-4" />
          <span className="text-[7px] font-extrabold text-[#E11D48] leading-none">15 MIN</span>
          <span className="text-[9.5px] font-semibold leading-none mt-0.5">Bolt</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setChip('EatRight');
            setVegOnly(true);
          }}
          className={`flex flex-col items-center ${chip === 'EatRight' ? 'text-[#15803D]' : 'text-[#686B78]'}`}
        >
          <Heart className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-1">EatRight</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('cart')}
          className="flex flex-col items-center text-[#686B78]"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-1">Reorder</span>
        </button>
        <button
          type="button"
          onClick={() => setScanOpen(true)}
          className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-[#B91C1C] to-[#7F1D1D] text-white px-1"
        >
          <ScanLine className="w-4 h-4 text-[#FEF08A]" />
          <span className="text-[8.5px] font-extrabold tracking-tight leading-tight mt-0.5">
            SCAN RED
          </span>
        </button>
      </nav>

      {/* Scan Red & Win Mock Modal */}
      {scanOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setScanOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Scan Red & Win"
        >
          <div
            className="w-full max-w-[320px] rounded-[24px] bg-gradient-to-b from-[#991B1B] to-[#450A0A] text-white p-5 text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setScanOpen(false)}
                className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <Gift className="w-10 h-10 text-[#FEF08A] mx-auto" />
            <h3 className="font-display font-extrabold text-[20px]">Scan Red &amp; Win ₹1,000</h3>
            <p className="text-[12px] text-white/85">
              Concept demo reward — tap below to unlock a mock Campus+ coupon.
            </p>
            <button
              type="button"
              onClick={() => {
                audioEngine.play('celebrate');
                setScanClaimed(true);
              }}
              className="w-full h-10 rounded-xl bg-[#FEF08A] text-[#450A0A] font-display font-extrabold text-[12.5px] inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {scanClaimed ? 'Unlocked: RED100 (Mock ₹100 OFF)!' : 'Reveal Demo Reward'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
