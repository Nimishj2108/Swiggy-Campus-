import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  ClipboardList,
  Flame,
  Gift,
  LayoutGrid,
  Menu,
  Minus,
  Percent,
  Plus,
  RotateCcw,
  Search,
  ShoppingBasket,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { AppState, MenuCatalogItem, PersonaProfile, ScreenId } from '../types';
import { FOOD_IMAGES } from '../data/campusData';
import { audioEngine } from '../lib/audio';
import { SwiggyTopTabs } from './SwiggyTopTabs';

interface InstamartScreenProps {
  state: AppState;
  persona: PersonaProfile;
  onNavigate: (s: ScreenId) => void;
  onAddToCart: (item: MenuCatalogItem) => void;
  onUpdateCartQty: (catalogId: string, delta: number) => void;
  onOpenLanding?: () => void;
}

interface MartProduct {
  id: string;
  name: string;
  pack: string;
  priceRupees: number;
  mrpRupees: number;
  category: 'Fresh' | 'Beauty' | 'Christmas' | 'Winter' | 'Electronics' | 'Munchies';
  tag?: string;
  accentBg: string;
  image: string;
  isVeg: boolean;
}

const MART_PRODUCTS: MartProduct[] = [
  {
    id: 'im_lays',
    name: "Lay's India's Magic Masala",
    pack: '52.9 g',
    priceRupees: 18,
    mrpRupees: 20,
    category: 'Munchies',
    tag: 'Bestseller',
    accentBg: 'bg-[#FEF3C7]',
    image: FOOD_IMAGES.choleBhature,
    isVeg: true,
  },
  {
    id: 'im_bingo',
    name: 'Bingo! Tedhe Medhe Masala',
    pack: '70 g',
    priceRupees: 17,
    mrpRupees: 20,
    category: 'Munchies',
    accentBg: 'bg-[#FEE2E2]',
    image: FOOD_IMAGES.alooParatha,
    isVeg: true,
  },
  {
    id: 'im_dietcoke',
    name: 'Coca-Cola Diet Coke Can',
    pack: '330 ml',
    priceRupees: 38,
    mrpRupees: 40,
    category: 'Munchies',
    accentBg: 'bg-[#F1F5F9]',
    image: FOOD_IMAGES.southIndian,
    isVeg: true,
  },
  {
    id: 'im_darkfantasy',
    name: 'Sunfeast Dark Fantasy Rolls',
    pack: '21.6 g × 4',
    priceRupees: 55,
    mrpRupees: 75,
    category: 'Christmas',
    tag: '27% OFF',
    accentBg: 'bg-[#FCE7F3]',
    image: FOOD_IMAGES.paneerMeal,
    isVeg: true,
  },
  {
    id: 'im_milk',
    name: 'Amul Taaza Fresh Toned Milk',
    pack: '500 ml',
    priceRupees: 28,
    mrpRupees: 29,
    category: 'Fresh',
    tag: 'From ₹9',
    accentBg: 'bg-[#DBEAFE]',
    image: FOOD_IMAGES.southIndian,
    isVeg: true,
  },
  {
    id: 'im_plumcake',
    name: 'Hostel Plum Cake & Cookie Box',
    pack: '250 g',
    priceRupees: 149,
    mrpRupees: 249,
    category: 'Christmas',
    tag: '40% OFF',
    accentBg: 'bg-[#FFE4E6]',
    image: FOOD_IMAGES.punjabiAngithi,
    isVeg: true,
  },
  {
    id: 'im_fairy',
    name: 'Warm LED Fairy String Lights',
    pack: '10 m · USB',
    priceRupees: 129,
    mrpRupees: 299,
    category: 'Christmas',
    tag: '57% OFF',
    accentBg: 'bg-[#E0E7FF]',
    image: FOOD_IMAGES.rajmaRice,
    isVeg: true,
  },
  {
    id: 'im_giftset',
    name: 'Secret Santa Mug & Cocoa Kit',
    pack: 'Gift Box',
    priceRupees: 299,
    mrpRupees: 499,
    category: 'Christmas',
    tag: '40% OFF',
    accentBg: 'bg-[#DCFCE7]',
    image: FOOD_IMAGES.biryaniPot,
    isVeg: true,
  },
  {
    id: 'im_lipbalm',
    name: 'Winter Hydration Lip Balm Duo',
    pack: '2 × 4.8 g',
    priceRupees: 119,
    mrpRupees: 185,
    category: 'Winter',
    tag: '36% OFF',
    accentBg: 'bg-[#F3E8FF]',
    image: FOOD_IMAGES.southIndian,
    isVeg: true,
  },
  {
    id: 'im_cable',
    name: 'Fast Type-C Braided Cable',
    pack: '1.5 m · 65W',
    priceRupees: 179,
    mrpRupees: 399,
    category: 'Electronics',
    tag: '55% OFF',
    accentBg: 'bg-[#E2E8F0]',
    image: FOOD_IMAGES.rajmaRice,
    isVeg: true,
  },
  {
    id: 'im_serum',
    name: 'Glow Skincare Travel Mini',
    pack: '30 ml',
    priceRupees: 199,
    mrpRupees: 349,
    category: 'Beauty',
    tag: '43% OFF',
    accentBg: 'bg-[#FCE7F3]',
    image: FOOD_IMAGES.paneerMeal,
    isVeg: true,
  },
];

