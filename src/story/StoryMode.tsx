import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Music,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppState } from '../types';
import { CATALOG_ITEMS, createInitialState, PERSONAS } from '../data/campusData';
import { calculateCheckoutTotals } from '../lib/engine';
import { STORY_CHAPTERS, STORY_IMAGES, STORY_SCENES } from './storyConfig';
import { storyAudio, StoryAudioState } from './storyAudio';
import {
  SceneDiscovery,
  SceneImpact,
  SceneProblem,
  SceneSetting,
  SceneTransformation,
} from './StoryScenes';
import { BrunchBreakScreen } from '../components/BrunchBreakScreen';
import { CommunityScreen } from '../components/CommunityScreen';
import { OnboardingFlow } from '../components/OnboardingFlow';
import { MessEscapeScreen } from '../components/MessEscapeScreen';
import { CampusDropsScreen } from '../components/CampusDropsScreen';
import { CartCheckoutScreen } from '../components/CartCheckoutScreen';
import { OrderTrackingScreen } from '../components/OrderTrackingScreen';
import { RiyaPartyStoryPlayer } from '../components/RiyaPartyStoryPlayer';
import { PartyGrowthSection } from '../components/PartyGrowthSection';

export type StoryPlaybackMode = 'autoplay' | 'interactive';

interface StoryModeProps {
  baseState: AppState;
  autoStart?: boolean;
  onExit: () => void;
  onComplete?: () => void;
  onOpenOpsCentre: () => void;
  onTryPartyMode?: () => void;
}

function buildSeededStoryState(): AppState {
  const s = createInitialState('hosteller');
  const dalItem = CATALOG_ITEMS.find((c) => c.id === 'pa_dal_makhani') || CATALOG_ITEMS[0];
  s.cart = [
    {
      id: 'story-dal',
      catalogId: dalItem.id,
      restaurantId: dalItem.restaurantId,
      restaurantName: dalItem.restaurantName,
      name: dalItem.name,
      pricePaise: dalItem.pricePaise,
      quantity: 1,
      image: dalItem.image,
      isVeg: dalItem.isVeg,
      isEscapeEligible: true,
    },
  ];
  s.activeTicketId = s.escapeTickets[0]?.id || null;
  s.escapeTickets = s.escapeTickets.map((t, i) =>
    i === 0 ? { ...t, status: 'active' } : t
  );
  s.selectedDropId = s.campusDrops[0].id;
  return s;
}

