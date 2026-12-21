import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Disc3,
  Headphones,
  HelpCircle,
  MapPin,
  Menu,
  PartyPopper,
  Percent,
  Play,
  Search,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Tag,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { ScreenId } from '../types';
import { FOOD_IMAGES } from '../data/campusData';

interface SwiggyLandingPageProps {
  onOpenApp: (screen: ScreenId, options?: { partyMode?: boolean }) => void;
  onOpenGrowthStory: () => void;
  onOpenStoryMode: () => void;
  onOpenOpsCentre: () => void;
  popupEnabled?: boolean;
}

const LOCATIONS = [
  'DTU, Rohini — Ramanujan Hostel',
  'Sector 8, Rohini Delhi, Pocket 9',
  'Pitampura → DTU Main Gate 2',
  'Shahbad Dairy PG Hub, Sector 17',
];

export const SwiggyLandingPage: React.FC<SwiggyLandingPageProps> = ({
  onOpenApp,
  onOpenGrowthStory,
  onOpenStoryMode,
  onOpenOpsCentre,
  popupEnabled = true,
}) => {
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProtoPopup, setShowProtoPopup] = useState(false);

  useEffect(() => {
    if (!popupEnabled) return;
    const timer = window.setTimeout(() => {
      setShowProtoPopup(true);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [popupEnabled]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.toLowerCase();
    if (q.includes('mart') || q.includes('milk') || q.includes('chips') || q.includes('grocery') || q.includes('gift')) {
      onOpenApp('instamart');
    } else if (q.includes('scene') || q.includes('music') || q.includes('sufi') || q.includes('nye') || q.includes('show')) {
      onOpenApp('scenes');
    } else if (q.includes('party') || q.includes('bday') || q.includes('birthday')) {
      onOpenApp('beyond-gate', { partyMode: true });
    } else if (q.includes('dine') || q.includes('table') || q.includes('cafe')) {
      onOpenApp('beyond-gate');
    } else {
      onOpenApp('swiggy-home');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[var(--bg)] text-[var(--text)] flex flex-col">
      {/* Sticky White Header (80px desktop / 64px mobile, max-w 1200px, soft bottom shadow) */}
      <header className="sticky top-0 z-40 w-full bg-white h-16 md:h-20 shadow-[0_2px_16px_rgba(2,6,12,0.06)] border-b border-[var(--border)]">
        <div className="max-w-[1200px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Swiggy Logo + Title + Location Selector */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <button
              type="button"
              onClick={() => onOpenApp('swiggy-home')}
              className="flex items-center gap-2 shrink-0 text-left"
            >
              <span className="w-9 h-9 md:w-10 md:h-10 rounded-[12px] bg-[#ff5200] flex items-center justify-center shadow-sm">
                <MapPin className="w-5 h-5 md:w-6 md:h-6 text-white fill-white/25" />
              </span>
              <span className="leading-none">
                <span className="block font-extrabold text-[15px] md:text-[17px] text-[#02060c] tracking-tight whitespace-nowrap">
                  Swiggy Food for Thought 2.0
                </span>
                <span className="block text-[10px] font-semibold text-[#686b78] mt-0.5">
                  Campus+ Concept Demo
                </span>
              </span>
            </button>

            <label className="hidden lg:flex items-center gap-1.5 border-l border-[#e2e2e7] pl-4 text-[13px] font-semibold text-[#02060c] max-w-[240px]">
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="appearance-none bg-transparent pr-1 truncate focus:outline-none cursor-pointer"
                aria-label="Select location"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#ff5200] shrink-0 pointer-events-none" />
            </label>
          </div>

          {/* Right: Desktop Nav (Search, Offers, Dineout, Help, Sign In, Cart) */}
          <nav className="hidden md:flex items-center gap-5 text-[15px] lg:text-[16px] font-semibold text-[#02060c]">
            <button
              type="button"
              onClick={() => onOpenApp('swiggy-home')}
              className="inline-flex items-center gap-1.5 hover:text-[#ff5200] transition-colors"
            >
              <Search className="w-4 h-4" /> Search
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('brunch-break')}
              className="inline-flex items-center gap-1.5 hover:text-[#ff5200] transition-colors"
            >
              <Percent className="w-4 h-4" /> Offers
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('beyond-gate')}
              className="inline-flex items-center gap-1.5 hover:text-[#0eaf79] transition-colors"
            >
              <Utensils className="w-4 h-4" /> Dineout
            </button>
            <button
              type="button"
              onClick={onOpenGrowthStory}
              className="inline-flex items-center gap-1.5 hover:text-[#ff5200] transition-colors"
            >
              <HelpCircle className="w-4 h-4" /> Help
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('profile')}
              className="inline-flex items-center gap-1.5 hover:text-[#ff5200] transition-colors"
            >
              <User className="w-4 h-4" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('cart')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#ff5200] hover:bg-[#e64a00] text-white font-bold text-[14px] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" /> Cart
            </button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-[12px] bg-[#f0f0f5] flex items-center justify-center shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#02060c]" /> : <Menu className="w-5 h-5 text-[#02060c]" />}
          </button>
        </div>

        {/* Mobile Collapsible Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#e2e2e7] px-4 py-4 space-y-2 shadow-lg">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-11 px-3 rounded-[12px] bg-[#f0f0f5] text-[13px] font-semibold text-[#02060c] mb-2"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            {[
              { label: 'Main Prototype (Food)', onClick: () => onOpenApp('swiggy-home') },
              { label: 'Instamart (14 mins)', onClick: () => onOpenApp('instamart') },
              { label: 'Dineout & Party Mode', onClick: () => onOpenApp('beyond-gate') },
              { label: 'Scenes (Live Events)', onClick: () => onOpenApp('scenes') },
              { label: 'Growth Story', onClick: onOpenGrowthStory },
              { label: 'Story Mode', onClick: onOpenStoryMode },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  item.onClick();
                }}
                className="w-full text-left py-2.5 px-3 rounded-[12px] hover:bg-[#f0f0f5] font-semibold text-[15px] text-[#02060c]"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Orange Hero Section */}
      <section className="relative bg-[#ff5200] text-white overflow-x-clip">
        <div className="pointer-events-none hidden lg:block absolute left-[-70px] top-[72px] w-[240px] h-[240px] rounded-full overflow-hidden shadow-2xl border-[6px] border-white/15 -rotate-6">
          <img src={FOOD_IMAGES.choleBhature} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="pointer-events-none hidden lg:block absolute right-[-70px] top-[72px] w-[240px] h-[240px] rounded-full overflow-hidden shadow-2xl border-[6px] border-white/15 rotate-6">
          <img src={FOOD_IMAGES.biryaniPot} alt="" className="w-full h-full object-cover" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-14 flex flex-col items-center">
          <h1 className="font-extrabold text-[28px] sm:text-[40px] leading-[1.15] tracking-tight text-center max-w-[20ch] text-white">
            Order food &amp; groceries. Discover best campus spots.
          </h1>

          {/* Secondary Quick Links */}
          <div className="mt-4 flex flex-wrap justify-center gap-3 text-[13px] font-bold text-white/95">
            <button type="button" onClick={onOpenGrowthStory} className="hover:underline">
              Growth Story
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={onOpenStoryMode} className="inline-flex items-center gap-1 hover:underline">
              <Play className="w-3 h-3 fill-white" /> Story Mode
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={onOpenOpsCentre} className="hover:underline">
              Intelligence Centre
            </button>
            <span aria-hidden="true">·</span>
            <a
              href="https://youtu.be/Ca-KHTWL0LA"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Headphones className="w-3.5 h-3.5" /> View Podcast
            </a>
          </div>

          {/* Two Search Fields */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-7 w-full max-w-[820px] grid grid-cols-1 sm:grid-cols-[270px_1fr] gap-3"
          >
            <label className="relative flex items-center bg-white rounded-[16px] h-14 px-4 shadow-md">
              <MapPin className="w-5 h-5 text-[#ff5200] fill-[#ff5200]/20 shrink-0 mr-2" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full appearance-none bg-transparent text-[14px] font-semibold text-[#02060c] focus:outline-none pr-5 truncate"
                aria-label="Enter your delivery location"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#02060c] shrink-0 pointer-events-none" />
            </label>

            <div className="flex items-center bg-white rounded-[16px] h-14 px-4 shadow-md">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for restaurant, item, Instamart or Scenes"
                className="w-full bg-transparent text-[15px] font-medium text-[#02060c] placeholder:text-[#686b78] focus:outline-none pr-2"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-[12px] hover:bg-[#f0f0f5] flex items-center justify-center shrink-0"
                aria-label="Search"
              >
                <Search className="w-5 h-5 text-[#686b78]" />
              </button>
            </div>
          </form>

          {/* 3 Large Rounded Category Cards with hover scale */}
          <div className="mt-10 w-full grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              type="button"
              onClick={() => onOpenApp('swiggy-home')}
              className="group relative overflow-hidden rounded-[24px] bg-white text-left p-6 min-h-[240px] shadow-[0_18px_40px_rgba(2,6,12,0.16)] flex flex-col justify-between transition-transform duration-200 hover:scale-[1.02] active:scale-[0.99]"
            >
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-extrabold text-[24px] leading-tight text-[#02060c] tracking-tight">
                  FOOD DELIVERY
                </h2>
                <p className="text-[13px] font-semibold text-[#686b78]">
                  FROM CAMPUS RESTAURANTS
                </p>
                <span className="inline-block mt-1 px-2.5 py-1 rounded-[10px] bg-[#fff2e7] text-[#ff5200] text-[13px] font-bold">
                  UPTO 60% OFF
                </span>
              </div>
              <div className="relative z-10 mt-6 flex items-end justify-between">
                <span className="w-11 h-11 rounded-full bg-[#ff5200] text-white flex items-center justify-center shadow-sm">
                  <ArrowRight className="w-5 h-5" />
                </span>
                <div className="w-[126px] h-[106px] -mr-6 -mb-6 rounded-tl-[40px] overflow-hidden border-t-4 border-l-4 border-[#fff2e7]">
                  <img src={FOOD_IMAGES.punjabiAngithi} alt="Food Delivery" className="w-full h-full object-cover" />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenApp('instamart')}
              className="group relative overflow-hidden rounded-[24px] bg-white text-left p-6 min-h-[240px] shadow-[0_18px_40px_rgba(2,6,12,0.16)] flex flex-col justify-between transition-transform duration-200 hover:scale-[1.02] active:scale-[0.99]"
            >
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-extrabold text-[24px] leading-tight text-[#02060c] tracking-tight">
                  INSTAMART
                </h2>
                <p className="text-[13px] font-semibold text-[#686b78]">
                  INSTANT GROCERY · 14 MINS
                </p>
                <span className="inline-block mt-1 px-2.5 py-1 rounded-[10px] bg-[#eff6ff] text-[#2563eb] text-[13px] font-bold">
                  FREE GIFT ABOVE ₹699
                </span>
              </div>
              <div className="relative z-10 mt-6 flex items-end justify-between">
                <span className="w-11 h-11 rounded-full bg-[#ff5200] text-white flex items-center justify-center shadow-sm">
                  <ArrowRight className="w-5 h-5" />
                </span>
                <div className="w-[126px] h-[106px] -mr-6 -mb-6 rounded-tl-[40px] overflow-hidden bg-gradient-to-br from-[#dbeafe] to-[#fce7f3] flex items-center justify-center border-t-4 border-l-4 border-[#eff6ff]">
                  <ShoppingBasket className="w-14 h-14 text-[#2563eb]" />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenApp('beyond-gate')}
              className="group relative overflow-hidden rounded-[24px] bg-white text-left p-6 min-h-[240px] shadow-[0_18px_40px_rgba(2,6,12,0.16)] flex flex-col justify-between transition-transform duration-200 hover:scale-[1.02] active:scale-[0.99]"
            >
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-extrabold text-[24px] leading-tight text-[#02060c] tracking-tight">
                  DINEOUT
                </h2>
                <p className="text-[13px] font-semibold text-[#686b78]">
                  EAT OUT &amp; PARTY MODE
                </p>
                <span className="inline-block mt-1 px-2.5 py-1 rounded-[10px] bg-[#e8f7f0] text-[#0eaf79] text-[13px] font-bold">
                  UPTO 50% OFF
                </span>
              </div>
              <div className="relative z-10 mt-6 flex items-end justify-between">
                <span className="w-11 h-11 rounded-full bg-[#0eaf79] text-white flex items-center justify-center shadow-sm">
                  <ArrowRight className="w-5 h-5" />
                </span>
                <div className="w-[126px] h-[106px] -mr-6 -mb-6 rounded-tl-[40px] overflow-hidden bg-gradient-to-br from-[#d1fae5] to-[#f0fdf4] flex items-center justify-center border-t-4 border-l-4 border-[#ecfdf5]">
                  <Utensils className="w-14 h-14 text-[#0eaf79]" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Secondary Surface Strip: Campus+ Highlights */}
      <section className="bg-[#f0f0f5] py-10 px-4 sm:px-6 border-b border-[#e2e2e7]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Scenes (Live Events)',
              sub: 'Sufi nights, NYE plans & workshops',
              icon: Disc3,
              accent: '#ff5200',
              onClick: () => onOpenApp('scenes'),
            },
            {
              title: 'Campus+ Hub',
              sub: 'Mess Escape (5 free + ₹149 refill)',
              icon: Sparkles,
              accent: '#ff5200',
              onClick: () => onOpenApp('campus-home'),
            },
            {
              title: 'Party Mode (4–40)',
              sub: 'Packages from ₹249/hd & live split',
              icon: PartyPopper,
              accent: '#0eaf79',
              onClick: () => onOpenApp('beyond-gate', { partyMode: true }),
            },
            {
              title: 'Last-Call Bento',
              sub: 'Good food saved from ₹59',
              icon: Tag,
              accent: '#0eaf79',
              onClick: () => onOpenApp('last-call'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="rounded-[16px] bg-white border border-[#e2e2e7] p-4 text-left flex items-start gap-3 hover:scale-[1.02] transition-transform shadow-xs"
              >
                <span
                  className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: item.accent }}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-[18px] text-[#02060c] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-[#686b78] font-medium mt-0.5">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dark Footer (#02060c, 5 columns: Company, Contact, Available cities, Legal, Social) */}
      <footer className="bg-[#02060c] text-white mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-[10px] bg-[#ff5200] flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white fill-white/30" />
              </span>
              <span className="font-extrabold text-[16px]">Campus+</span>
            </div>
            <p className="text-[13px] text-[#9ca3af] leading-snug">
              Concept demo, not affiliated with Swiggy.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-[15px] text-white">Company</h4>
            <ul className="space-y-1.5 text-[13px] text-[#9ca3af]">
              <li><button type="button" onClick={onOpenGrowthStory} className="hover:text-white">Growth Story</button></li>
              <li><button type="button" onClick={onOpenStoryMode} className="hover:text-white">Story Mode</button></li>
              <li><button type="button" onClick={onOpenOpsCentre} className="hover:text-white">Unit Economics</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-[15px] text-white">Contact</h4>
            <ul className="space-y-1.5 text-[13px] text-[#9ca3af]">
              <li>Help &amp; Support</li>
              <li>Partner with us</li>
              <li>Campus Ambassadors</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-[15px] text-white">Available cities</h4>
            <ul className="space-y-1.5 text-[13px] text-[#9ca3af]">
              <li>Delhi (DTU Pilot)</li>
              <li>Mumbai</li>
              <li>Bengaluru</li>
              <li>Pilani</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-[15px] text-white">Legal</h4>
            <ul className="space-y-1.5 text-[13px] text-[#9ca3af]">
              <li>Terms &amp; Conditions</li>
              <li>Cookie Policy</li>
              <li>Privacy Policy</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-[15px] text-white">Social</h4>
            <ul className="space-y-1.5 text-[13px] text-[#9ca3af]">
              <li>
                <a href="https://youtu.be/Ca-KHTWL0LA" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  YouTube Podcast
                </a>
              </li>
              <li>Instagram</li>
              <li>LinkedIn</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 text-center text-[13px] text-[#9ca3af]">
          Swiggy Food for Thought 2.0 · Concept demo, not affiliated with Swiggy · Mock data &amp; mock payments only.
        </div>
      </footer>

      {/* Full-Screen Pop-up: "View the main prototype over here" */}
      {showProtoPopup && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#02060c]/82 backdrop-blur-md p-4 sm:p-6 animate-screen-in"
          role="dialog"
          aria-modal="true"
          aria-label="View the main prototype over here"
        >
          <div className="relative w-full max-w-[680px] rounded-[28px] bg-white text-[#02060c] shadow-[0_36px_96px_rgba(0,0,0,0.5)] overflow-hidden border border-[#e2e2e7]">
            {/* Bold Orange Top Banner */}
            <div className="bg-gradient-to-br from-[#ff5200] via-[#ff6217] to-[#ff7d38] px-6 sm:px-10 pt-8 pb-7 text-white relative">
              <button
                type="button"
                onClick={() => setShowProtoPopup(false)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                aria-label="Dismiss popup"
              >
                <X className="w-5 h-5 text-white" />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-[12px] font-bold tracking-wide mb-4">
                <MapPin className="w-3.5 h-3.5 fill-white/30" />
                <span>Swiggy Food for Thought 2.0</span>
              </div>

              <h2 className="font-extrabold text-[28px] sm:text-[42px] leading-[1.1] tracking-tight max-w-[16ch]">
                View the main prototype over here
              </h2>
              <p className="text-[14px] sm:text-[16px] text-white/95 font-medium mt-3 max-w-[46ch] leading-relaxed">
                Jump directly into the interactive campus super-app — Food, Instamart (14 mins), Dineout &amp; Party Mode, Mess Escape (₹149 refill), and Last-Call Bento.
              </p>
            </div>

            {/* Action Body */}
            <div className="px-6 sm:px-10 py-6 sm:py-8 bg-white space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Food Delivery', sub: 'Bolt & Campus+', bg: '#fff2e7', color: '#ff5200' },
                  { label: 'Instamart', sub: '14 mins · Gift', bg: '#eff6ff', color: '#2563eb' },
                  { label: 'Dineout', sub: 'Party Mode 4–40', bg: '#e8f7f0', color: '#0eaf79' },
                  { label: 'Scenes', sub: 'Campus Events', bg: '#f0f0f5', color: '#02060c' },
                ].map((chip) => (
                  <div
                    key={chip.label}
                    className="rounded-[14px] px-3 py-2.5 border border-[#e2e2e7]"
                    style={{ backgroundColor: chip.bg }}
                  >
                    <p className="font-extrabold text-[13px] leading-tight" style={{ color: chip.color }}>
                      {chip.label}
                    </p>
                    <p className="text-[11px] font-semibold text-[#686b78] mt-0.5">{chip.sub}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenApp('swiggy-home')}
                  className="flex-1 h-14 rounded-[14px] bg-[#ff5200] hover:bg-[#e64a00] text-white font-extrabold text-[16px] inline-flex items-center justify-center gap-2 shadow-[0_14px_30px_rgba(255,82,0,0.3)] transition-all active:scale-[0.98]"
                >
                  <span>Open Main Prototype</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenStoryMode}
                  className="h-14 px-6 rounded-[14px] bg-[#0eaf79] hover:bg-[#0b9668] text-white font-extrabold text-[15px] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] shrink-0"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Story Mode</span>
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowProtoPopup(false)}
                  className="text-[13px] font-semibold text-[#686b78] hover:text-[#02060c] underline underline-offset-4 transition-colors"
                >
                  Stay on landing page first
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
