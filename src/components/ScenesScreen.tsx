import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  Music2,
  PartyPopper,
  Palette,
  Search,
  Sparkles,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import { PersonaProfile, ScreenId } from '../types';
import { FOOD_IMAGES } from '../data/campusData';
import { audioEngine } from '../lib/audio';
import { SwiggyTopTabs } from './SwiggyTopTabs';

interface ScenesScreenProps {
  persona: PersonaProfile;
  onNavigate: (s: ScreenId) => void;
  onOpenPartyMode: () => void;
}

interface SceneEvent {
  id: string;
  title: string;
  subtitle: string;
  venue: string;
  when: string;
  priceRupees: number;
  category: 'Christmas & more' | 'NYE Plans' | 'Music' | 'Parties' | 'Workshops' | 'Culinary';
  gradient: string;
  image: string;
}

const SCENE_EVENTS: SceneEvent[] = [
  {
    id: 'sc_sufi',
    title: 'Sufi Night · Techno Wali Qawwali',
    subtitle: 'Featuring Live Band & DJ Set',
    venue: 'Studio XO, Noida / Rohini Hub',
    when: 'Sat 26 Dec · 09:00 PM',
    priceRupees: 499,
    category: 'Music',
    gradient: 'from-[#5C3216] via-[#2C180B] to-[#0E0B0A]',
    image: FOOD_IMAGES.biryaniPot,
  },
  {
    id: 'sc_xmas',
    title: 'Christmas Acoustic & Cocoa Eve',
    subtitle: 'Open mic + bonfire desserts',
    venue: 'The Engineers Café Terrace',
    when: 'Thu 24 Dec · 07:00 PM',
    priceRupees: 249,
    category: 'Christmas & more',
    gradient: 'from-[#065F46] via-[#064E3B] to-[#071A14]',
    image: FOOD_IMAGES.paneerMeal,
  },
  {
    id: 'sc_nye',
    title: 'NYE 2027 Campus Countdown',
    subtitle: 'No-alcohol mocktail bar & laser show',
    venue: 'Sector 16 Courtyard Arena',
    when: 'Thu 31 Dec · 08:00 PM',
    priceRupees: 699,
    category: 'NYE Plans',
    gradient: 'from-[#9A3412] via-[#431407] to-[#120907]',
    image: FOOD_IMAGES.punjabiAngithi,
  },
  {
    id: 'sc_party',
    title: 'Hostel Freshers Glow Party',
    subtitle: 'Neon photobooth + DJ night',
    venue: 'Rohini High Street Club Deck',
    when: 'Fri 25 Dec · 08:30 PM',
    priceRupees: 349,
    category: 'Parties',
    gradient: 'from-[#6B21A8] via-[#3B0764] to-[#12061E]',
    image: FOOD_IMAGES.choleBhature,
  },
  {
    id: 'sc_workshop',
    title: 'Clay Pottery & Filter Coffee',
    subtitle: 'Beginner-friendly weekend workshop',
    venue: 'Dakshina Loft, Pocket B',
    when: 'Sun 27 Dec · 04:00 PM',
    priceRupees: 399,
    category: 'Workshops',
    gradient: 'from-[#854D0E] via-[#422006] to-[#140F05]',
    image: FOOD_IMAGES.southIndian,
  },
  {
    id: 'sc_culinary',
    title: 'Delhi Street-Food Tasting Table',
    subtitle: 'Chef-guided 6-course bite trail',
    venue: 'Bawana Culinary Pop-up',
    when: 'Sat 26 Dec · 01:00 PM',
    priceRupees: 299,
    category: 'Culinary',
    gradient: 'from-[#991B1B] via-[#450A0A] to-[#140606]',
    image: FOOD_IMAGES.alooParatha,
  },
];

const SCENE_CATEGORIES: Array<{
  name: SceneEvent['category'];
  bg: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { name: 'Christmas & more', bg: 'from-[#065F46] to-[#022C22]', icon: Sparkles },
  { name: 'NYE Plans', bg: 'from-[#EA580C] to-[#7C2D12]', icon: Disc3 },
  { name: 'Music', bg: 'from-[#1D4ED8] to-[#172554]', icon: Music2 },
  { name: 'Parties', bg: 'from-[#9333EA] to-[#3B0764]', icon: PartyPopper },
  { name: 'Workshops', bg: 'from-[#A16207] to-[#422006]', icon: Palette },
  { name: 'Culinary', bg: 'from-[#B91C1C] to-[#450A0A]', icon: Utensils },
];

