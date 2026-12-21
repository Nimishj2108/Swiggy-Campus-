import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Coffee,
  Headphones,
  Home,
  Maximize2,
  MessageSquareHeart,
  Mic,
  Play,
  RotateCcw,
  Smartphone,
  Square,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AppMode,
  AppState,
  BuddyMood,
  DayKey,
  LastCallBox,
  LastCallReservation,
  MealSlot,
  MenuCatalogItem,
  OrderRecord,
  PersonaId,
  Restaurant,
  ScreenId,
} from './types';
import { CATALOG_ITEMS, createInitialState, FOOD_IMAGES, PERSONAS, RESTAURANTS } from './data/campusData';
import { calculateCheckoutTotals } from './lib/engine';
import { audioEngine, VOICE_LINES } from './lib/audio';
import { AudioSubtitleBar } from './components/SharedUI';
import { SwiggyHome } from './components/SwiggyHome';
import { OnboardingFlow } from './components/OnboardingFlow';
import { FoodDnaFlow } from './components/FoodDnaFlow';
import { CampusHome } from './components/CampusHome';
import { MessMenuScreen } from './components/MessMenuScreen';
import { BrunchBreakScreen } from './components/BrunchBreakScreen';
import { MessEscapeScreen } from './components/MessEscapeScreen';
import { CampusDropsScreen } from './components/CampusDropsScreen';
import { BeyondGateScreen } from './components/BeyondGateScreen';
import { CartCheckoutScreen } from './components/CartCheckoutScreen';
import { OrderTrackingScreen } from './components/OrderTrackingScreen';
import { SavingsWrappedScreen } from './components/SavingsWrappedScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AskBuddySheet } from './components/AskBuddySheet';
import { OperationsCentre } from './components/OperationsCentre';
import { NamasteSplash } from './components/NamasteSplash';
import { FeatureFilmScreen, FeatureListPanel, IntroducedFeature } from './components/FeatureShowcasePanel';
import { CommunityScreen } from './components/CommunityScreen';
import { StoryInviteModal } from './components/StoryInviteModal';
import { CampusAiScreen } from './components/CampusAiScreen';
import { NudgeLabScreen } from './components/NudgeLabScreen';
import { GrowthStoryScreen } from './components/GrowthStoryScreen';
import { GrowthStoryPage } from './components/GrowthStoryPage';
import { LastCallBentoScreen } from './components/LastCallBentoScreen';
import { SwiggyLandingPage } from './components/SwiggyLandingPage';
import { InstamartScreen } from './components/InstamartScreen';
import { ScenesScreen } from './components/ScenesScreen';
import { PromiseMissedSheet, PromiseRewardType } from './components/PromiseMissedSheet';
import { storyAudio } from './story/storyAudio';

const StoryMode = React.lazy(() =>
  import('./story/StoryMode').then((m) => ({ default: m.StoryMode }))
);

const STORAGE_KEY = 'swiggy_campus_plus_state_v1';

interface DemoScene {
  label: string;
  caption: string;
  durationMs: number;
  screen: ScreenId;
  mode?: AppMode;
}