export const StoryMode: React.FC<StoryModeProps> = ({
  baseState,
  autoStart = false,
  onExit,
  onComplete,
  onOpenOpsCentre,
  onTryPartyMode,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState(autoStart);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playbackMode, setPlaybackMode] = useState<StoryPlaybackMode>('autoplay');
  const [isPlaying, setIsPlaying] = useState(autoStart);
  const [progressMs, setProgressMs] = useState(0);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [partyChapterOpen, setPartyChapterOpen] = useState(false);
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [verifySubView, setVerifySubView] = useState<'card' | 'wallet'>('card');
  const [checkoutSubView, setCheckoutSubView] = useState<'cart' | 'tracking'>('cart');
  const [audioState, setAudioState] = useState<StoryAudioState>({
    muted: false,
    voiceEnabled: true,
    musicEnabled: true,
    sfxEnabled: true,
  });

  // Isolated interactive sandbox state so Story Mode demonstrations never overwrite user session data
  const [demoState, setDemoState] = useState<AppState>(() => buildSeededStoryState());
  const demoPersona = PERSONAS[demoState.personaId];
  const scene = STORY_SCENES[sceneIdx];
  const chapterMeta = useMemo(
    () => STORY_CHAPTERS.find((c) => c.id === scene.chapter) || STORY_CHAPTERS[0],
    [scene.chapter]
  );

  const isProductScene = scene.chapter === 4;

  // Preload story photography once
  useEffect(() => {
    Object.values(STORY_IMAGES).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => {
      storyAudio.dispose();
    };
  }, []);

  // Sync audio prefs
  useEffect(() => {
    storyAudio.updateState(audioState);
  }, [audioState]);

  // Track fullscreen status
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Place a demo order when entering checkout scene in tracking mode
  const ensureDemoOrder = useCallback((state: AppState): AppState => {
    if (state.activeOrderId && state.orders.some((o) => o.id === state.activeOrderId)) {
      return state;
    }
    const drop = state.campusDrops.find((d) => d.id === state.selectedDropId) || state.campusDrops[0];
    const totals = calculateCheckoutTotals({
      cart: state.cart,
      activeTicketId: state.activeTicketId,
      messVerified: true,
      brunchCouponActive: false,
      brunchWeeklyUsed: 0,
      isBrunchOpen: true,
      selectedDrop: drop,
    });
    const orderId = 'ORD-DTU-STORY';
    return {
      ...state,
      activeOrderId: orderId,
      orders: [
        {
          id: orderId,
          createdAt: new Date().toISOString(),
          restaurantName: 'Punjabi Angithi',
          itemsSummary: 'Dal Makhani & Butter Naan Meal × 1',
          totalPaidPaise: totals.finalPayablePaise || 11500,
          foodSubtotalPaise: totals.foodSubtotalPaise || 14900,
          discountSavedPaise: totals.messEscapeDiscountPaise,
          deliverySavedPaise: totals.campusDropBenefitPaise,
          escapeUsed: totals.appliedBenefit === 'mess_escape',
          brunchUsed: false,
          dropJoined: true,
          dropId: drop.id,
          collectionPoint: drop.collectionPoint,
          qrCode: 'DTU-9042-BAY',
          status: 'on_the_way',
          stageIndex: 4,
          isIncremental: true,
          mealSlot: 'lunch',
        },
        ...state.orders,
      ],
    };
  }, []);

  const isPlayingRef = useRef(isPlaying);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Fire scene audio, music transition, and choreography whenever scene changes
  useEffect(() => {
    if (!started) return;
    setProgressMs(0);

    storyAudio.startOrTransitionMusic(chapterMeta.chordHz);
    storyAudio.playSfx(scene.sfxOnEnter);
    if (isPlayingRef.current) {
      storyAudio.playNarration(scene);
    }

    const timers: number[] = [];

    // Automated micro-interactions inside live Chapter 4 screens during Autoplay
    if (scene.kind === 'product-verify') {
      setVerifySubView('card');
      if (playbackMode === 'autoplay') {
        timers.push(window.setTimeout(() => setVerifySubView('wallet'), 5400));
      }
    }

    if (scene.kind === 'product-drops') {
      setDemoState((p) => ({
        ...p,
        campusDrops: p.campusDrops.map((d, i) =>
          i === 0 ? { ...d, participants: 17, hasUserJoined: false } : d
        ),
      }));
      if (playbackMode === 'autoplay') {
        [18, 19, 20].forEach((count, i) => {
          timers.push(
            window.setTimeout(() => {
              setDemoState((p) => ({
                ...p,
                campusDrops: p.campusDrops.map((d, idx) =>
                  idx === 0 ? { ...d, participants: count, hasUserJoined: count === 20 } : d
                ),
                selectedDropId: p.campusDrops[0].id,
              }));
              storyAudio.playSfx(count === 20 ? 'celebrate' : 'drop_step');
            }, 2800 + i * 2200)
          );
        });
      }
    }

    if (scene.kind === 'product-checkout') {
      setCheckoutSubView('cart');
      setDemoState((p) => {
        const dal = CATALOG_ITEMS.find((c) => c.id === 'pa_dal_makhani') || CATALOG_ITEMS[0];
        return {
          ...p,
          activeTicketId: p.escapeTickets[0]?.id || null,
          brunchCouponActive: false,
          selectedDropId: p.campusDrops[0].id,
          campusDrops: p.campusDrops.map((d, idx) =>
            idx === 0 ? { ...d, participants: Math.max(20, d.participants), hasUserJoined: true } : d
          ),
          cart:
            p.cart.length > 0
              ? p.cart
              : [
                  {
                    id: 'story-dal',
                    catalogId: dal.id,
                    restaurantId: dal.restaurantId,
                    restaurantName: dal.restaurantName,
                    name: dal.name,
                    pricePaise: dal.pricePaise,
                    quantity: 1,
                    image: dal.image,
                    isVeg: dal.isVeg,
                    isEscapeEligible: true,
                  },
                ],
        };
      });
      if (playbackMode === 'autoplay') {
        timers.push(
          window.setTimeout(() => {
            setDemoState((p) => ensureDemoOrder(p));
            storyAudio.playSfx('order_confirm');
            setCheckoutSubView('tracking');
          }, 6800)
        );
      }
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [sceneIdx, started, chapterMeta.chordHz, scene, playbackMode, ensureDemoOrder]);

  // Smooth Autoplay timer & progress bar; automatically return to normal home screen when story finishes
  const completionTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (completionTimerRef.current) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!started || !isPlaying || playbackMode !== 'autoplay') return;
    const stepMs = 100;
    const id = window.setInterval(() => {
      setProgressMs((prev) => {
        const next = prev + stepMs;
        if (next >= scene.durationMs) {
          if (sceneIdx < STORY_SCENES.length - 1) {
            setSceneIdx((idx) => idx + 1);
            return 0;
          }
          setIsPlaying(false);
          storyAudio.stopNarration();
          storyAudio.pauseMusic();
          if (onComplete) {
            completionTimerRef.current = window.setTimeout(() => {
              onComplete();
            }, 900);
          }
          return scene.durationMs;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [started, isPlaying, playbackMode, scene.durationMs, sceneIdx, onComplete]);

  const startStory = (mode: StoryPlaybackMode, startMuted = false) => {
    storyAudio.unlock();
    const nextAudio = { ...audioState, muted: startMuted };
    setAudioState(nextAudio);
    storyAudio.updateState(nextAudio);
    setPlaybackMode(mode);
    setDemoState(buildSeededStoryState());
    setSceneIdx(0);
    setProgressMs(0);
    setStarted(true);
    setIsPlaying(mode === 'autoplay');
    if (mode === 'interactive') {
      storyAudio.startOrTransitionMusic(STORY_CHAPTERS[0].chordHz);
    }
  };

  const togglePlay = useCallback(() => {
    storyAudio.unlock();
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        if (playbackMode === 'interactive') setPlaybackMode('autoplay');
        storyAudio.startOrTransitionMusic(chapterMeta.chordHz);
        storyAudio.playNarration(scene);
      } else {
        storyAudio.stopNarration();
        storyAudio.pauseMusic();
      }
      return next;
    });
  }, [chapterMeta.chordHz, playbackMode, scene]);

  const goToScene = useCallback((idx: number) => {
    storyAudio.unlock();
    const clamped = Math.max(0, Math.min(STORY_SCENES.length - 1, idx));
    storyAudio.stopNarration();
    setProgressMs(0);
    setSceneIdx(clamped);
    setChaptersOpen(false);
  }, []);

  const handleRestart = useCallback(() => {
    storyAudio.unlock();
    storyAudio.stopNarration();
    setDemoState(buildSeededStoryState());
    setSceneIdx(0);
    setProgressMs(0);
    setIsPlaying(playbackMode === 'autoplay');
  }, [playbackMode]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      (containerRef.current || document.documentElement).requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleExit = useCallback(() => {
    storyAudio.stopNarration();
    storyAudio.pauseMusic();
    onExit();
  }, [onExit]);

  // Keyboard shortcuts: Space, ArrowLeft, ArrowRight, Escape, M, F
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'Escape') {
        handleExit();
      } else if (!started) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startStory('autoplay', false);
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToScene(sceneIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToScene(sceneIdx - 1);
      } else if (e.key.toLowerCase() === 'm') {
        setAudioState((p) => ({ ...p, muted: !p.muted }));
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, sceneIdx, handleExit, togglePlay, goToScene, toggleFullscreen]);

  const scenePct = Math.min(100, (progressMs / Math.max(1, scene.durationMs)) * 100);
  const activeOrder = demoState.activeOrderId
    ? demoState.orders.find((o) => o.id === demoState.activeOrderId) || demoState.orders[0]
    : demoState.orders[0] || null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={containerRef}
        className="fixed inset-0 z-50 bg-[#0B0C0F] text-white flex flex-col overflow-hidden select-none"
      >
        {/* ---------- Pre-Roll Title Hook (User gesture enables clean audio) ---------- */}
        {!started ? (
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            <img
              src={STORY_IMAGES.campusGateDusk}
              alt="Delhi Technological University campus gate at golden hour"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0F] via-[#0B0C0F]/72 to-[#0B0C0F]/48" />

            <button
              type="button"
              onClick={handleExit}
              className="absolute top-5 right-5 z-20 h-10 px-4 rounded-lg bg-black/45 hover:bg-black/65 border border-white/15 text-white text-[13px] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              <span>Back to App</span>
            </button>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-w-3xl mx-auto px-6 text-center space-y-6"
            >
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#FDBA74]">
                <span>Swiggy Campus+</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="text-white/80">Interactive Product Film</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="font-mono text-white/75 tabular-nums">6 Chapters · ~1:50</span>
              </div>

              <h1
                className="font-display font-extrabold text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[1.03] tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                When the mess doesn’t work,{' '}
                <span className="text-[#FC8019]">Campus+</span> does.
              </h1>

              <p className="text-[16px] sm:text-[18px] text-white/78 max-w-xl mx-auto leading-relaxed">
                Follow Nimish through one real Tuesday at DTU — from a missed hostel breakfast to a consolidated ₹0 delivery lunch — using the working app itself.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startStory('autoplay', false)}
                  className="h-12 px-7 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-bold text-[14px] inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-lg"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Story</span>
                </button>
                <button
                  type="button"
                  onClick={() => startStory('interactive', false)}
                  className="h-12 px-6 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white font-display font-semibold text-[14px] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#FDBA74]" />
                  <span>Interactive Mode</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => startStory('autoplay', true)}
                className="text-[12.5px] text-white/60 hover:text-white underline underline-offset-4 transition-colors"
              >
                Watch muted with subtitles
              </button>
            </motion.div>
          </div>
        ) : (
          <>
            {/* ---------- Top Minimal Cinema Header ---------- */}
            <header className="absolute top-0 inset-x-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 bg-gradient-to-b from-[#0B0C0F]/90 via-[#0B0C0F]/45 to-transparent">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-display font-extrabold text-[15px] text-[#FC8019] whitespace-nowrap shrink-0">
                  Swiggy Campus+
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-white/30">·</span>
                <span className="hidden sm:inline text-[13px] text-white/80 truncate">
                  {chapterMeta.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Autoplay vs Interactive Switch */}
                <div className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-black/50 border border-white/12">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackMode('autoplay');
                      setIsPlaying(true);
                    }}
                    className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      playbackMode === 'autoplay' ? 'bg-[#FC8019] text-white' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    Autoplay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackMode('interactive');
                      setIsPlaying(false);
                      storyAudio.stopNarration();
                    }}
                    className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      playbackMode === 'interactive' ? 'bg-white text-[#161616]' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    Interactive
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    storyAudio.stopNarration();
                    setPartyChapterOpen(true);
                  }}
                  className="h-9 px-3 rounded-lg bg-[#FC8019] hover:bg-[#E06D0D] text-white text-[12px] font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <PartyPopper className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Riya&apos;s Birthday</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChaptersOpen((v) => !v)}
                  className="h-9 px-3 rounded-lg bg-black/45 hover:bg-black/65 border border-white/12 text-white text-[12.5px] font-medium flex items-center gap-1.5 whitespace-nowrap"
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Chapters</span>
                </button>

                <button
                  type="button"
                  onClick={handleExit}
                  className="h-9 px-3 rounded-lg bg-black/45 hover:bg-black/65 border border-white/12 text-white text-[12.5px] font-medium flex items-center gap-1.5 whitespace-nowrap"
                  aria-label="Exit Story Mode"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exit</span>
                </button>
              </div>
            </header>

            {/* ---------- Chapter Drawer Overlay ---------- */}
            <AnimatePresence>
              {chaptersOpen && (
                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.22 }}
                  className="absolute top-16 right-4 sm:right-6 z-40 w-[300px] max-h-[70vh] overflow-y-auto rounded-2xl bg-[#12141B]/95 backdrop-blur-lg border border-white/15 p-3 shadow-2xl"
                >
                  <div className="flex md:hidden items-center gap-1 p-1 rounded-lg bg-white/8 mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPlaybackMode('autoplay');
                        setIsPlaying(true);
                        setChaptersOpen(false);
                      }}
                      className={`flex-1 py-1.5 rounded-md text-[12px] font-semibold transition-colors ${
                        playbackMode === 'autoplay' ? 'bg-[#FC8019] text-white' : 'text-white/70'
                      }`}
                    >
                      Autoplay
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaybackMode('interactive');
                        setIsPlaying(false);
                        storyAudio.stopNarration();
                        setChaptersOpen(false);
                      }}
                      className={`flex-1 py-1.5 rounded-md text-[12px] font-semibold transition-colors ${
                        playbackMode === 'interactive' ? 'bg-white text-[#161616]' : 'text-white/70'
                      }`}
                    >
                      Interactive
                    </button>
                  </div>
                  <p className="text-[12px] font-semibold text-white/55 px-2 pb-2">Jump to scene</p>
                  <div className="space-y-1">
                    {STORY_SCENES.map((s) => {
                      const active = s.index === sceneIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => goToScene(s.index)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors ${
                            active ? 'bg-[#FC8019]/18 text-white' : 'text-white/75 hover:bg-white/8 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                            <span className={active ? 'text-[#FDBA74]' : 'text-white/45'}>
                              {String(s.index + 1).padStart(2, '0')} · Ch {s.chapter}
                            </span>
                            <span className="text-white/40">{Math.round(s.durationMs / 1000)}s</span>
                          </div>
                          <p className="text-[13px] font-semibold leading-snug mt-0.5 truncate">
                            {s.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setChaptersOpen(false);
                      setIsPlaying(false);
                      storyAudio.stopNarration();
                      setPartyChapterOpen(true);
                    }}
                    className="mt-3 w-full text-left px-3 py-2.5 rounded-xl bg-[#FC8019]/20 hover:bg-[#FC8019]/30 border border-[#FC8019]/40 text-white transition-colors"
                  >
                    <p className="text-[11px] font-mono text-[#FDBA74] flex items-center gap-1">
                      <PartyPopper className="w-3 h-3" /> Bonus Chapter · 8 scenes
                    </p>
                    <p className="text-[13px] font-bold leading-snug mt-0.5">
                      Riya&apos;s Birthday (Party Mode)
                    </p>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ---------- Main Cinema Stage ---------- */}
            <main className="relative flex-1 w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={scene.id}
                  initial={{ opacity: 0, scale: 1.015 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  {scene.kind === 'setting' && (
                    <SceneSetting scene={scene} isPlaying={isPlaying} onNext={() => goToScene(1)} />
                  )}

                  {scene.kind === 'problem' && (
                    <SceneProblem scene={scene} isPlaying={isPlaying} onNext={() => goToScene(2)} />
                  )}

                  {scene.kind === 'discovery' && (
                    <SceneDiscovery
                      scene={scene}
                      isPlaying={isPlaying}
                      onEnterProduct={() => goToScene(3)}
                    />
                  )}

                  {isProductScene && (
                    <div className="relative w-full h-full flex items-center bg-[#0F1117] overflow-y-auto no-scrollbar">
                      {/* Soft directional ambient light matching active feature */}
                      <div
                        className="pointer-events-none absolute -top-24 right-12 w-[520px] h-[520px] rounded-full blur-[140px] opacity-20"
                        style={{ backgroundColor: scene.accentHex }}
                      />

                      <div className="relative z-10 w-full max-w-[1260px] mx-auto px-5 sm:px-10 lg:px-14 pt-20 pb-36 lg:pb-28 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        {/* Left Editorial Narrative */}
                        <div className="lg:col-span-6 space-y-5">
                          <div className="flex flex-wrap items-center gap-x-3 text-[13px] font-medium tabular-nums">
                            <span style={{ color: scene.accentHex }}>Chapter 4</span>
                            <span aria-hidden="true" className="text-white/30">·</span>
                            <span className="font-mono text-white/75">{scene.timeStamp}</span>
                            <span aria-hidden="true" className="text-white/30">·</span>
                            <span className="text-white/60">{scene.location}</span>
                          </div>

                          <h2
                            className="font-display font-extrabold text-[clamp(1.9rem,3.6vw,3.15rem)] text-white leading-[1.06] tracking-tight"
                            style={{ textWrap: 'balance' }}
                          >
                            {scene.title}
                          </h2>

                          <p className="text-[16px] sm:text-[17px] text-white/80 leading-relaxed max-w-xl">
                            {scene.hook}
                          </p>

                          <p className="text-[14px] text-white/60 leading-relaxed max-w-lg pt-3 border-t border-white/12">
                            {scene.interactivePrompt}
                          </p>

                          {/* Contextual sub-view switchers for scenes that pair two real screens */}
                          {scene.kind === 'product-verify' && (
                            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/8 w-fit">
                              <button
                                type="button"
                                onClick={() => setVerifySubView('card')}
                                className={`px-3.5 py-2 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                                  verifySubView === 'card' ? 'bg-[#3868D9] text-white' : 'text-white/70 hover:text-white'
                                }`}
                              >
                                Claim Demo Card
                              </button>
                              <button
                                type="button"
                                onClick={() => setVerifySubView('wallet')}
                                className={`px-3.5 py-2 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                                  verifySubView === 'wallet' ? 'bg-[#FC8019] text-white' : 'text-white/70 hover:text-white'
                                }`}
                              >
                                5 Escape Passes
                              </button>
                            </div>
                          )}

                          {scene.kind === 'product-checkout' && (
                            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/8 w-fit">
                              <button
                                type="button"
                                onClick={() => setCheckoutSubView('cart')}
                                className={`px-3.5 py-2 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                                  checkoutSubView === 'cart' ? 'bg-[#FC8019] text-white' : 'text-white/70 hover:text-white'
                                }`}
                              >
                                Transparent Bill
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDemoState((p) => ensureDemoOrder(p));
                                  setCheckoutSubView('tracking');
                                }}
                                className={`px-3.5 py-2 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                                  checkoutSubView === 'tracking' ? 'bg-[#1BA672] text-white' : 'text-white/70 hover:text-white'
                                }`}
                              >
                                Live QR Tracking
                              </button>
                            </div>
                          )}

                          {/* Quick Product Chapter Steps */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[12.5px]">
                            {[
                              { idx: 3, label: 'Brunch' },
                              { idx: 4, label: 'Community' },
                              { idx: 5, label: 'Verify & Escape' },
                              { idx: 6, label: 'Campus Drops' },
                              { idx: 7, label: 'Bill & QR' },
                            ].map((step) => (
                              <button
                                key={step.idx}
                                type="button"
                                onClick={() => goToScene(step.idx)}
                                className={`font-semibold transition-colors whitespace-nowrap ${
                                  sceneIdx === step.idx
                                    ? 'text-[#FC8019] underline underline-offset-4'
                                    : 'text-white/50 hover:text-white'
                                }`}
                              >
                                {step.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Right: Live Functional App inside Sleek Device Frame */}
                        <div className="lg:col-span-6 flex justify-center">
                          <motion.div
                            initial={{ opacity: 0, y: 24, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                            className="w-full max-w-[390px] h-[540px] sm:h-[600px] lg:h-[calc(100vh-205px)] lg:max-h-[700px] bg-white text-[#161616] rounded-[36px] border-[7px] border-[#252834] shadow-[0_32px_90px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col select-text"
                          >
                            <div className="flex-1 overflow-y-auto phone-scroll relative">
                              {scene.kind === 'product-brunch' && (
                                <BrunchBreakScreen
                                  state={demoState}
                                  catalog={CATALOG_ITEMS}
                                  onBack={() => goToScene(2)}
                                  onNavigate={() => goToScene(7)}
                                  onSetClock={(h, m) =>
                                    setDemoState((p) => ({ ...p, demoHour: h, demoMinute: m }))
                                  }
                                  onSetBrunchUsed={(used) =>
                                    setDemoState((p) => ({ ...p, brunchWeeklyUsed: used }))
                                  }
                                  onApplyBrunchAndAdd={(item) => {
                                    setDemoState((p) => ({
                                      ...p,
                                      activeTicketId: null,
                                      brunchCouponActive: true,
                                      cart: [
                                        {
                                          id: `story-b-${item.id}`,
                                          catalogId: item.id,
                                          restaurantId: item.restaurantId,
                                          restaurantName: item.restaurantName,
                                          name: item.name,
                                          pricePaise: item.pricePaise,
                                          quantity: 1,
                                          image: item.image,
                                          isVeg: item.isVeg,
                                          isBrunchEligible: item.isBrunchEligible,
                                        },
                                      ],
                                    }));
                                    goToScene(7);
                                  }}
                                />
                              )}

                              {scene.kind === 'product-community' && (
                                <CommunityScreen
                                  state={demoState}
                                  persona={demoPersona}
                                  onBack={() => goToScene(3)}
                                  onNavigate={() => goToScene(5)}
                                  onActivateEscapeFromCommunity={() => {
                                    setVerifySubView('wallet');
                                    goToScene(5);
                                  }}
                                />
                              )}

                              {scene.kind === 'product-verify' && verifySubView === 'card' && (
                                <OnboardingFlow
                                  initialUniversity={demoPersona.university}
                                  initialStep={4}
                                  onComplete={() => setVerifySubView('wallet')}
                                  onSkipToHome={() => setVerifySubView('wallet')}
                                />
                              )}

                              {scene.kind === 'product-verify' && verifySubView === 'wallet' && (
                                <MessEscapeScreen
                                  state={demoState}
                                  persona={demoPersona}
                                  catalog={CATALOG_ITEMS}
                                  onBack={() => setVerifySubView('card')}
                                  onNavigate={() => goToScene(6)}
                                  onActivateTicket={(tid) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      activeTicketId: tid,
                                      brunchCouponActive: false,
                                      escapeTickets: p.escapeTickets.map((t) =>
                                        t.status === 'redeemed'
                                          ? t
                                          : { ...t, status: t.id === tid ? 'active' : 'available' }
                                      ),
                                    }))
                                  }
                                  onAddToCart={(item) => {
                                    setDemoState((p) => ({
                                      ...p,
                                      cart: [
                                        {
                                          id: `story-e-${item.id}`,
                                          catalogId: item.id,
                                          restaurantId: item.restaurantId,
                                          restaurantName: item.restaurantName,
                                          name: item.name,
                                          pricePaise: item.pricePaise,
                                          quantity: 1,
                                          image: item.image,
                                          isVeg: item.isVeg,
                                          isEscapeEligible: true,
                                        },
                                      ],
                                    }));
                                    goToScene(7);
                                  }}
                                />
                              )}

                              {scene.kind === 'product-drops' && (
                                <CampusDropsScreen
                                  state={demoState}
                                  onBack={() => goToScene(5)}
                                  onNavigate={() => goToScene(7)}
                                  onJoinDrop={(dropId) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      selectedDropId: dropId,
                                      campusDrops: p.campusDrops.map((d) =>
                                        d.id === dropId && !d.hasUserJoined
                                          ? {
                                              ...d,
                                              hasUserJoined: true,
                                              participants: d.participants + 1,
                                              avatars: [...d.avatars, 'NJ'],
                                            }
                                          : d
                                      ),
                                    }))
                                  }
                                  onSimulateJoinOne={(dropId) =>
                                    setDemoState((p) => ({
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

                              {scene.kind === 'product-checkout' && checkoutSubView === 'cart' && (
                                <CartCheckoutScreen
                                  state={demoState}
                                  persona={demoPersona}
                                  catalog={CATALOG_ITEMS}
                                  onBack={() => goToScene(6)}
                                  onNavigate={() => setCheckoutSubView('tracking')}
                                  onUpdateQty={(cartId, delta) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      cart: p.cart
                                        .map((c) => (c.id === cartId ? { ...c, quantity: c.quantity + delta } : c))
                                        .filter((c) => c.quantity > 0),
                                    }))
                                  }
                                  onAddToCart={(item) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      cart: [
                                        ...p.cart,
                                        {
                                          id: `story-c-${item.id}`,
                                          catalogId: item.id,
                                          restaurantId: item.restaurantId,
                                          restaurantName: item.restaurantName,
                                          name: item.name,
                                          pricePaise: item.pricePaise,
                                          quantity: 1,
                                          image: item.image,
                                          isVeg: item.isVeg,
                                          isEscapeEligible: true,
                                        },
                                      ],
                                    }))
                                  }
                                  onToggleTicket={(tid) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      activeTicketId: tid,
                                      brunchCouponActive: tid ? false : p.brunchCouponActive,
                                    }))
                                  }
                                  onToggleBrunchCoupon={(active) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      brunchCouponActive: active,
                                      activeTicketId: active ? null : p.activeTicketId,
                                    }))
                                  }
                                  onSelectDrop={(dropId) =>
                                    setDemoState((p) => ({ ...p, selectedDropId: dropId }))
                                  }
                                  onPlaceOrder={() => {
                                    setDemoState((p) => ensureDemoOrder(p));
                                    storyAudio.playSfx('order_confirm');
                                    setCheckoutSubView('tracking');
                                  }}
                                />
                              )}

                              {scene.kind === 'product-checkout' && checkoutSubView === 'tracking' && (
                                <OrderTrackingScreen
                                  order={activeOrder}
                                  escapesLeft={demoState.escapeTickets.filter((t) => t.status !== 'redeemed').length}
                                  onBack={() => setCheckoutSubView('cart')}
                                  onNavigate={() => goToScene(8)}
                                  onAdvanceStage={(oid) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      orders: p.orders.map((o) =>
                                        o.id === oid
                                          ? { ...o, stageIndex: Math.min(7, o.stageIndex + 1) }
                                          : o
                                      ),
                                    }))
                                  }
                                  onConfirmCollection={(oid) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      orders: p.orders.map((o) =>
                                        o.id === oid ? { ...o, stageIndex: 7, status: 'collected' } : o
                                      ),
                                    }))
                                  }
                                  onCancelOrder={(oid) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      orders: p.orders.map((o) =>
                                        o.id === oid ? { ...o, status: 'cancelled' } : o
                                      ),
                                    }))
                                  }
                                  onRateOrder={(oid, rating) =>
                                    setDemoState((p) => ({
                                      ...p,
                                      orders: p.orders.map((o) =>
                                        o.id === oid ? { ...o, userRating: rating } : o
                                      ),
                                    }))
                                  }
                                />
                              )}
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  )}

                  {scene.kind === 'transformation' && (
                    <SceneTransformation
                      scene={scene}
                      isPlaying={isPlaying}
                      onNext={() => goToScene(9)}
                    />
                  )}

                  {scene.kind === 'impact' && (
                    <SceneImpact
                      scene={scene}
                      isPlaying={isPlaying}
                      appState={baseState}
                      onExploreApp={handleExit}
                      onOpenOpsCentre={() => {
                        storyAudio.stopNarration();
                        storyAudio.pauseMusic();
                        onOpenOpsCentre();
                      }}
                      onRestart={handleRestart}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>

            {/* ---------- Bottom Synchronized Subtitles + Director Control Bar ---------- */}
            <footer className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#0B0C0F] via-[#0B0C0F]/92 to-transparent pt-6 pb-3.5 px-4 sm:px-6 space-y-2.5">
              {/* Subtitle line (always readable even when muted) */}
              <div className="max-w-3xl mx-auto text-center px-2">
                <p className="text-[13px] sm:text-[14px] text-white/90 leading-snug line-clamp-2">
                  {scene.caption}
                </p>
              </div>

              {/* Interactive Timeline (10 scenes grouped visually by progress) */}
              <div className="max-w-[1260px] mx-auto grid grid-cols-10 gap-1.5">
                {STORY_SCENES.map((s) => {
                  const done = s.index < sceneIdx;
                  const active = s.index === sceneIdx;
                  const fillPct = done ? 100 : active ? scenePct : 0;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToScene(s.index)}
                      className="group py-1.5 focus:outline-none"
                      aria-label={`Jump to scene ${s.index + 1}: ${s.title}`}
                      title={`${s.index + 1}. ${s.title}`}
                    >
                      <div className="h-1 w-full rounded-full bg-white/18 overflow-hidden group-hover:bg-white/30 transition-colors">
                        <div
                          className="h-full bg-[#FC8019] transition-all duration-100"
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Control Bar */}
              <div className="max-w-[1260px] mx-auto flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToScene(sceneIdx - 1)}
                    disabled={sceneIdx === 0}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 disabled:opacity-35 flex items-center justify-center transition-colors"
                    aria-label="Previous scene"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="h-9 px-3.5 rounded-lg bg-[#FC8019] hover:bg-[#E06D0D] text-white font-display font-bold text-[12.5px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    aria-label={isPlaying ? 'Pause story' : 'Play story'}
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToScene(sceneIdx + 1)}
                    disabled={sceneIdx === STORY_SCENES.length - 1}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 disabled:opacity-35 flex items-center justify-center transition-colors"
                    aria-label="Next scene"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToScene(Math.min(STORY_SCENES.length - 1, sceneIdx + 1))}
                    className="hidden sm:flex h-9 px-2.5 rounded-lg hover:bg-white/10 text-white/75 hover:text-white text-[12px] font-medium items-center gap-1 whitespace-nowrap"
                    title="Skip scene"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Skip</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 text-white/75 hover:text-white flex items-center justify-center transition-colors"
                    title="Restart story"
                    aria-label="Restart story"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-[12px] font-mono text-white/60 tabular-nums">
                  <span>
                    {String(sceneIdx + 1).padStart(2, '0')} / {STORY_SCENES.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans text-white/75">{chapterMeta.shortLabel}</span>
                </div>

                <div className="flex items-center gap-1.5 relative">
                  <button
                    type="button"
                    onClick={() => setAudioMenuOpen((v) => !v)}
                    className="h-9 px-2.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white text-[12px] font-medium flex items-center gap-1.5 whitespace-nowrap"
                    aria-label="Audio mixer"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Audio</span>
                  </button>

                  {audioMenuOpen && (
                    <div className="absolute bottom-12 right-0 w-52 rounded-xl bg-[#16181F] border border-white/15 p-3 shadow-2xl space-y-2 text-[12.5px]">
                      {[
                        { key: 'voiceEnabled' as const, label: 'Voiceover narration' },
                        { key: 'musicEnabled' as const, label: 'Background music' },
                        { key: 'sfxEnabled' as const, label: 'Interaction sounds' },
                      ].map((row) => (
                        <button
                          key={row.key}
                          type="button"
                          onClick={() =>
                            setAudioState((p) => ({ ...p, [row.key]: !p[row.key] }))
                          }
                          className="w-full flex items-center justify-between py-1 text-left"
                        >
                          <span className="text-white/85">{row.label}</span>
                          <span
                            className={`font-mono text-[11px] font-semibold ${
                              audioState[row.key] ? 'text-[#6EE7B7]' : 'text-white/40'
                            }`}
                          >
                            {audioState[row.key] ? 'On' : 'Off'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setAudioState((p) => ({ ...p, muted: !p.muted }))}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
                    aria-label={audioState.muted ? 'Unmute audio' : 'Mute audio'}
                  >
                    {audioState.muted ? (
                      <VolumeX className="w-4 h-4 text-white/60" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[#FC8019]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors"
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </footer>
          </>
        )}

        {/* Bonus Chapter Overlay: Riya's Birthday + Growth Visual */}
        <AnimatePresence>
          {partyChapterOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#0B0D12]/95 overflow-y-auto p-4 sm:p-8"
              role="dialog"
              aria-modal="true"
              aria-label="Riya's Birthday Story Chapter"
            >
              <div className="max-w-[1140px] mx-auto space-y-6 pb-10">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11.5px] font-bold text-[#FDBA74]">Story Mode · New Chapter</p>
                    <h2 className="font-display font-extrabold text-[22px] sm:text-[26px] text-white">
                      Riya&apos;s Birthday: one plan, eight students
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPartyChapterOpen(false)}
                    className="h-9 px-3.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[12.5px] font-bold flex items-center gap-1.5 shrink-0"
                  >
                    <X className="w-4 h-4" /> Close
                  </button>
                </div>

                <RiyaPartyStoryPlayer
                  onTryPartyMode={() => {
                    setPartyChapterOpen(false);
                    if (onTryPartyMode) onTryPartyMode();
                    else handleExit();
                  }}
                />

                <PartyGrowthSection
                  onTryPartyMode={() => {
                    setPartyChapterOpen(false);
                    if (onTryPartyMode) onTryPartyMode();
                    else handleExit();
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};