export const ScenesScreen: React.FC<ScenesScreenProps> = ({
  persona,
  onNavigate,
  onOpenPartyMode,
}) => {
  const [posterIdx, setPosterIdx] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<SceneEvent | null>(null);
  const [bookedIds, setBookedIds] = useState<string[]>([]);

  const visibleEvents = search.trim()
    ? SCENE_EVENTS.filter(
        (e) =>
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.category.toLowerCase().includes(search.toLowerCase())
      )
    : SCENE_EVENTS;

  const activePoster = visibleEvents[posterIdx % Math.max(1, visibleEvents.length)] || SCENE_EVENTS[0];

  return (
    <div className="min-h-full bg-[#090A0F] text-white flex flex-col pb-12 animate-screen-in">
      {/* Dark Header matching Scenes screenshot */}
      <div className="sticky top-0 z-20 bg-[#0D0F16]/95 backdrop-blur-md px-3.5 pt-3 pb-2.5 border-b border-white/10">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="min-w-0">
            <p className="font-display font-extrabold text-[14px] text-white truncate">
              Home &gt;
            </p>
            <p className="text-[11px] text-white/60 truncate">
              {persona.hostelOrArea}, {persona.campusShort}
            </p>
          </div>
          <span className="px-2 py-1 rounded-lg bg-white/10 text-[10px] font-bold text-[#F9A8D4]">
            SCENES
          </span>
        </div>

        <SwiggyTopTabs
          active="scenes"
          theme="scenes"
          onSelect={(_tab, screen) => onNavigate(screen)}
        />

        <div className="mt-2.5 flex items-center bg-[#181B24] rounded-2xl h-10 px-3 border border-white/12">
          <Search className="w-4 h-4 text-white/55 mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPosterIdx(0);
            }}
            placeholder="Search nights, concerts, workshops"
            className="w-full bg-transparent text-[12.5px] text-white placeholder:text-white/45 focus:outline-none"
          />
        </div>
      </div>

      <div className="px-3.5 pt-4 space-y-5">
        {/* Tall Poster Carousel matching screenshot 3 */}
        <div className="space-y-3">
          <div className="relative rounded-[24px] overflow-hidden min-h-[340px] border border-white/15 shadow-2xl flex flex-col justify-end">
            <img
              src={activePoster.image}
              alt={activePoster.title}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className={`absolute inset-0 bg-gradient-to-t ${activePoster.gradient} opacity-90`} />

            <button
              type="button"
              onClick={() => setPosterIdx((i) => (i - 1 + visibleEvents.length) % visibleEvents.length)}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 flex items-center justify-center border border-white/15"
              aria-label="Previous event"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPosterIdx((i) => (i + 1) % visibleEvents.length)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 flex items-center justify-center border border-white/15"
              aria-label="Next event"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="relative z-10 p-5 space-y-2">
              <p className="text-[11px] font-bold tracking-wider uppercase text-[#FDBA74]">
                {activePoster.when}
              </p>
              <h2 className="font-display font-extrabold text-[26px] leading-[1.06] text-white">
                {activePoster.title}
              </h2>
              <p className="text-[12.5px] text-white/80">
                {activePoster.subtitle} · {activePoster.venue}
              </p>
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('coupon');
                    setSelectedEvent(activePoster);
                  }}
                  className="px-4 py-2 rounded-xl bg-white text-[#161616] font-display font-extrabold text-[12px] inline-flex items-center gap-1.5"
                >
                  <Ticket className="w-3.5 h-3.5 text-[#EC4899]" />
                  {bookedIds.includes(activePoster.id) ? 'Pass Booked' : `Book Pass · ₹${activePoster.priceRupees}`}
                </button>
                <button
                  type="button"
                  onClick={onOpenPartyMode}
                  className="px-3 py-2 rounded-xl bg-[#FC8019] text-white font-bold text-[11.5px]"
                >
                  Group Party
                </button>
              </div>
            </div>
          </div>

          {/* 1/6 Counter Pill */}
          <div className="flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
            <span className="px-2.5 py-0.5 rounded-full bg-white/12 text-[10.5px] font-mono font-bold text-white tabular-nums">
              {(posterIdx % Math.max(1, visibleEvents.length)) + 1}/{visibleEvents.length}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
          </div>
        </div>

        {/* 3-Column Glossy Category Tiles matching screenshot 3 */}
        <div className="grid grid-cols-3 gap-2.5">
          {SCENE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  const found = SCENE_EVENTS.find((e) => e.category === cat.name);
                  if (found) {
                    audioEngine.play('tap');
                    setSelectedEvent(found);
                  }
                }}
                className={`rounded-2xl bg-gradient-to-br ${cat.bg} p-3 min-h-[104px] text-left flex flex-col justify-between border border-white/12 shadow-md active:scale-[0.97] transition-transform`}
              >
                <p className="font-display font-extrabold text-[12px] leading-tight text-white">
                  {cat.name}
                </p>
                <div className="flex justify-end">
                  <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mock Event Pass Sheet */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedEvent.title}
        >
          <div
            className="w-full max-w-[340px] rounded-[24px] bg-[#161822] border border-white/15 p-5 space-y-3.5 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-bold text-[#F472B6]">{selectedEvent.category}</p>
                <h3 className="font-display font-extrabold text-[18px] leading-tight mt-0.5">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[12px] text-white/75">
              {selectedEvent.when} · {selectedEvent.venue}
            </p>
            <p className="text-[11px] text-white/55">
              Concept demo · Mock ticket only. No real payment is charged.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('verify_success');
                  setBookedIds((prev) =>
                    prev.includes(selectedEvent.id) ? prev : [...prev, selectedEvent.id]
                  );
                }}
                className="h-10 rounded-xl bg-[#EC4899] font-extrabold text-[12px]"
              >
                {bookedIds.includes(selectedEvent.id)
                  ? 'Pass Reserved ✓'
                  : `Mock Pass ₹${selectedEvent.priceRupees}`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedEvent(null);
                  onOpenPartyMode();
                }}
                className="h-10 rounded-xl bg-[#FC8019] font-extrabold text-[12px]"
              >
                Plan Group Party
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