const QUICK_CATEGORIES: Array<{
  id: MartProduct['category'];
  label: string;
  badge?: string;
  bg: string;
}> = [
  { id: 'Fresh', label: 'Fresh', badge: 'From ₹9', bg: 'bg-[#EFF6FF]' },
  { id: 'Beauty', label: 'Beauty', bg: 'bg-[#FDF2F8]' },
  { id: 'Christmas', label: 'Christmas', bg: 'bg-[#FFF1F2]' },
  { id: 'Winter', label: 'Winter', bg: 'bg-[#F5F3FF]' },
  { id: 'Electronics', label: 'Electronics', bg: 'bg-[#F1F5F9]' },
  { id: 'Munchies', label: 'Munchies', bg: 'bg-[#FFFBEB]' },
];

export const InstamartScreen: React.FC<InstamartScreenProps> = ({
  state,
  persona,
  onNavigate,
  onAddToCart,
  onUpdateCartQty,
  onOpenLanding,
}) => {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<MartProduct['category'] | 'All'>('All');
  const [showGiftBadge, setShowGiftBadge] = useState(true);
  const [navTab, setNavTab] = useState<'home' | 'categories' | 'reorder' | 'deals'>('home');
  const [savedOnly, setSavedOnly] = useState(false);

  const cartSubtotalRupees = useMemo(
    () => Math.round(state.cart.reduce((s, c) => s + c.pricePaise * c.quantity, 0) / 100),
    [state.cart]
  );

  const freeDeliveryRemaining = Math.max(0, 99 - cartSubtotalRupees);
  const freeGiftRemaining = Math.max(0, 699 - cartSubtotalRupees);

  const filteredProducts = useMemo(() => {
    return MART_PRODUCTS.filter((p) => {
      if (navTab === 'deals' && Math.round(((p.mrpRupees - p.priceRupees) / p.mrpRupees) * 100) < 35) {
        return false;
      }
      if (activeCat !== 'All' && p.category !== activeCat) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [activeCat, search, navTab]);

  const qtyFor = (id: string) =>
    state.cart.find((c) => c.catalogId === id)?.quantity ?? 0;

  const toCatalogItem = (p: MartProduct): MenuCatalogItem => ({
    id: p.id,
    restaurantId: 'instamart_dtu',
    restaurantName: 'Swiggy Instamart',
    name: p.name,
    category: 'popular',
    pricePaise: p.priceRupees * 100,
    originalPricePaise: p.mrpRupees * 100,
    image: p.image,
    isVeg: p.isVeg,
    description: p.pack,
    rating: 4.8,
    distanceKm: 0.6,
    calories: 0,
    proteinGrams: 0,
    prepTimeMin: 4,
    isBrunchEligible: false,
    isEscapeEligible: false,
    tags: [p.category],
  });

  return (
    <div className="min-h-full bg-[#FFF7F8] flex flex-col pb-[118px] animate-screen-in">
      {/* Blush-Cream Header matching Instamart screenshot */}
      <div className="sticky top-0 z-20 bg-gradient-to-b from-[#FFE5EC] to-[#FFF2F5] px-3.5 pt-3 pb-2 border-b border-[#F7D6DF]">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenLanding?.()}
            className="text-left min-w-0 flex-1"
          >
            <div className="flex items-center gap-1">
              <span className="font-display font-extrabold text-[17px] text-[#7A0E22] leading-none">
                14 mins
              </span>
              <ChevronRight className="w-4 h-4 text-[#7A0E22]" />
            </div>
            <p className="text-[11px] text-[#5C3A41] truncate mt-0.5">
              To Home: {persona.hostelOrArea}, {persona.campusShort}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-9 h-9 rounded-full bg-white/80 border border-[#F2C7D3] flex items-center justify-center shrink-0"
            aria-label="Menu"
          >
            <Menu className="w-4 h-4 text-[#7A0E22]" />
          </button>
        </div>

        {/* Shared 4-Tab Toggle Header */}
        <div className="mt-2">
          <SwiggyTopTabs
            active="instamart"
            theme="instamart"
            instamartEtaLabel="14 mins"
            onSelect={(_tab, screen) => onNavigate(screen)}
          />
        </div>

        {/* Search + List + Bookmark Row */}
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 flex items-center bg-white rounded-2xl h-10 px-3 border border-[#F1CED7] shadow-xs">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for 'Christmas Gifts'"
              className="w-full bg-transparent text-[12.5px] text-[#161616] placeholder:text-[#8E7B80] focus:outline-none pr-1.5"
            />
            <Search className="w-4 h-4 text-[#686B78] shrink-0 mr-2" />
            <ClipboardList className="w-4 h-4 text-[#686B78] shrink-0 pl-1 border-l border-[#E9E9EB]" />
          </div>
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${
              savedOnly
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white border-[#F1CED7] text-[#161616]'
            }`}
            aria-label="Saved list"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="px-3.5 pt-3 space-y-4">
        {/* Hero Split Promo Carousel: Pink Christmas Card + Peeking Green Most Shopped Card */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {/* Pink Festive 2x2 Card */}
          <div className="min-w-[272px] w-[78%] shrink-0 rounded-[24px] bg-gradient-to-br from-[#F43F5E] via-[#E11D48] to-[#BE123C] p-3.5 text-white shadow-md flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div>
                <p className="font-display font-extrabold text-[19px] leading-[1.05] text-[#FEF08A]">
                  CHRISTMAS
                </p>
                <p className="text-[11px] font-extrabold tracking-widest text-white/95">
                  IS NEAR · UPTO 60% OFF
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5 text-[#FEF08A]" />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Trees, lights & decor', cat: 'Christmas' as const },
                { label: 'Cakes, cookies & chocolates', cat: 'Christmas' as const },
                { label: 'Secret Santa gifting', cat: 'Christmas' as const },
                { label: "Hostel snacks & party", cat: 'Munchies' as const },
              ].map((sub) => (
                <button
                  key={sub.label}
                  type="button"
                  onClick={() => {
                    audioEngine.play('tap');
                    setActiveCat(sub.cat);
                  }}
                  className="rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] p-2.5 text-left min-h-[70px] flex flex-col justify-between hover:brightness-110 transition"
                >
                  <span className="text-[11px] font-extrabold leading-tight text-white">
                    {sub.label}
                  </span>
                  <span className="text-[9.5px] font-bold text-[#93C5FD]">Shop →</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveCat('All')}
              className="mt-2.5 w-full py-1.5 rounded-xl bg-black/20 text-[11.5px] font-extrabold tracking-wide hover:bg-black/30"
            >
              See all &raquo;
            </button>
          </div>

          {/* Right Peeking Green Card: Most shopped near you */}
          <div className="min-w-[196px] w-[56%] shrink-0 rounded-[24px] bg-gradient-to-b from-[#D1FAE5] to-[#A7F3D0] border border-[#6EE7B7] p-3 text-[#064E3B] shadow-sm">
            <h3 className="font-display font-extrabold text-[15px] leading-tight mb-2">
              Most shopped<br />near you
            </h3>
            <div className="space-y-2">
              {MART_PRODUCTS.slice(0, 4).map((p) => {
                const qty = qtyFor(p.id);
                return (
                  <div
                    key={p.id}
                    className="bg-white/85 rounded-xl p-1.5 flex items-center gap-2 border border-white"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-9 h-9 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10.5px] font-bold text-[#161616] truncate leading-tight">
                        {p.name}
                      </p>
                      <p className="text-[9.5px] text-[#686B78]">{p.pack} · ₹{p.priceRupees}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.play('food_pop');
                        onAddToCart(toCatalogItem(p));
                      }}
                      className="px-2 py-1 rounded-md bg-[#16A34A] text-white text-[9.5px] font-extrabold shrink-0"
                    >
                      {qty > 0 ? `+${qty}` : 'ADD'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Horizontal Category Tiles */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {QUICK_CATEGORIES.map((c) => {
            const active = activeCat === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  audioEngine.play('tap');
                  setActiveCat(active ? 'All' : c.id);
                }}
                className="flex flex-col items-center shrink-0 w-[64px]"
              >
                <div
                  className={`relative w-14 h-14 rounded-2xl ${c.bg} border flex items-center justify-center transition-all ${
                    active ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25' : 'border-[#E9E9EB]'
                  }`}
                >
                  <Sparkles className="w-5 h-5 text-[#2563EB]" />
                  {c.badge && (
                    <span className="absolute -bottom-1.5 inset-x-1 rounded-md bg-[#2563EB] text-white text-[8px] font-extrabold py-[1px] text-center">
                      {c.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10.5px] mt-2 leading-tight ${active ? 'font-extrabold text-[#2563EB]' : 'font-semibold text-[#161616]'}`}>
                  {c.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Campus Discount Strip */}
        <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div>
            <p className="font-display font-extrabold text-[12px]">Student Instamart Pass · Extra 15% OFF</p>
            <p className="text-[10.5px] text-white/85">Stack with Hostel Drops &amp; unlock Free Gift at ₹699</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('cart')}
            className="px-2.5 py-1.5 rounded-lg bg-white text-[#1D4ED8] font-extrabold text-[10.5px] shrink-0"
          >
            Cart ₹{cartSubtotalRupees}
          </button>
        </div>

        {/* Product Grid */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-[14.5px] text-[#161616]">
              {activeCat === 'All' ? 'Trending essentials near hostel' : `${activeCat} picks`}
            </h3>
            {activeCat !== 'All' && (
              <button
                type="button"
                onClick={() => setActiveCat('All')}
                className="text-[11px] font-bold text-[#2563EB]"
              >
                Show all
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {filteredProducts.map((p) => {
              const qty = qtyFor(p.id);
              const offPct = Math.round(((p.mrpRupees - p.priceRupees) / p.mrpRupees) * 100);
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#EFE6E9] p-2.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className={`relative h-24 rounded-xl overflow-hidden ${p.accentBg}`}>
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      {offPct >= 15 && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2563EB] text-white text-[9px] font-extrabold">
                          {offPct}% OFF
                        </span>
                      )}
                    </div>
                    <p className="font-display font-bold text-[12px] text-[#161616] mt-2 leading-tight line-clamp-2">
                      {p.name}
                    </p>
                    <p className="text-[10px] text-[#686B78] mt-0.5">{p.pack}</p>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-1">
                    <div className="tabular-nums">
                      <span className="font-mono font-extrabold text-[13px] text-[#161616]">
                        ₹{p.priceRupees}
                      </span>
                      {p.mrpRupees > p.priceRupees && (
                        <span className="ml-1 text-[10px] text-[#93959F] line-through font-mono">
                          ₹{p.mrpRupees}
                        </span>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.play('food_pop');
                          onAddToCart(toCatalogItem(p));
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#16A34A] text-[#15803D] font-extrabold text-[11px] bg-[#F0FDF4]"
                      >
                        ADD
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 rounded-lg bg-[#16A34A] text-white px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(p.id, -1)}
                          className="w-5 h-5 flex items-center justify-center"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono text-[11px] font-extrabold w-4 text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(p.id, 1)}
                          className="w-5 h-5 flex items-center justify-center"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating "Shop above ₹699" + FREE GIFT Starburst Badge (exact screenshot UI/UX!) */}
      {showGiftBadge && (
        <div className="absolute right-2.5 bottom-[102px] z-30 flex items-center">
          <div className="relative bg-gradient-to-r from-[#D9F99D] to-[#BEF264] border border-[#84CC16] rounded-l-full rounded-r-md pl-3.5 pr-8 py-1.5 shadow-lg">
            <p className="font-display font-extrabold text-[11.5px] text-[#1A2E05] whitespace-nowrap">
              {freeGiftRemaining > 0 ? 'Shop above ₹699' : 'FREE GIFT unlocked!'}
            </p>
            <p className="text-[9px] font-bold text-[#365314] leading-none">
              {freeGiftRemaining > 0 ? `Add ₹${freeGiftRemaining} more` : 'Included in cart'}
            </p>
          </div>
          <div className="relative -ml-6 w-[62px] h-[62px] rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] border-2 border-dashed border-[#93C5FD] shadow-xl flex flex-col items-center justify-center text-white text-center shrink-0">
            <Gift className="w-4 h-4 text-[#FEF08A]" />
            <span className="text-[8px] font-extrabold leading-tight tracking-wide mt-0.5">
              FREE<br />GIFT
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowGiftBadge(false)}
            className="absolute -top-3 right-0 w-5 h-5 rounded-full bg-[#374151] text-white flex items-center justify-center shadow"
            aria-label="Dismiss free gift banner"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Sticky FREE DELIVERY above ₹99 Footer Strip */}
      <button
        type="button"
        onClick={() => onNavigate('cart')}
        className={`absolute bottom-[58px] inset-x-0 z-20 h-9 px-4 flex items-center justify-center gap-1.5 text-[11.5px] font-extrabold border-t transition-colors ${
          freeDeliveryRemaining === 0
            ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]'
            : 'bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]'
        }`}
      >
        <Truck className="w-3.5 h-3.5 shrink-0" />
        {freeDeliveryRemaining === 0 ? (
          <span>FREE DELIVERY unlocked on your cart (₹{cartSubtotalRupees})!</span>
        ) : (
          <span>
            <strong>FREE DELIVERY</strong> on orders above ₹99 (add ₹{freeDeliveryRemaining})
          </span>
        )}
      </button>

      {/* Instamart Bottom Footer Nav (matching screenshot 4!) */}
      <nav className="absolute bottom-0 inset-x-0 bg-white border-t border-[#E9E9EB] grid grid-cols-5 h-[58px] items-center z-30">
        <button
          type="button"
          onClick={() => {
            setNavTab('home');
            setActiveCat('All');
          }}
          className={`flex flex-col items-center ${navTab === 'home' ? 'text-[#2563EB]' : 'text-[#686B78]'}`}
        >
          <ShoppingBasket className="w-4 h-4" />
          <span className="text-[10px] font-bold mt-1">Instamart</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setNavTab('categories');
            setActiveCat('Fresh');
          }}
          className={`flex flex-col items-center ${navTab === 'categories' ? 'text-[#2563EB]' : 'text-[#686B78]'}`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-1">Categories</span>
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
          onClick={() => setNavTab(navTab === 'deals' ? 'home' : 'deals')}
          className={`flex flex-col items-center relative ${navTab === 'deals' ? 'text-[#E11D48]' : 'text-[#686B78]'}`}
        >
          <Percent className="w-4 h-4" />
          <span className="px-1 rounded bg-[#E11D48] text-white text-[7px] font-extrabold leading-tight absolute -top-1 right-2.5">
            LIVE
          </span>
          <span className="text-[9.5px] font-bold mt-1 whitespace-nowrap">Min 70% off</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveCat('Christmas')}
          className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-[#E11D48] to-[#9F1239] text-white px-1"
        >
          <Flame className="w-3.5 h-3.5 text-[#FEF08A]" />
          <span className="text-[9px] font-extrabold tracking-tight leading-tight">Fest Deals</span>
        </button>
      </nav>
    </div>
  );
};
