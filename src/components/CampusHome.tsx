import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Clock,
  Coffee,
  MapPin,
  PiggyBank,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Ticket,
  TrendingUp,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  ChevronRight,
  Flame,
  MessageSquareHeart,
} from 'lucide-react';
import { AppState, MealSlot, MenuCatalogItem, PersonaProfile, ScreenId } from '../types';
import {
  computeMessMatchScore,
  formatClock,
  formatRupees,
  getCampusDropBenefitPaise,
  isBrunchWindowOpen,
  isItemAllowedForUser,
} from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { BottomSheet, SafeFoodImage, ScoreRing, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface CampusHomeProps {
  state: AppState;
  persona: PersonaProfile;
  catalog: MenuCatalogItem[];
  onNavigate: (s: ScreenId) => void;
  onAddToCart: (item: MenuCatalogItem) => void;
  onToggleMute: () => void;
  onMessFeedback: (day: AppState['demoDay'], slot: MealSlot, feedback: 'like' | 'dislike' | 'ate') => void;
  onOpenLaukiMoment: () => void;
  onMarkNotificationsRead: () => void;
  onToggleMessOff?: () => void;
  onSelectBreakMin?: (mins: 15 | 30 | 45 | 60) => void;
}

export const CampusHome: React.FC<CampusHomeProps> = ({
  state,
  persona,
  catalog,
  onNavigate,
  onAddToCart,
  onToggleMute,
  onMessFeedback,
  onOpenLaukiMoment,
  onMarkNotificationsRead,
  onToggleMessOff,
  onSelectBreakMin,
}) => {
  const [showWhySheet, setShowWhySheet] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [ateReinforce, setAteReinforce] = useState(false);
  const [lcSecLeft, setLcSecLeft] = useState(2 * 3600 + 18 * 60 + 44);

  useEffect(() => {
    const id = window.setInterval(() => setLcSecLeft((s) => (s > 1 ? s - 1 : 3600)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const lcHrs = Math.floor(lcSecLeft / 3600);
  const lcMins = String(Math.floor((lcSecLeft % 3600) / 60)).padStart(2, '0');
  const lcBoxesTotal = (state.lastCallBoxes || []).reduce((sum, b) => sum + b.boxesLeft, 0);

  const todayMenu = state.weeklyMenu[state.demoDay];
  const lunchMeal = todayMenu.lunch;
  const lunchMatch = computeMessMatchScore(lunchMeal, state.demoDay, state);
  const brunchOpen = isBrunchWindowOpen(state.demoHour, state.demoMinute);

  const escapesRemaining = state.escapeTickets.filter((t) => t.status !== 'redeemed').length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const liveDrop = state.campusDrops[0];
  const remainingForFree = Math.max(0, liveDrop.targetForFree - liveDrop.participants);
  const dropBenefit = getCampusDropBenefitPaise(liveDrop.participants, liveDrop.deliveryFeePaise);

  const spentPaise = state.orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.totalPaidPaise, 0);
  const totalSavedPaise = state.orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.discountSavedPaise + o.deliverySavedPaise, 0);
  const remainingBudgetPaise = Math.max(0, state.monthlyBudgetPaise - spentPaise);
  const budgetPct = Math.min(100, Math.round((spentPaise / Math.max(1, state.monthlyBudgetPaise)) * 100));

  const greetingTime = state.demoHour < 12 ? 'Good morning' : state.demoHour < 17 ? 'Good afternoon' : 'Good evening';

  const recs = catalog
    .filter((c) => isItemAllowedForUser(c, state.diet, state.allergies))
    .slice(0, 4);

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-20 animate-screen-in">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white px-4 pt-3 pb-2.5 border-b border-[#E9E9EB] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('swiggy-home')}
            className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0 active:scale-95"
            aria-label="Back to Swiggy home"
          >
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-[15px] text-[#FC8019] whitespace-nowrap">
                Campus+
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[#686B78]">
                {formatClock(state.demoHour, state.demoMinute)}
              </span>
            </div>
            <p className="text-[11px] text-[#686B78] truncate flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#FC8019] shrink-0" />
              {persona.campusShort} · {persona.residence}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center text-[#161616] active:scale-95"
            aria-label={state.voiceSettings.muted ? 'Unmute audio' : 'Mute audio'}
          >
            {state.voiceSettings.muted ? <VolumeX className="w-4 h-4 text-[#686B78]" /> : <Volume2 className="w-4 h-4 text-[#FC8019]" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowNotifs(true);
              onMarkNotificationsRead();
            }}
            className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center text-[#161616] relative active:scale-95"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF5200]" />
            )}
          </button>
        </div>
      </div>

      <div className="px-4 pt-3 space-y-3.5">
        {/* Greeting */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-[20px] font-extrabold text-[#161616] leading-tight">
              {greetingTime}, {persona.name}!
            </h1>
            <p className="text-[12px] text-[#686B78]">Let's see what's cooking today · {state.demoDay}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('food-dna')}
            className="text-[11px] font-bold text-[#FC8019] whitespace-nowrap"
          >
            Food DNA
          </button>
        </div>

        {/* HERO SECTION — Live Campus Community Trigger Alert */}
        <div className="rounded-[22px] bg-gradient-to-br from-[#16181F] via-[#1D202A] to-[#261914] p-4 text-white shadow-md border border-white/10">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FDBA74] bg-[#FC8019]/20 border border-[#FC8019]/35 px-2 py-0.5 rounded-full">
                <Flame className="w-3 h-3 text-[#FC8019]" />
                Community Trigger Alert
              </div>
              <h2 className="font-display font-extrabold text-[17px] leading-snug mt-2">
                18 students flagged Lauki &amp; watery dal today
              </h2>
              <p className="text-[11.5px] text-white/75 mt-1 leading-snug">
                Trending in Ramanujan Hostel. Matches your Mess Escape trigger list — activate Escape or check campus buzz.
              </p>
            </div>
            <div className="shrink-0">
              <SwiggyBuddy mood="disappointed" size={62} showShadow={false} />
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.play('ticket_tear');
                onNavigate('mess-escape');
              }}
              className="flex-1 h-10 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-extrabold text-[12px] active:scale-[0.98] transition-colors"
            >
              Activate Mess Escape
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.play('notify_alert');
                onNavigate('community');
              }}
              className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-display font-bold text-[11.5px] flex items-center gap-1.5 shrink-0"
            >
              <MessageSquareHeart className="w-3.5 h-3.5 text-[#FDBA74]" />
              Community
            </button>
          </div>
        </div>

        {/* Mess-Off Mode Strip ("Your Second Meal Plan") */}
        {state.messOff ? (
          <div className="rounded-2xl bg-[#FFF2E7] border border-[#FC8019]/40 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display font-extrabold text-[12.5px] text-[#C2410C]">
                Aaj mess off hai — Second Meal Plan ON
              </p>
              <p className="text-[10.5px] text-[#9A3412]">
                Campus AI leads with budget Promise Picks
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('campus-ai')}
                className="px-2.5 py-1.5 rounded-lg bg-[#FC8019] text-white text-[10.5px] font-bold"
              >
                Ask AI
              </button>
              <button
                type="button"
                onClick={onToggleMessOff}
                className="px-2 py-1.5 rounded-lg bg-white border border-[#FC8019]/30 text-[#C2410C] text-[10.5px] font-bold"
              >
                Off
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onToggleMessOff}
            className="w-full rounded-xl bg-white border border-[#E9E9EB] px-3.5 py-2 text-[11px] font-semibold text-[#686B78] flex items-center justify-between"
          >
            <span>Mess closed today? Enable &ldquo;Aaj mess off hai&rdquo; mode</span>
            <span className="font-bold text-[#FC8019]">Turn on</span>
          </button>
        )}

        {/* Break Bites Big Orange Card ("Class mein kitna time hai?") */}
        <div className="rounded-[20px] bg-gradient-to-br from-[#FC8019] to-[#FF5200] p-4 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold text-white/90">Break Bites · Class-Ready Promise</p>
              <h2 className="font-display font-extrabold text-[16px] leading-tight mt-0.5">
                Class mein kitna time hai?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('growth-story')}
              className="px-2.5 py-1 rounded-lg bg-white/20 text-[10.5px] font-bold text-white whitespace-nowrap shrink-0"
            >
              Growth Story
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5 mt-3">
            {([15, 30, 45, 60] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => {
                  onSelectBreakMin?.(min);
                  onNavigate('brunch-break');
                }}
                className="py-2 rounded-xl bg-white/95 hover:bg-white text-[#161616] font-display font-extrabold text-[11.5px] tabular-nums active:scale-95"
              >
                {min} min
              </button>
            ))}
          </div>
        </div>

        {/* Last-Call Bento Home Tile with Live Countdown */}
        <button
          type="button"
          onClick={() => onNavigate('last-call')}
          className="w-full rounded-[18px] bg-[#16181F] text-white p-3.5 text-left flex items-center justify-between gap-3 active:scale-[0.99]"
        >
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold text-[#6EE7B7]">
              Good food saved · From ₹59
            </p>
            <p className="font-display font-extrabold text-[14px] leading-snug mt-0.5">
              Last-Call Bento
            </p>
            <p className="text-[11px] text-white/75 tabular-nums truncate">
              Drop at 9:00 PM ({lcHrs}h {lcMins}m) · {lcBoxesTotal} boxes nearby
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[11px] shrink-0">
            View
          </span>
        </button>

        {/* Contextual Brunch Break Strip */}
        {brunchOpen && (
          <button
            type="button"
            onClick={() => onNavigate('brunch-break')}
            className="w-full rounded-[18px] bg-gradient-to-r from-[#3868D9] to-[#5380EA] p-3.5 text-white text-left flex items-center justify-between shadow-sm active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <Coffee className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-display font-extrabold text-[13px]">Missed breakfast? Make it brunch.</p>
                <p className="text-[11px] text-white/90">
                  Flat ₹75 OFF (min ₹149) · BRUNCH75 · {2 - state.brunchWeeklyUsed} left this week
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        )}

        {/* Section 2: Today's Mess Menu Horizontal Scroller */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-[14px] font-extrabold text-[#161616]">Today's Mess Menu</h3>
            <button
              type="button"
              onClick={() => onNavigate('mess-menu')}
              className="text-[11px] font-bold text-[#FC8019]"
            >
              Full week
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => {
              const meal = todayMenu[slot];
              const m = computeMessMatchScore(meal, state.demoDay, state);
              const fb = state.messFeedback[`${state.demoDay}_${slot}`];
              return (
                <div
                  key={slot}
                  className="w-[210px] shrink-0 bg-white rounded-2xl overflow-hidden border border-[#E9E9EB]"
                >
                  <div className="relative h-[88px] bg-[#F2F2F5]">
                    <SafeFoodImage src={meal.image} alt={meal.primaryDish} />
                    <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/75 to-transparent px-2.5 pb-1.5 flex items-end justify-between">
                      <span className="text-[11px] font-extrabold text-white capitalize">{slot}</span>
                      <span
                        className="text-[11px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded bg-white text-[#161616]"
                      >
                        {m.score}%
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="text-[10px] text-[#686B78] tabular-nums">{meal.timeRange}</p>
                    <p className="text-[12px] font-bold text-[#161616] truncate mt-0.5">
                      {meal.items.join(', ')}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] font-semibold" style={{ color: m.colorHex }}>
                        {m.score < 45 ? 'Escape candidate' : 'Good at mess'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onMessFeedback(state.demoDay, slot, 'like')}
                          className={`p-1 rounded-md ${fb === 'like' ? 'bg-[#1BA672]/15 text-[#1BA672]' : 'text-[#93959F] hover:text-[#1BA672]'}`}
                          aria-label={`Like ${slot}`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMessFeedback(state.demoDay, slot, 'dislike')}
                          className={`p-1 rounded-md ${fb === 'dislike' ? 'bg-[#FF5200]/15 text-[#FF5200]' : 'text-[#93959F] hover:text-[#FF5200]'}`}
                          aria-label={`Dislike ${slot}`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Mess Escape Ticket Wallet */}
        <button
          type="button"
          onClick={() => onNavigate('mess-escape')}
          className="w-full bg-white rounded-2xl p-3.5 border border-[#E9E9EB] text-left active:scale-[0.99]"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-[#FF5200]" />
              <h3 className="font-display text-[14px] font-extrabold text-[#161616]">Mess Escape Wallet</h3>
            </div>
            <span className="text-[11px] font-mono font-bold tabular-nums text-[#FF5200]">
              {persona.messVerified ? `${escapesRemaining}/5 left` : 'Locked'}
            </span>
          </div>

          {persona.messVerified ? (
            <>
              <div className="grid grid-cols-5 gap-1.5">
                {state.escapeTickets.map((t, i) => (
                  <div
                    key={t.id}
                    className={`h-9 rounded-lg flex flex-col items-center justify-center border border-dashed text-[10px] font-extrabold tabular-nums ${
                      t.status === 'redeemed'
                        ? 'bg-[#F2F2F5] border-[#D1D3DB] text-[#93959F] line-through'
                        : t.status === 'active'
                        ? 'bg-[#1BA672] border-[#1BA672] text-white'
                        : 'bg-[#FFF2E7] border-[#FC8019] text-[#FF5200]'
                    }`}
                  >
                    #{i + 1}
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-[#686B78] mt-2">
                30% off up to ₹50 (min ₹129) · Renews 1st of next month
              </p>
            </>
          ) : (
            <p className="text-[12px] text-[#686B78]">
              Claim a demo mess card to unlock 5 Escapes. You can still use Brunch Break, Community, Nearby Spots (≤ 5 km) & Drops.
            </p>
          )}
        </button>

        {/* Section 4: Quick Actions Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Campus AI', sub: 'RAG Promise', icon: Sparkles, screen: 'campus-ai' as ScreenId, accent: '#FC8019' },
            { label: 'Nudge Lab', sub: 'Push demo', icon: Bell, screen: 'nudge-lab' as ScreenId, accent: '#3868D9' },
            { label: 'Growth Story', sub: '4-step plan', icon: TrendingUp, screen: 'growth-story' as ScreenId, accent: '#1BA672' },
            { label: 'Mess Escape', sub: '30% off meals', icon: Ticket, screen: 'mess-escape' as ScreenId, accent: '#FF5200' },
            { label: 'Community', sub: 'Trigger alerts', icon: MessageSquareHeart, screen: 'community' as ScreenId, accent: '#E11D48' },
            { label: 'Squad Drops', sub: 'Split & save', icon: Users, screen: 'campus-drops' as ScreenId, accent: '#1BA672' },
            { label: 'Brunch Break', sub: 'Flat ₹75 off', icon: Coffee, screen: 'brunch-break' as ScreenId, accent: '#3868D9' },
            { label: 'Within 5 km', sub: 'Popular spots', icon: Utensils, screen: 'beyond-gate' as ScreenId, accent: '#FC8019' },
            { label: 'My Savings', sub: `${formatRupees(totalSavedPaise)} saved`, icon: PiggyBank, screen: 'savings' as ScreenId, accent: '#1BA672' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className="bg-white rounded-2xl p-3 border border-[#E9E9EB] text-left active:scale-95 transition-transform"
              >
                <Icon className="w-4 h-4 mb-1.5" style={{ color: item.accent }} />
                <p className="font-display font-bold text-[12px] text-[#161616] leading-tight truncate">{item.label}</p>
                <p className="text-[10px] text-[#686B78] mt-0.5 truncate">{item.sub}</p>
              </button>
            );
          })}
        </div>

        {/* Section 5: Live Campus Drop Card */}
        <button
          type="button"
          onClick={() => onNavigate('campus-drops')}
          className="w-full bg-white rounded-2xl p-3.5 border border-[#E9E9EB] text-left active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-[#1BA672]">LIVE CAMPUS DROP</p>
              <h3 className="font-display font-extrabold text-[14px] text-[#161616] mt-0.5">
                {liveDrop.title}
              </h3>
              <p className="text-[11px] text-[#686B78] mt-0.5">
                {liveDrop.windowLabel} · {liveDrop.collectionPoint}
              </p>
            </div>
            <ScoreRing
              score={Math.min(100, Math.round((liveDrop.participants / liveDrop.targetForFree) * 100))}
              size={58}
              strokeWidth={6}
              color="#1BA672"
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between pt-2.5 border-t border-[#F2F2F5] text-[11px]">
            <span className="font-semibold text-[#161616] tabular-nums">
              {liveDrop.participants} joined · {remainingForFree > 0 ? `${remainingForFree} more for free delivery` : 'Free delivery unlocked!'}
            </span>
            <span className="font-mono font-bold text-[#1BA672] tabular-nums">
              Save {formatRupees(dropBenefit || 2500)}
            </span>
          </div>
        </button>

        {/* Section 6: Recommended For You */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-[14px] font-extrabold text-[#161616]">Popular within 5 km</h3>
            <button
              type="button"
              onClick={() => onNavigate('beyond-gate')}
              className="text-[11px] font-bold text-[#FC8019]"
            >
              See all
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {recs.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-[#E9E9EB] flex flex-col">
                <div className="relative h-[96px] bg-[#F2F2F5]">
                  <SafeFoodImage src={item.image} alt={item.name} />
                </div>
                <div className="p-2.5 flex-1 flex flex-col">
                  <div className="flex items-center gap-1">
                    <VegIcon isVeg={item.isVeg} />
                    <p className="font-display font-bold text-[12px] text-[#161616] truncate">{item.name}</p>
                  </div>
                  <p className="text-[10px] text-[#686B78] truncate mt-0.5">{item.restaurantName}</p>
                  <div className="mt-auto pt-2 flex items-center justify-between">
                    <span className="font-mono font-extrabold text-[13px] text-[#161616] tabular-nums">
                      {formatRupees(item.pricePaise)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.play('food_pop');
                        onAddToCart(item);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[#1BA672] text-[#1BA672] font-display font-extrabold text-[11px] active:bg-[#1BA672] active:text-white"
                    >
                      ADD
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 7: Monthly Budget Progress */}
        <button
          type="button"
          onClick={() => onNavigate('savings')}
          className="w-full bg-white rounded-2xl p-3.5 border border-[#E9E9EB] text-left"
        >
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-[13px] text-[#161616] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#FC8019]" /> Monthly Food Budget
            </span>
            <span className="text-[11px] font-mono font-bold tabular-nums text-[#686B78]">
              {formatRupees(remainingBudgetPaise)} left
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#F2F2F5] mt-2.5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${budgetPct}%`,
                backgroundColor: budgetPct > 85 ? '#FF5200' : '#1BA672',
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-[#686B78] tabular-nums">
            <span>Spent {formatRupees(spentPaise)} of {formatRupees(state.monthlyBudgetPaise)}</span>
            <span className="text-[#1BA672] font-bold">{formatRupees(totalSavedPaise)} saved</span>
          </div>
        </button>

        {/* Campus Wrapped Entry */}
        <button
          type="button"
          onClick={() => onNavigate('wrapped')}
          className="w-full rounded-2xl bg-[#161616] text-white p-3.5 flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#FC8019]" />
            <div className="text-left">
              <p className="font-display font-extrabold text-[13px]">Your Campus Wrapped</p>
              <p className="text-[11px] text-white/70">Replay your monthly savings story</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-white/70" />
        </button>
      </div>

      {/* Why This Recommendation Bottom Sheet */}
      <BottomSheet
        open={showWhySheet}
        onClose={() => setShowWhySheet(false)}
        title="Why this recommendation?"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <ScoreRing score={lunchMatch.score} size={68} strokeWidth={6} color={lunchMatch.colorHex} />
            <div>
              <p className="font-display font-extrabold text-[16px] text-[#161616]">{lunchMatch.label}</p>
              <p className="text-[12px] text-[#686B78]">{lunchMeal.items.join(', ')}</p>
            </div>
          </div>

          {/* 40/25/20/15 Formula Breakdown */}
          <div className="rounded-2xl bg-[#F2F2F5] p-3.5 space-y-2 text-[12px]">
            {[
              { label: 'Food Preference (40%)', val: lunchMatch.preferenceScore },
              { label: 'Historical Satisfaction (25%)', val: lunchMatch.historyScore },
              { label: 'Timetable Compatibility (20%)', val: lunchMatch.timetableScore },
              { label: 'Menu Variety (15%)', val: lunchMatch.varietyScore },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="text-[#686B78]">{row.label}</span>
                <span className="font-mono font-bold tabular-nums text-[#161616]">{row.val}/100</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            {lunchMatch.explanations.map((exp) => (
              <p key={exp} className="text-[12px] text-[#161616] flex items-start gap-2">
                <span className="text-[#FC8019] font-bold">•</span>
                <span>{exp}</span>
              </p>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowWhySheet(false);
                onNavigate('mess-escape');
              }}
              className="col-span-2 h-11 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[12px]"
            >
              Find an alternative
            </button>
            <button
              type="button"
              onClick={() => {
                setShowWhySheet(false);
                setAteReinforce(true);
                onMessFeedback(state.demoDay, 'lunch', 'ate');
              }}
              className="h-11 rounded-xl border border-[#1BA672] text-[#1BA672] font-display font-bold text-[12px]"
            >
              Eat at mess
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowWhySheet(false)}
            className="w-full py-2 text-[12px] font-semibold text-[#686B78]"
          >
            Remind me later
          </button>
        </div>
      </BottomSheet>

      {/* Notifications Bottom Sheet */}
      <BottomSheet
        open={showNotifs}
        onClose={() => setShowNotifs(false)}
        title="Campus+ Updates · 3 Alert Sounds"
      >
        <div className="space-y-2.5">
          {state.notifications.map((n, idx) => {
            const soundKey = n.sound || (idx === 0 ? 'notify_brunch' : idx === 1 ? 'notify_alert' : 'notify_drop');
            const soundLabel =
              soundKey === 'notify_brunch'
                ? 'Sunrise Chime'
                : soundKey === 'notify_alert'
                ? 'Menu Alert Bell'
                : 'Group Drop Pop';
            const soundColor =
              soundKey === 'notify_brunch'
                ? '#3868D9'
                : soundKey === 'notify_alert'
                ? '#FF5200'
                : '#1BA672';

            return (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.play(soundKey);
                }}
                className="w-full text-left p-3 rounded-xl bg-[#F2F2F5] hover:bg-[#EAEAEF] border border-[#E9E9EB] transition-colors active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-[13px] text-[#161616] truncate">{n.title}</p>
                  <span className="text-[10px] text-[#686B78] tabular-nums flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" /> {n.time}
                  </span>
                </div>
                <p className="text-[12px] text-[#686B78] mt-1">{n.body}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: soundColor }}>
                  <Volume2 className="w-3 h-3" />
                  <span>Tap to play: {soundLabel}</span>
                </div>
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </div>
  );
};