const DEMO_SCENES: DemoScene[] = [
  { label: 'Scene 1 · Missed Breakfast', caption: '10:30 AM — Brunch Break ₹75 OFF within 5 km for students & all audiences', durationMs: 9000, screen: 'brunch-break' },
  { label: 'Scene 2 · Campus Community', caption: '18 students flag Lauki in hostel buzz — live alert triggers Mess Escape', durationMs: 11000, screen: 'community' },
  { label: 'Scene 3 · Mess Escape', caption: '5 monthly tickets unlocked — 30% off up to ₹50 on qualifying meals', durationMs: 10000, screen: 'mess-escape' },
  { label: 'Scene 4 · Popular Spots ≤ 5 km', caption: "Punjabi Angithi, Haldiram's & Biryani Blues — fast delivery, low fees", durationMs: 12000, screen: 'beyond-gate' },
  { label: 'Scene 5 · Campus Drops', caption: 'DTU Main Gate Drop animates 17 → 20 students — Free delivery unlocked!', durationMs: 12000, screen: 'campus-drops' },
  { label: 'Scene 6 · Checkout', caption: 'Dal Makhani ₹149 − ₹44.70 Escape + Free Delivery = Transparent bill', durationMs: 11000, screen: 'cart' },
  { label: 'Scene 7 · Live Tracking', caption: 'Consolidated campus drop tracked with QR code & pickup', durationMs: 10000, screen: 'tracking' },
  { label: 'Scene 8 · Intelligence Centre', caption: 'Swiggy unit economics, demand heatmap & consolidation math', durationMs: 12000, screen: 'campus-home', mode: 'ops' },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AppState>;
        return { ...createInitialState(parsed.personaId || 'hosteller'), ...parsed };
      }
    } catch {
      // Ignore corrupted localStorage
    }
    return createInitialState('hosteller');
  });

  const [mode, setMode] = useState<AppMode>('landing');
  const [screen, setScreen] = useState<ScreenId>('swiggy-home');
  const [showSplash, setShowSplash] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash !== '#/story' : true
  );
  const [showStoryInvite, setShowStoryInvite] = useState(false);
  const [hasSeenStoryInvite, setHasSeenStoryInvite] = useState(false);
  const [storyAutoStart, setStoryAutoStart] = useState(false);
  const [storyModeOpen, setStoryModeOpen] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#/story' : false
  );
  const [onboardingInitialStep, setOnboardingInitialStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [showLaukiOnOpen, setShowLaukiOnOpen] = useState(false);
  const [askBuddyOpen, setAskBuddyOpen] = useState(false);
  const [promiseMissedOpen, setPromiseMissedOpen] = useState(false);
  const [openPartyMode, setOpenPartyMode] = useState(false);
  const [lateOrderTitle, setLateOrderTitle] = useState('Dakshina Tiffin Co. · South Indian Breakfast Box');
  const [subtitle, setSubtitle] = useState<{ text: string; mood?: BuddyMood } | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [demoSceneIdx, setDemoSceneIdx] = useState<number>(-1);
  const demoTimerRef = useRef<number | null>(null);
  const storyInviteTimerRef = useRef<number | null>(null);

  const clearStoryInviteTimer = () => {
    if (storyInviteTimerRef.current) {
      window.clearTimeout(storyInviteTimerRef.current);
      storyInviteTimerRef.current = null;
    }
  };

  useEffect(() => () => clearStoryInviteTimer(), []);

  // Sync Story Mode with #/story hash route
  useEffect(() => {
    const onHash = () => setStoryModeOpen(window.location.hash === '#/story');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openStoryMode = (autoStart = false) => {
    stopGuidedDemo();
    clearStoryInviteTimer();
    audioEngine.stopSpeech();
    setShowSplash(false);
    setShowStoryInvite(false);
    setHasSeenStoryInvite(true);
    setStoryAutoStart(autoStart);
    if (autoStart) {
      storyAudio.unlock();
    }
    setStoryModeOpen(true);
    if (typeof window !== 'undefined' && window.location.hash !== '#/story') {
      window.history.pushState(null, '', '#/story');
    }
  };

  const closeStoryMode = () => {
    setStoryModeOpen(false);
    setStoryAutoStart(false);
    setShowStoryInvite(false);
    setMode('student');
    setScreen('swiggy-home');
    if (typeof window !== 'undefined' && window.location.hash === '#/story') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const persona = PERSONAS[state.personaId];

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Sync audio engine
  useEffect(() => {
    audioEngine.updateSettings(state.voiceSettings);
  }, [state.voiceSettings]);

  useEffect(() => {
    const offSub = audioEngine.onSubtitle(setSubtitle);
    const offSpk = audioEngine.onSpeaking(setSpeaking);
    return () => {
      offSub();
      offSpk();
    };
  }, []);

  // Stop speech when screen changes
  const navigate = (next: ScreenId) => {
    audioEngine.stopSpeech();
    setShowLaukiOnOpen(false);
    if (next === 'onboarding') {
      setOnboardingInitialStep(1);
    }
    setScreen(next);
  };

  const handleSelectShowcaseFeature = (feature: IntroducedFeature) => {
    stopGuidedDemo();
    audioEngine.stopSpeech();
    setShowLaukiOnOpen(false);
    setMode('student');
    if (feature.screen === 'onboarding' && feature.onboardingStep) {
      setOnboardingInitialStep(feature.onboardingStep);
    } else if (feature.screen === 'onboarding') {
      setOnboardingInitialStep(1);
    }
    setScreen(feature.screen);
  };

  // Persona switcher
  const switchPersona = (pid: PersonaId) => {
    audioEngine.unlock();
    audioEngine.play('tap');
    setState(createInitialState(pid));
    setScreen('campus-home');
  };

  const resetDemo = () => {
    stopGuidedDemo();
    audioEngine.play('tap');
    localStorage.removeItem(STORAGE_KEY);
    setState(createInitialState('hosteller'));
    setMode('student');
    setScreen('swiggy-home');
  };

  // Core handlers
  const handleAddCatalogItem = (item: MenuCatalogItem) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.catalogId === item.id);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) => (c.id === existing.id ? { ...c, quantity: c.quantity + 1 } : c)),
        };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          {
            id: `c-${item.id}-${Date.now()}`,
            catalogId: item.id,
            restaurantId: item.restaurantId,
            restaurantName: item.restaurantName,
            name: item.name,
            pricePaise: item.pricePaise,
            quantity: 1,
            image: item.image,
            isVeg: item.isVeg,
            isBrunchEligible: item.isBrunchEligible,
            isEscapeEligible: item.isEscapeEligible,
          },
        ],
      };
    });
  };

  const handleSwapLaukiPaneer = () => {
    setState((prev) => {
      const isLauki = prev.weeklyMenu.Tue.lunch.items.some((i) => i.toLowerCase().includes('lauki'));
      const nextLunch = isLauki
        ? {
            ...prev.weeklyMenu.Tue.lunch,
            items: ['Shahi Paneer', 'Pulao', 'Roti', 'Raita'],
            primaryDish: 'Shahi Paneer',
            image: FOOD_IMAGES.paneerMeal,
          }
        : {
            ...prev.weeklyMenu.Tue.lunch,
            items: ['Lauki', 'Yellow Dal', 'Rice', 'Chapati'],
            primaryDish: 'Lauki',
            image: FOOD_IMAGES.messLauki,
          };
      return {
        ...prev,
        messMatchSwappedToPaneer: isLauki,
        weeklyMenu: {
          ...prev.weeklyMenu,
          Tue: { ...prev.weeklyMenu.Tue, lunch: nextLunch },
        },
      };
    });
  };

  const handlePlaceOrder = () => {
    setState((prev) => {
      const p = PERSONAS[prev.personaId];
      const selectedDrop = prev.selectedDropId
        ? prev.campusDrops.find((d) => d.id === prev.selectedDropId) || null
        : null;
      const totals = calculateCheckoutTotals({
        cart: prev.cart,
        activeTicketId: prev.activeTicketId,
        messVerified: p.messVerified,
        brunchCouponActive: prev.brunchCouponActive,
        brunchWeeklyUsed: prev.brunchWeeklyUsed,
        isBrunchOpen: prev.demoHour >= 10 && prev.demoHour < 12,
        selectedDrop,
      });

      const orderId = `ORD-DTU-${Math.floor(1100 + Math.random() * 8800)}`;
      const itemsSummary = prev.cart.map((c) => `${c.name} × ${c.quantity}`).join(', ');
      const newOrder: OrderRecord = {
        id: orderId,
        createdAt: new Date().toISOString(),
        restaurantName: prev.cart[0]?.restaurantName || 'Punjabi Angithi',
        itemsSummary,
        totalPaidPaise: totals.finalPayablePaise,
        foodSubtotalPaise: totals.foodSubtotalPaise,
        discountSavedPaise: totals.messEscapeDiscountPaise + totals.brunchDiscountPaise,
        deliverySavedPaise: totals.campusDropBenefitPaise,
        escapeUsed: totals.appliedBenefit === 'mess_escape',
        brunchUsed: totals.appliedBenefit === 'brunch',
        dropJoined: Boolean(selectedDrop),
        dropId: selectedDrop?.id,
        collectionPoint: selectedDrop?.collectionPoint || prev.deliveryAddress,
        qrCode: `${orderId.slice(-4)}-DTU`,
        status: 'confirmed',
        stageIndex: 0,
        isIncremental: true,
        refundedTicketId: totals.appliedBenefit === 'mess_escape' ? prev.activeTicketId || undefined : undefined,
        mealSlot: prev.demoHour < 12 ? 'breakfast' : prev.demoHour < 16 ? 'lunch' : 'dinner',
      };

      const updatedTickets = prev.escapeTickets.map((t) =>
        totals.appliedBenefit === 'mess_escape' && t.id === prev.activeTicketId
          ? { ...t, status: 'redeemed' as const, redeemedDate: prev.demoDay, redeemedMeal: itemsSummary, discountPaise: totals.messEscapeDiscountPaise }
          : t
      );

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        activeOrderId: orderId,
        cart: [],
        escapeTickets: updatedTickets,
        activeTicketId: null,
        brunchCouponActive: false,
        brunchWeeklyUsed: totals.appliedBenefit === 'brunch' ? prev.brunchWeeklyUsed + 1 : prev.brunchWeeklyUsed,
      };
    });
    audioEngine.speak(VOICE_LINES.order_confirmed[state.voiceSettings.language], 'riding_scooter');
    navigate('tracking');
  };

  // Guided Cinematic Product Demonstration (~100s)
  const stopGuidedDemo = () => {
    if (demoTimerRef.current) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setDemoSceneIdx(-1);
    audioEngine.stopSpeech();
  };

  const runScene = (idx: number) => {
    if (idx >= DEMO_SCENES.length) {
      setDemoSceneIdx(-1);
      setMode('ops');
      return;
    }
    const sc = DEMO_SCENES[idx];
    setDemoSceneIdx(idx);
    if (sc.mode) setMode(sc.mode);
    else setMode('student');
    setScreen(sc.screen);

    const lang = state.voiceSettings.language;
    if (idx === 0) {
      setState((p) => ({ ...p, demoHour: 10, demoMinute: 30, brunchWeeklyUsed: 0 }));
      audioEngine.speak(VOICE_LINES.breakfast_missed[lang], 'waking');
    } else if (idx === 1) {
      audioEngine.play('notify_alert');
      audioEngine.speak(VOICE_LINES.low_match[lang], 'disappointed');
    } else if (idx === 2) {
      setShowLaukiOnOpen(false);
      audioEngine.play('ticket_tear');
      audioEngine.speak(VOICE_LINES.escape_activated[lang], 'jumping_out');
    } else if (idx === 3) {
      audioEngine.play('food_pop');
      audioEngine.speak(VOICE_LINES.meals_open[lang], 'excited');
    } else if (idx === 4) {
      audioEngine.speak(VOICE_LINES.drop_near[lang](3), 'excited');
      window.setTimeout(() => {
        setState((p) => ({
          ...p,
          campusDrops: p.campusDrops.map((d, i) =>
            i === 0 ? { ...d, participants: 20, hasUserJoined: true } : d
          ),
          selectedDropId: p.campusDrops[0].id,
        }));
        audioEngine.play('celebrate');
        audioEngine.speak(VOICE_LINES.drop_reached[lang], 'celebrating');
      }, 3600);
    } else if (idx === 5) {
      const mealItem = CATALOG_ITEMS.find((c) => c.id === 'pa_dal_makhani') || CATALOG_ITEMS[0];
      setState((p) => ({
        ...p,
        activeTicketId: p.escapeTickets.find((t) => t.status !== 'redeemed')?.id || null,
        selectedDropId: p.campusDrops[0].id,
        cart: [
          {
            id: 'demo-meal',
            catalogId: mealItem.id,
            restaurantId: mealItem.restaurantId,
            restaurantName: mealItem.restaurantName,
            name: mealItem.name,
            pricePaise: mealItem.pricePaise,
            quantity: 1,
            image: mealItem.image,
            isVeg: mealItem.isVeg,
            isEscapeEligible: true,
          },
        ],
      }));
    } else if (idx === 6) {
      handlePlaceOrder();
    } else if (idx === 7) {
      audioEngine.play('sonic_logo');
    }

    demoTimerRef.current = window.setTimeout(() => runScene(idx + 1), sc.durationMs);
  };

  const startGuidedDemo = () => {
    audioEngine.unlock();
    stopGuidedDemo();
    const fresh = createInitialState('hosteller');
    setState(fresh);
    runScene(0);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const activeOrder = state.activeOrderId
    ? state.orders.find((o) => o.id === state.activeOrderId) || state.orders[0]
    : state.orders[0] || null;

  const handleClaimPromiseReward = (reward: PromiseRewardType) => {
    setState((p) => {
      if (reward === 'points') {
        return { ...p, campusPoints: (p.campusPoints ?? 0) + 50 };
      }
      if (reward === 'skip_fee') {
        return { ...p, freeDeliveryUntil: 'Tomorrow, 11:59 PM' };
      }
      return {
        ...p,
        streakDays: (p.streakDays ?? 0) + 1,
        campusPoints: (p.campusPoints ?? 0) + 25,
      };
    });
  };

  const openSimulateLate = (orderTitle?: string) => {
    if (orderTitle) setLateOrderTitle(orderTitle);
    setPromiseMissedOpen(true);
  };

  const handleReserveLastCallBox = (
    box: LastCallBox,
    deliveryMode: 'pickup' | 'squad_delivery'
  ): LastCallReservation => {
    const isFirst = !state.hasFirstLastCallBonus;
    const code = `LC-${Math.floor(100 + Math.random() * 899)}`;
    const reservation: LastCallReservation = {
      id: `lcr_${Date.now()}`,
      boxId: box.id,
      restaurantName: box.restaurantName,
      itemName: box.itemName,
      paidRupees: box.lastCallPriceRupees,
      savedRupees: Math.max(0, box.regularPriceRupees - box.lastCallPriceRupees),
      mode: deliveryMode,
      pickupCode: code,
      eatBy: box.eatBy,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    setState((p) => {
      const awardFirst = !p.hasFirstLastCallBonus;
      return {
        ...p,
        lastCallBoxes: (p.lastCallBoxes ?? []).map((b) =>
          b.id === box.id ? { ...b, boxesLeft: Math.max(0, b.boxesLeft - 1) } : b
        ),
        mealsSavedCount: (p.mealsSavedCount ?? 0) + 1,
        campusPoints: (p.campusPoints ?? 0) + (awardFirst ? 30 : 0),
        hasFirstLastCallBonus: true,
        lastCallReservations: [reservation, ...(p.lastCallReservations ?? [])],
      };
    });
    if (isFirst) {
      audioEngine.play('celebrate');
    }
    return reservation;
  };

  const handleRefundLastCallReservation = (resId: string) => {
    setState((p) => {
      const target = (p.lastCallReservations ?? []).find((r) => r.id === resId);
      if (!target || target.status === 'refunded') return p;
      return {
        ...p,
        lastCallReservations: (p.lastCallReservations ?? []).map((r) =>
          r.id === resId ? { ...r, status: 'refunded' } : r
        ),
        lastCallBoxes: (p.lastCallBoxes ?? []).map((b) =>
          b.id === target.boxId ? { ...b, boxesLeft: b.boxesLeft + 1 } : b
        ),
        mealsSavedCount: Math.max(0, (p.mealsSavedCount ?? 0) - 1),
      };
    });
  };

  const handleAddRestaurantBox = (box: LastCallBox) => {
    setState((p) => ({
      ...p,
      lastCallBoxes: [box, ...(p.lastCallBoxes ?? [])],
    }));
  };

  const showCampusNav =
    mode === 'student' &&
    ['campus-home', 'community', 'mess-menu', 'mess-escape', 'brunch-break', 'campus-drops', 'beyond-gate', 'savings', 'profile', 'nudge-lab', 'growth-story', 'last-call'].includes(screen);

  const launchPartyMode = () => {
    setMode('student');
    setOpenPartyMode(true);
    navigate('beyond-gate');
  };

  const awardCampusPoints = (pts: number) => {
    setState((p) => ({ ...p, campusPoints: (p.campusPoints ?? 0) + pts }));
  };

  return (
    <div className="min-h-screen bg-[#ECEEF2] flex flex-col">
      {showSplash && !storyModeOpen && (
        <NamasteSplash
          onFinish={() => {
            setShowSplash(false);
            setMode('landing');
          }}
        />
      )}

      {showStoryInvite && !showSplash && !storyModeOpen && (
        <StoryInviteModal
          onStartStory={() => openStoryMode(true)}
          onDismiss={() => {
            setShowStoryInvite(false);
            setMode('student');
            setScreen('swiggy-home');
          }}
        />
      )}

      {storyModeOpen && (
        <React.Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-[#0B0C0F] text-white flex items-center justify-center font-display text-[15px]">
              Loading Story Mode…
            </div>
          }
        >
          <StoryMode
            baseState={state}
            autoStart={storyAutoStart}
            onExit={closeStoryMode}
            onComplete={closeStoryMode}
            onOpenOpsCentre={() => {
              closeStoryMode();
              setMode('ops');
            }}
            onTryPartyMode={() => {
              closeStoryMode();
              launchPartyMode();
            }}
          />
        </React.Suspense>
      )}

      {/* Discreet Presenter Control Bar (outside the mobile customer app; hidden on full-bleed landing page) */}
      {mode !== 'landing' && (
      <header className="hidden sm:flex items-center justify-between gap-4 px-5 h-[56px] bg-white border-b border-[var(--border)] shrink-0 z-40">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[#ff5200] flex items-center justify-center shrink-0 shadow-xs" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
              <path d="M12 2C7.8 2 4.5 5.3 4.5 9.4c0 5.3 6.6 11.7 6.9 12 .3.3.9.3 1.2 0 .3-.3 6.9-6.7 6.9-12C19.5 5.3 16.2 2 12 2zm0 9.6c-1.4 0-2.5-1.1-2.5-2.5s1.1-2.5 2.5-2.5 2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5z" />
            </svg>
          </span>
          <span className="font-display font-extrabold text-[15px] text-[#ff5200] whitespace-nowrap tracking-tight">
            Swiggy Food for Thought 2.0
          </span>
          <span className="text-[11px] text-[#686b78] whitespace-nowrap hidden xl:inline">
            Campus+ · DTU Prototype
          </span>
        </div>

        {/* Modes */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f0f0f5]">
          <button
            type="button"
            onClick={() => {
              stopGuidedDemo();
              setMode('student');
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap ${
              mode === 'student' && demoSceneIdx === -1 ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Student App
          </button>
          <button
            type="button"
            onClick={() => {
              stopGuidedDemo();
              setMode('growth');
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap ${
              mode === 'growth' ? 'bg-white text-[#FC8019] shadow-xs' : 'text-[#686B78] hover:text-[#161616]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Growth Story
          </button>
          <button
            type="button"
            onClick={() => openStoryMode(false)}
            className="px-3.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap bg-[#FC8019] text-white hover:bg-[#E06D0D] transition-colors shadow-xs"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Experience Story Mode</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopGuidedDemo();
              setMode('ops');
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap ${
              mode === 'ops' ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Intelligence Centre
          </button>
        </div>

        {/* View Podcast, Persona Switcher, Audio, Reset, Fullscreen */}
        <div className="flex items-center gap-2">
          <a
            href="https://youtu.be/Ca-KHTWL0LA"
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-2.5 rounded-lg border border-[#FC8019]/40 bg-[#FFF2E7] text-[#FF5200] text-[11px] font-bold flex items-center gap-1.5 hover:bg-[#FFE6D2] transition-colors whitespace-nowrap"
            title="Watch Podcast on YouTube"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>View Podcast</span>
          </a>
          <select
            value={state.personaId}
            onChange={(e) => switchPersona(e.target.value as PersonaId)}
            className="h-8 rounded-lg border border-[#E9E9EB] bg-[#F8F8FA] px-2 text-[11px] font-bold text-[#161616] focus:outline-none"
            aria-label="Switch persona"
          >
            <option value="hosteller">Hosteller (Nimish)</option>
            <option value="day_scholar">Day Scholar (Ananya)</option>
            <option value="pg_resident">PG Resident (Kabir)</option>
          </select>
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              setState((p) => ({
                ...p,
                voiceSettings: { ...p.voiceSettings, muted: !p.voiceSettings.muted },
              }));
            }}
            className="w-8 h-8 rounded-lg border border-[#E9E9EB] flex items-center justify-center text-[#161616]"
            title="Toggle Audio"
            aria-label="Toggle audio"
          >
            {state.voiceSettings.muted ? <VolumeX className="w-4 h-4 text-[#686B78]" /> : <Volume2 className="w-4 h-4 text-[#FC8019]" />}
          </button>
          <button
            type="button"
            onClick={resetDemo}
            className="w-8 h-8 rounded-lg border border-[#E9E9EB] flex items-center justify-center text-[#686B78] hover:text-[#161616]"
            title="Reset Demonstration"
            aria-label="Reset demo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-lg border border-[#E9E9EB] flex items-center justify-center text-[#686B78] hover:text-[#161616]"
            title="Fullscreen"
            aria-label="Fullscreen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>
      )}

      {/* Guided Demo Scene Caption Banner */}
      {demoSceneIdx >= 0 && (
        <div className="bg-[#161616] text-white px-4 py-2 flex items-center justify-between text-[12px] z-40">
          <div className="flex items-center gap-2 truncate">
            <span className="font-mono font-bold text-[#FC8019]">{DEMO_SCENES[demoSceneIdx].label}</span>
            <span className="text-white/80 truncate">— {DEMO_SCENES[demoSceneIdx].caption}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => runScene(demoSceneIdx + 1)}
              className="px-2.5 py-1 rounded bg-[#FC8019] text-white font-bold text-[11px]"
            >
              Next →
            </button>
            <button
              type="button"
              onClick={stopGuidedDemo}
              className="px-2 py-1 rounded bg-white/15 text-white text-[11px]"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: Landing Page, Ops Centre, Full Growth Story OR Centered Mobile Device Frame */}
      {mode === 'landing' ? (
        <SwiggyLandingPage
          onOpenApp={(targetScreen, opts) => {
            audioEngine.unlock();
            setMode('student');
            setOpenPartyMode(Boolean(opts?.partyMode));
            navigate(targetScreen);
            if (!hasSeenStoryInvite) {
              setHasSeenStoryInvite(true);
              clearStoryInviteTimer();
              storyInviteTimerRef.current = window.setTimeout(() => {
                setShowStoryInvite(true);
                storyInviteTimerRef.current = null;
              }, 2000);
            }
          }}
          onOpenGrowthStory={() => setMode('growth')}
          onOpenStoryMode={() => openStoryMode(false)}
          onOpenOpsCentre={() => setMode('ops')}
          popupEnabled={!showSplash && !storyModeOpen}
        />
      ) : mode === 'ops' ? (
        <OperationsCentre
          state={state}
          onSwapLaukiPaneer={handleSwapLaukiPaneer}
          onUpdateUnitEconomics={(partial) =>
            setState((p) => ({ ...p, unitEconomics: { ...p.unitEconomics, ...partial } }))
          }
          onUpdateConsolidation={(partial) =>
            setState((p) => ({ ...p, consolidation: { ...p.consolidation, ...partial } }))
          }
          onSwitchToStudent={() => setMode('student')}
        />
      ) : mode === 'growth' ? (
        <GrowthStoryPage
          onOpenStudentScreen={(targetScreen) => {
            setMode('student');
            navigate(targetScreen);
          }}
          onOpenOpsCentre={() => setMode('ops')}
          onSimulateLate={() => openSimulateLate('Dakshina Tiffin Co. · South Indian Breakfast Box')}
          onClaimReward={handleClaimPromiseReward}
          onBackToApp={() => setMode('student')}
          onTryPartyMode={launchPartyMode}
          onAwardPoints={awardCampusPoints}
        />
      ) : (
        <div className="flex-1 w-full max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-7 py-4 lg:py-5 flex flex-col lg:grid lg:grid-cols-[minmax(280px,1.18fr)_420px_minmax(280px,1.08fr)] gap-5 lg:gap-6 xl:gap-7 items-center lg:items-stretch">
          {/* LEFT: Prioritized Feature List with Larger Clear Fonts */}
          <div className="order-2 lg:order-1 w-full lg:h-[calc(100vh-96px)] lg:min-h-[680px] lg:max-h-[900px]">
            <FeatureListPanel
              screen={screen}
              mode={mode}
              onSelectFeature={handleSelectShowcaseFeature}
            />
          </div>

          {/* CENTER: Enlarged Smartphone Viewport matching equal panel height */}
          <div className="order-1 lg:order-2 w-full sm:w-[420px] h-[100dvh] lg:h-[calc(100vh-96px)] lg:min-h-[680px] lg:max-h-[900px] bg-white sm:rounded-[40px] sm:shadow-[0_28px_68px_rgba(22,22,22,0.2)] sm:border-[8px] sm:border-[#1E2026] relative overflow-hidden flex flex-col shrink-0 mx-auto">
            {/* Synchronized Buddy Talks Subtitle */}
            <AudioSubtitleBar
              subtitle={subtitle}
              speaking={speaking}
              onDismiss={() => setSubtitle(null)}
            />

            {/* Scrollable Active Screen */}
            <div className="flex-1 overflow-y-auto phone-scroll relative">
              {screen === 'swiggy-home' && (
                <SwiggyHome
                  state={state}
                  persona={persona}
                  restaurants={RESTAURANTS}
                  onOpenCampusPlus={() => {
                    audioEngine.unlock();
                    audioEngine.play('sonic_logo');
                    navigate('campus-home');
                  }}
                  onOpenStoryMode={() => openStoryMode(false)}
                  onOpenPartyMode={launchPartyMode}
                  onNavigate={navigate}
                  onAddQuickRestaurantItem={(restId) => {
                    const match = CATALOG_ITEMS.find((c) => c.restaurantId === restId) || CATALOG_ITEMS[0];
                    handleAddCatalogItem(match);
                    navigate('cart');
                  }}
                  onCycleAddress={() => {
                    const addresses = [
                      `${persona.hostelOrArea}, ${persona.campusShort}`,
                      'DTU Main Gate · Bay A, Rohini',
                      'Academic Block 3 · OAT Steps, DTU',
                    ];
                    const nextIdx = (addresses.indexOf(state.deliveryAddress) + 1) % addresses.length;
                    setState((p) => ({ ...p, deliveryAddress: addresses[nextIdx] }));
                  }}
                />
              )}

              {screen === 'onboarding' && (
                <OnboardingFlow
                  key={`onboarding-${onboardingInitialStep}`}
                  initialUniversity={persona.university}
                  initialStep={onboardingInitialStep}
                  onComplete={(data) => {
                    setState((p) => ({
                      ...p,
                      onboardingComplete: true,
                      voiceSettings: {
                        ...p.voiceSettings,
                        preference: data.voicePref,
                        voiceEnabled: data.voicePref === 'voice_and_sound',
                        sfxEnabled: data.voicePref !== 'silent',
                      },
                    }));
                    navigate('food-dna');
                  }}
                  onSkipToHome={() => navigate('campus-home')}
                />
              )}

              {screen === 'food-dna' && (
                <FoodDnaFlow
                  initialDiet={state.diet}
                  initialAllergies={state.allergies}
                  initialBudgetMaxPaise={state.mealMaxPaise}
                  onSave={(data) => {
                    setState((p) => ({
                      ...p,
                      likedFoods: data.liked,
                      skippedFoods: data.skipped,
                      occasionalFoods: data.occasional,
                      diet: data.diet,
                      allergies: data.allergies,
                      spiceLevel: data.spiceLevel,
                      mealMaxPaise: data.mealMaxPaise,
                      monthlyBudgetPaise: data.monthlyBudgetPaise,
                      foodDnaLabels: data.labels,
                    }));
                    navigate('campus-home');
                  }}
                  onBack={() => navigate('campus-home')}
                />
              )}

              {screen === 'campus-home' && (
                <CampusHome
                  state={state}
                  persona={persona}
                  catalog={CATALOG_ITEMS}
                  onNavigate={navigate}
                  onAddToCart={handleAddCatalogItem}
                  onToggleMute={() => {
                    audioEngine.unlock();
                    setState((p) => ({
                      ...p,
                      voiceSettings: { ...p.voiceSettings, muted: !p.voiceSettings.muted },
                    }));
                  }}
                  onMessFeedback={(day, slot, feedback) => {
                    setState((p) => ({
                      ...p,
                      messFeedback: { ...p.messFeedback, [`${day}_${slot}`]: feedback },
                    }));
                  }}
                  onOpenLaukiMoment={() => {
                    audioEngine.unlock();
                    setShowLaukiOnOpen(true);
                    setScreen('mess-menu');
                  }}
                  onMarkNotificationsRead={() =>
                    setState((p) => ({
                      ...p,
                      notifications: p.notifications.map((n) => ({ ...n, read: true })),
                    }))
                  }
                  onToggleMessOff={() => setState((p) => ({ ...p, messOff: !p.messOff }))}
                  onSelectBreakMin={(mins) => setState((p) => ({ ...p, selectedBreakMin: mins }))}
                />
              )}

              {screen === 'community' && (
                <CommunityScreen
                  state={state}
                  persona={persona}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onActivateEscapeFromCommunity={() => {
                    setState((p) => {
                      const nextTicket = p.escapeTickets.find((t) => t.status !== 'redeemed');
                      return {
                        ...p,
                        activeTicketId: nextTicket ? nextTicket.id : p.activeTicketId,
                        brunchCouponActive: false,
                        escapeTickets: p.escapeTickets.map((t) =>
                          t.status === 'redeemed'
                            ? t
                            : { ...t, status: nextTicket && t.id === nextTicket.id ? 'active' : 'available' }
                        ),
                      };
                    });
                    navigate('mess-escape');
                  }}
                />
              )}

              {screen === 'mess-menu' && (
                <MessMenuScreen
                  state={state}
                  initialShowLauki={showLaukiOnOpen}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onSwapLaukiPaneer={handleSwapLaukiPaneer}
                  onUpdateMenuItem={(day: DayKey, slot: MealSlot, items: string[], primaryDish: string) =>
                    setState((p) => ({
                      ...p,
                      weeklyMenu: {
                        ...p.weeklyMenu,
                        [day]: {
                          ...p.weeklyMenu[day],
                          [slot]: { ...p.weeklyMenu[day][slot], items, primaryDish },
                        },
                      },
                    }))
                  }
                  onConfirmMenu={(day, slot) =>
                    setState((p) => ({
                      ...p,
                      weeklyMenu: {
                        ...p.weeklyMenu,
                        [day]: {
                          ...p.weeklyMenu[day],
                          [slot]: { ...p.weeklyMenu[day][slot], confirmedCount: p.weeklyMenu[day][slot].confirmedCount + 1 },
                        },
                      },
                    }))
                  }
                  onSelectDay={(d) => setState((p) => ({ ...p, demoDay: d }))}
                />
              )}

              {screen === 'brunch-break' && (
                <BrunchBreakScreen
                  state={state}
                  catalog={CATALOG_ITEMS}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onSetClock={(h, m) => setState((p) => ({ ...p, demoHour: h, demoMinute: m }))}
                  onSetBrunchUsed={(used) => setState((p) => ({ ...p, brunchWeeklyUsed: used }))}
                  onApplyBrunchAndAdd={(item) => {
                    handleAddCatalogItem(item);
                    setState((p) => ({ ...p, activeTicketId: null, brunchCouponActive: true }));
                  }}
                  onSelectBreakMin={(mins) => setState((p) => ({ ...p, selectedBreakMin: mins }))}
                  onSimulateLate={openSimulateLate}
                />
              )}

              {screen === 'mess-escape' && (
                <MessEscapeScreen
                  state={state}
                  persona={persona}
                  catalog={CATALOG_ITEMS}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onActivateTicket={(tid) =>
                    setState((p) => ({
                      ...p,
                      activeTicketId: tid,
                      brunchCouponActive: tid ? false : p.brunchCouponActive,
                      escapeTickets: p.escapeTickets.map((t) =>
                        t.status === 'redeemed'
                          ? t
                          : { ...t, status: t.id === tid ? 'active' : 'available' }
                      ),
                    }))
                  }
                  onAddToCart={handleAddCatalogItem}
                  onBuyMoreTickets={() => {
                    audioEngine.unlock();
                    audioEngine.play('celebrate');
                    setState((p) => {
                      const startNum = p.escapeTickets.length + 1;
                      const packId = Date.now();
                      const extraTickets = Array.from({ length: 5 }, (_, idx) => ({
                        id: `esc-pack-${packId}-${idx}`,
                        ticketNumber: `ME-${String(startNum + idx).padStart(2, '0')}`,
                        status: 'available' as const,
                      }));
                      return {
                        ...p,
                        escapeTickets: [...p.escapeTickets, ...extraTickets],
                      };
                    });
                  }}
                />
              )}

              {screen === 'campus-drops' && (
                <CampusDropsScreen
                  state={state}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onJoinDrop={(dropId) =>
                    setState((p) => ({
                      ...p,
                      selectedDropId: dropId,
                      campusDrops: p.campusDrops.map((d) =>
                        d.id === dropId && !d.hasUserJoined
                          ? {
                              ...d,
                              hasUserJoined: true,
                              participants: d.participants + 1,
                              avatars: [...d.avatars, persona.name.slice(0, 2).toUpperCase()],
                            }
                          : d
                      ),
                    }))
                  }
                  onSimulateJoinOne={(dropId) =>
                    setState((p) => ({
                      ...p,
                      campusDrops: p.campusDrops.map((d) =>
                        d.id === dropId
                          ? {
                              ...d,
                              participants: d.participants + 1,
                              avatars: [...d.avatars, `S${d.participants + 1}`],
                            }
                          : d
                      ),
                    }))
                  }
                />
              )}

              {screen === 'beyond-gate' && (
                <BeyondGateScreen
                  restaurants={RESTAURANTS}
                  bookedTables={state.bookedTables}
                  onBack={() => {
                    setOpenPartyMode(false);
                    navigate('campus-home');
                  }}
                  initialPartyMode={openPartyMode}
                  onPartyModeChange={(isOpen) => setOpenPartyMode(isOpen)}
                  onAwardPoints={awardCampusPoints}
                  onNavigate={navigate}
                  onBookTable={(r: Restaurant, guests: number, slot: string) =>
                    setState((p) => ({
                      ...p,
                      bookedTables: [
                        { restaurantId: r.id, restaurantName: r.name, guests, slot, confirmedAt: new Date().toISOString() },
                        ...p.bookedTables,
                      ],
                    }))
                  }
                />
              )}

              {screen === 'cart' && (
                <CartCheckoutScreen
                  state={state}
                  persona={persona}
                  catalog={CATALOG_ITEMS}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onUpdateQty={(cartId, delta) =>
                    setState((p) => ({
                      ...p,
                      cart: p.cart
                        .map((c) => (c.id === cartId ? { ...c, quantity: c.quantity + delta } : c))
                        .filter((c) => c.quantity > 0),
                    }))
                  }
                  onAddToCart={handleAddCatalogItem}
                  onToggleTicket={(tid) =>
                    setState((p) => ({ ...p, activeTicketId: tid, brunchCouponActive: tid ? false : p.brunchCouponActive }))
                  }
                  onToggleBrunchCoupon={(active) =>
                    setState((p) => ({ ...p, brunchCouponActive: active, activeTicketId: active ? null : p.activeTicketId }))
                  }
                  onSelectDrop={(dropId) => setState((p) => ({ ...p, selectedDropId: dropId }))}
                  onPlaceOrder={handlePlaceOrder}
                />
              )}

              {screen === 'tracking' && (
                <OrderTrackingScreen
                  order={activeOrder}
                  escapesLeft={state.escapeTickets.filter((t) => t.status !== 'redeemed').length}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onAdvanceStage={(oid) =>
                    setState((p) => ({
                      ...p,
                      orders: p.orders.map((o) => {
                        if (o.id !== oid) return o;
                        const nextStage = Math.min(7, o.stageIndex + 1);
                        return { ...o, stageIndex: nextStage, status: nextStage === 7 ? 'collected' : 'on_the_way' };
                      }),
                    }))
                  }
                  onConfirmCollection={(oid) =>
                    setState((p) => ({
                      ...p,
                      orders: p.orders.map((o) =>
                        o.id === oid ? { ...o, stageIndex: 7, status: 'collected' } : o
                      ),
                    }))
                  }
                  onCancelOrder={(oid) =>
                    setState((p) => {
                      const ord = p.orders.find((o) => o.id === oid);
                      return {
                        ...p,
                        orders: p.orders.map((o) => (o.id === oid ? { ...o, status: 'cancelled' } : o)),
                        escapeTickets: ord?.refundedTicketId
                          ? p.escapeTickets.map((t) =>
                              t.id === ord.refundedTicketId ? { ...t, status: 'available' } : t
                            )
                          : p.escapeTickets,
                      };
                    })
                  }
                  onRateOrder={(oid, rating) =>
                    setState((p) => ({
                      ...p,
                      orders: p.orders.map((o) => (o.id === oid ? { ...o, userRating: rating } : o)),
                    }))
                  }
                />
              )}

              {(screen === 'savings' || screen === 'wrapped') && (
                <SavingsWrappedScreen
                  state={state}
                  mode={screen === 'wrapped' ? 'wrapped' : 'savings'}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                />
              )}

              {screen === 'profile' && (
                <ProfileScreen
                  state={state}
                  persona={persona}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onUpdateAudio={(partial) =>
                    setState((p) => ({ ...p, voiceSettings: { ...p.voiceSettings, ...partial } }))
                  }
                  onToggleMonthEnd={() => setState((p) => ({ ...p, monthEndMode: !p.monthEndMode }))}
                />
              )}

              {screen === 'campus-ai' && (
                <CampusAiScreen
                  state={state}
                  persona={persona}
                  catalog={CATALOG_ITEMS}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onAddToCart={handleAddCatalogItem}
                  onSimulateLate={openSimulateLate}
                />
              )}

              {screen === 'nudge-lab' && (
                <NudgeLabScreen
                  state={state}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onPushSent={(trigger) =>
                    setState((p) => ({
                      ...p,
                      dailyPushCount: Math.min(2, (p.dailyPushCount ?? 0) + 1),
                      messOff: trigger.setsMessOff ? true : p.messOff,
                      monthEndMode: trigger.setsMonthEnd ? true : p.monthEndMode,
                    }))
                  }
                  onToggleMutePushes={() => setState((p) => ({ ...p, pushMuted: !p.pushMuted }))}
                  onResetPushCount={() => setState((p) => ({ ...p, dailyPushCount: 0 }))}
                  onSelectBreakMin={(mins) => setState((p) => ({ ...p, selectedBreakMin: mins }))}
                  onOpenPromiseMissed={() => openSimulateLate('Dakshina Tiffin Co. · South Indian Breakfast Box')}
                />
              )}

              {screen === 'growth-story' && (
                <GrowthStoryScreen
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                />
              )}

              {screen === 'last-call' && (
                <LastCallBentoScreen
                  state={state}
                  onBack={() => navigate('campus-home')}
                  onNavigate={navigate}
                  onReserveBox={handleReserveLastCallBox}
                  onRefundReservation={handleRefundLastCallReservation}
                  onAddRestaurantBox={handleAddRestaurantBox}
                />
              )}

              {screen === 'instamart' && (
                <InstamartScreen
                  state={state}
                  persona={persona}
                  onNavigate={navigate}
                  onAddToCart={handleAddCatalogItem}
                  onUpdateCartQty={(catalogId, delta) =>
                    setState((p) => ({
                      ...p,
                      cart: p.cart
                        .map((c) => (c.catalogId === catalogId ? { ...c, quantity: c.quantity + delta } : c))
                        .filter((c) => c.quantity > 0),
                    }))
                  }
                />
              )}

              {screen === 'scenes' && (
                <ScenesScreen
                  persona={persona}
                  onNavigate={navigate}
                  onOpenPartyMode={launchPartyMode}
                />
              )}
            </div>

            {/* Floating Ask Buddy / Campus AI Mic FAB */}
            {screen !== 'cart' &&
              screen !== 'onboarding' &&
              screen !== 'food-dna' &&
              screen !== 'wrapped' &&
              screen !== 'campus-ai' &&
              screen !== 'instamart' &&
              screen !== 'scenes' && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.play('food_pop');
                  navigate('campus-ai');
                }}
                className="absolute right-3.5 bottom-[72px] z-30 h-11 px-3.5 rounded-full bg-[#161616] text-white shadow-lg flex items-center gap-1.5 font-display font-bold text-[12px] active:scale-95 transition-transform border border-white/15"
                aria-label="Open Campus AI Buddy"
              >
                <Mic className="w-4 h-4 text-[#FC8019]" />
                <span>Campus AI</span>
              </button>
            )}

            {/* Persistent Campus+ Bottom Navigation */}
            {showCampusNav && (
              <nav className="absolute bottom-0 inset-x-0 bg-white border-t border-[#E9E9EB] grid grid-cols-5 h-[58px] items-center z-30">
                {(
                  [
                    { id: 'campus-home', label: 'Home', icon: Home },
                    { id: 'community', label: 'Community', icon: MessageSquareHeart },
                    { id: 'brunch-break', label: 'Brunch', icon: Coffee },
                    { id: 'campus-drops', label: 'Drops', icon: Users },
                    { id: 'profile', label: 'Profile', icon: User },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = screen === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => navigate(tab.id)}
                      className={`flex flex-col items-center ${active ? 'text-[#FC8019]' : 'text-[#686B78]'}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className={`text-[10px] mt-1 ${active ? 'font-bold' : 'font-semibold'}`}>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Ask Buddy Voice & Text Assistant Sheet */}
            <AskBuddySheet
              open={askBuddyOpen}
              onClose={() => setAskBuddyOpen(false)}
              state={state}
              persona={persona}
              catalog={CATALOG_ITEMS}
              restaurants={RESTAURANTS}
              onAddToCart={handleAddCatalogItem}
              onNavigate={navigate}
              onJoinDrop={(dropId) =>
                setState((p) => ({
                  ...p,
                  selectedDropId: dropId,
                  campusDrops: p.campusDrops.map((d) =>
                    d.id === dropId && !d.hasUserJoined
                      ? { ...d, hasUserJoined: true, participants: d.participants + 1 }
                      : d
                  ),
                }))
              }
            />
          </div>

          {/* RIGHT: Dotted Cinema Film Screen ("The feature you are viewing") */}
          <div className="order-3 w-full lg:h-[calc(100vh-96px)] lg:min-h-[680px] lg:max-h-[900px] pb-6 lg:pb-0">
            <FeatureFilmScreen screen={screen} mode={mode} />
          </div>
        </div>
      )}

      {/* Class-Ready Promise Missed Reward Sheet */}
      <PromiseMissedSheet
        open={promiseMissedOpen}
        onClose={() => setPromiseMissedOpen(false)}
        onClaimReward={handleClaimPromiseReward}
        orderTitle={lateOrderTitle}
      />
    </div>
  );
}
