import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  RefreshCw,
  AlertTriangle,
  ThumbsUp,
} from 'lucide-react';
import { AppState, DayKey, MealSlot, ScreenId } from '../types';
import { DAYS_ORDER, FOOD_IMAGES } from '../data/campusData';
import { calcTimetableOverlap, computeMessMatchScore } from '../lib/engine';
import { audioEngine, VOICE_LINES } from '../lib/audio';
import { BottomSheet, SafeFoodImage, ScoreRing } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface MessMenuScreenProps {
  state: AppState;
  initialShowLauki?: boolean;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onSwapLaukiPaneer: () => void;
  onUpdateMenuItem: (day: DayKey, slot: MealSlot, items: string[], primaryDish: string) => void;
  onConfirmMenu: (day: DayKey, slot: MealSlot) => void;
  onSelectDay: (day: DayKey) => void;
}

export const MessMenuScreen: React.FC<MessMenuScreenProps> = ({
  state,
  initialShowLauki = false,
  onBack,
  onNavigate,
  onSwapLaukiPaneer,
  onUpdateMenuItem,
  onConfirmMenu,
  onSelectDay,
}) => {
  const [tab, setTab] = useState<'menu' | 'timetable' | 'heatmap'>('menu');
  const [showLaukiModal, setShowLaukiModal] = useState(initialShowLauki);
  const [tiffinStage, setTiffinStage] = useState<'closed' | 'opening' | 'revealed'>('closed');
  const [scanningImport, setScanningImport] = useState(false);
  const [editingSlot, setEditingSlot] = useState<MealSlot | null>(null);
  const [editText, setEditText] = useState('');

  const dayMenu = state.weeklyMenu[state.demoDay];
  const lunchMatch = computeMessMatchScore(dayMenu.lunch, state.demoDay, state);
  const isLaukiPresent = dayMenu.lunch.items.some((i) => i.toLowerCase().includes('lauki'));

  useEffect(() => {
    if (showLaukiModal) {
      setTiffinStage('closed');
      const t1 = window.setTimeout(() => {
        setTiffinStage('opening');
        audioEngine.play('tiffin_open');
      }, 450);
      const t2 = window.setTimeout(() => {
        setTiffinStage('revealed');
        audioEngine.play('steam');
        const lang = state.voiceSettings.language;
        if (isLaukiPresent) {
          audioEngine.speak(VOICE_LINES.low_match[lang], 'disappointed');
        } else {
          audioEngine.speak(VOICE_LINES.high_match[lang], 'eating_thali');
        }
      }, 1050);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
  }, [showLaukiModal, isLaukiPresent, state.voiceSettings.language]);

  const simulatePhotoImport = () => {
    audioEngine.play('tap');
    setScanningImport(true);
    window.setTimeout(() => {
      setScanningImport(false);
      audioEngine.play('verify_success');
    }, 1700);
  };

  const dayBlocks = state.timetable.filter((b) => b.day === state.demoDay);

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[15px] text-[#161616]">My Mess & Timetable</h1>
            <p className="text-[11px] text-[#686B78]">Ramanujan Hostel · DTU</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            setShowLaukiModal(true);
          }}
          className="px-2.5 py-1.5 rounded-lg bg-[#FFF2E7] text-[#FF5200] font-display font-bold text-[11px]"
        >
          Tiffin reveal
        </button>
      </div>

      {/* Mode tabs */}
      <div className="bg-white px-4 pb-3 pt-2 border-b border-[#E9E9EB]">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F2F2F5]">
          {(
            [
              { id: 'menu', label: 'Weekly Menu' },
              { id: 'timetable', label: 'Timetable' },
              { id: 'heatmap', label: 'Match Map' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[12px] font-bold transition-colors ${
                tab === t.id ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Day scroller */}
        <div className="flex gap-1.5 mt-3 overflow-x-auto no-scrollbar">
          {DAYS_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                audioEngine.play('calendar');
                onSelectDay(d);
              }}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold shrink-0 ${
                state.demoDay === d
                  ? 'bg-[#161616] text-white'
                  : 'bg-[#F2F2F5] text-[#686B78]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Presenter-friendly instant Lauki <-> Paneer swap control */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display font-bold text-[12px] text-[#161616]">
              Live Demo: Swap Tuesday Lunch Dish
            </p>
            <p className="text-[11px] text-[#686B78]">
              {isLaukiPresent
                ? 'Currently Lauki (24% match) → tap to test Shahi Paneer'
                : 'Currently Shahi Paneer! Tap to switch back to Lauki'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.play('food_pop');
              onSwapLaukiPaneer();
            }}
            className="px-3 py-2 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[11px] flex items-center gap-1.5 shrink-0 active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {isLaukiPresent ? 'Paneer' : 'Lauki'}
          </button>
        </div>

        {tab === 'menu' && (
          <>
            {/* Photo / PDF Menu Import Simulation */}
            <button
              type="button"
              onClick={simulatePhotoImport}
              className="w-full bg-white rounded-2xl p-3 border border-dashed border-[#FC8019] text-left flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <Camera className="w-4 h-4 text-[#FC8019]" />
                <div>
                  <p className="font-display font-bold text-[12px] text-[#161616]">
                    {scanningImport ? 'Extracting breakfast, lunch, snacks & dinner...' : 'Import mess menu photo / PDF'}
                  </p>
                  <p className="text-[10px] text-[#686B78]">Simulated local OCR into structured daily cards</p>
                </div>
              </div>
              {scanningImport && (
                <span className="text-[11px] font-bold text-[#FC8019]">Scanning</span>
              )}
            </button>

            {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => {
              const meal = dayMenu[slot];
              const match = computeMessMatchScore(meal, state.demoDay, state);
              const overlap = calcTimetableOverlap(meal, state.demoDay, state.timetable);

              return (
                <div key={slot} className="bg-white rounded-2xl overflow-hidden border border-[#E9E9EB]">
                  <div className="flex gap-3 p-3">
                    <div className="w-[74px] h-[74px] rounded-xl overflow-hidden shrink-0 bg-[#F2F2F5]">
                      <SafeFoodImage src={meal.image} alt={meal.primaryDish} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-display font-extrabold text-[14px] text-[#161616] capitalize">
                          {slot}
                        </span>
                        <span
                          className="font-mono font-extrabold text-[13px] tabular-nums"
                          style={{ color: match.colorHex }}
                        >
                          {match.score}% Match
                        </span>
                      </div>
                      <p className="text-[11px] text-[#686B78] tabular-nums">{meal.timeRange}</p>
                      <p className="text-[12px] font-semibold text-[#161616] mt-1 leading-snug">
                        {meal.items.join(', ')}
                      </p>
                    </div>
                  </div>

                  {overlap.overlappingBlock && (
                    <div className="mx-3 mb-2.5 rounded-lg bg-[#FFF2E7] px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] text-[#FF5200] font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {overlap.overlappingBlock.title} overlaps · Only {overlap.freeMinutes}m free
                      </span>
                    </div>
                  )}

                  <div className="px-3 py-2 border-t border-[#F2F2F5] flex items-center justify-between text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.play('tap');
                        onConfirmMenu(state.demoDay, slot);
                      }}
                      className="text-[#1BA672] font-bold flex items-center gap-1"
                    >
                      <ThumbsUp className="w-3 h-3" />
                      {meal.confirmedCount} confirmed
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlot(slot);
                          setEditText(meal.items.join(', '));
                        }}
                        className="text-[#686B78] font-bold flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      {match.score < 45 && (
                        <button
                          type="button"
                          onClick={() => onNavigate('mess-escape')}
                          className="text-[#FF5200] font-extrabold"
                        >
                          Escape →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab === 'timetable' && (
          <div className="space-y-2.5">
            <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
              <p className="font-display font-bold text-[13px] text-[#161616] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#FC8019]" />
                {state.demoDay} Schedule Insights
              </p>
              <p className="text-[12px] text-[#686B78] mt-1">
                {state.demoDay === 'Tue'
                  ? 'Your first lecture (OS) overlaps with breakfast. ML Lab leaves only 25 minutes for lunch.'
                  : 'Clearer breaks today — check your Mess Match score before using an Escape.'}
              </p>
            </div>
            {dayBlocks.length === 0 ? (
              <div className="bg-white rounded-2xl p-5 text-center text-[13px] text-[#686B78] border border-[#E9E9EB]">
                No lectures scheduled on {state.demoDay}. Relaxed mess schedule!
              </div>
            ) : (
              dayBlocks.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] flex items-center justify-between"
                >
                  <div>
                    <p className="font-display font-bold text-[13px] text-[#161616]">{b.title}</p>
                    <p className="text-[11px] text-[#686B78] capitalize">
                      {b.type} · {b.room}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#161616] tabular-nums flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#686B78]" />
                    {Math.floor(b.startHour)}:{String(Math.round((b.startHour % 1) * 60)).padStart(2, '0')}–
                    {Math.floor(b.endHour)}:{String(Math.round((b.endHour % 1) * 60)).padStart(2, '0')}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'heatmap' && (
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
            <h3 className="font-display font-bold text-[14px] text-[#161616] mb-3">
              Weekly Mess Match Heatmap
            </h3>
            <div className="grid grid-cols-5 gap-1.5 text-[10px] font-bold text-[#686B78] mb-1.5">
              <span>Day</span>
              <span className="text-center">Bfast</span>
              <span className="text-center">Lunch</span>
              <span className="text-center">Snack</span>
              <span className="text-center">Dinner</span>
            </div>
            <div className="space-y-1.5">
              {DAYS_ORDER.map((day) => (
                <div key={day} className="grid grid-cols-5 gap-1.5 items-center">
                  <span className="text-[11px] font-bold text-[#161616]">{day}</span>
                  {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]).map((slot) => {
                    const s = computeMessMatchScore(state.weeklyMenu[day][slot], day, state).score;
                    const bg =
                      s >= 75 ? '#1BA672' : s >= 55 ? '#6BC79E' : s >= 40 ? '#FC8019' : '#FF5200';
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          onSelectDay(day);
                          setTab('menu');
                        }}
                        className="h-9 rounded-lg text-white font-mono text-[11px] font-bold tabular-nums active:scale-95"
                        style={{ backgroundColor: bg }}
                        title={`${day} ${slot}: ${s}%`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[#686B78] mt-3">
              Green ≥ 55% (eat at mess) · Orange 40–54% · Deep Orange &lt; 40% (Escape candidate)
            </p>
          </div>
        )}
      </div>

      {/* Signature Experience: THE LAUKI MOMENT Steel Tiffin Reveal */}
      <BottomSheet
        open={showLaukiModal}
        onClose={() => setShowLaukiModal(false)}
        title={isLaukiPresent ? 'The Lauki Moment' : "Today's Steel Tiffin"}
      >
        <div className="flex flex-col items-center text-center py-2">
          <div className="relative flex items-center justify-center gap-3 mb-2">
            <SwiggyBuddy
              mood={
                tiffinStage === 'closed'
                  ? 'looking_tiffin'
                  : isLaukiPresent
                  ? 'disappointed'
                  : 'eating_thali'
              }
              size={84}
            />

            {/* Illustrated Indian steel tiffin */}
            <div className="relative w-[138px] h-[112px] flex flex-col items-center justify-end">
              {/* Rising steam */}
              {tiffinStage === 'revealed' && (
                <div className="absolute -top-5 inset-x-0 flex justify-center gap-2 pointer-events-none">
                  <span className="w-2.5 h-6 rounded-full bg-[#D1D3DB]/70 animate-steam" />
                  <span className="w-2 h-5 rounded-full bg-[#D1D3DB]/60 animate-steam" style={{ animationDelay: '0.4s' }} />
                  <span className="w-2.5 h-6 rounded-full bg-[#D1D3DB]/70 animate-steam" style={{ animationDelay: '0.8s' }} />
                </div>
              )}

              {/* Tiffin lid */}
              <div
                className="w-[122px] h-7 rounded-t-2xl bg-gradient-to-b from-[#F2F2F5] via-[#D8DBE2] to-[#B6BBC6] border border-[#93959F] shadow-sm transition-transform duration-500 z-20 flex items-center justify-center"
                style={{
                  transform:
                    tiffinStage === 'closed'
                      ? 'translateY(6px) rotate(0deg)'
                      : 'translateY(-26px) rotate(-18deg) translateX(12px)',
                }}
              >
                <span className="w-8 h-1.5 rounded-full bg-white/80" />
              </div>

              {/* Tiffin base revealing food */}
              <div className="w-[116px] h-[68px] rounded-b-2xl bg-gradient-to-b from-[#C7CCD6] to-[#9EA5B4] border border-[#808899] overflow-hidden relative shadow-inner flex items-center justify-center">
                {tiffinStage !== 'closed' ? (
                  <SafeFoodImage
                    src={isLaukiPresent ? FOOD_IMAGES.messLauki : FOOD_IMAGES.paneerMeal}
                    alt={isLaukiPresent ? 'Lauki mess meal' : 'Shahi Paneer meal'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[11px] font-bold text-white/90">Opening...</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-2">
            <ScoreRing score={lunchMatch.score} size={74} strokeWidth={7} color={lunchMatch.colorHex} sublabel="MATCH" />
          </div>

          <h3 className="font-display font-extrabold text-[18px] text-[#161616] mt-3">
            {isLaukiPresent
              ? 'Looks like lunch could use a little upgrade.'
              : "Your favourite's on the menu! Let's save that escape."}
          </h3>
          <p className="text-[12px] text-[#686B78] mt-1">
            {isLaukiPresent
              ? 'Aaj mess mein phir lauki? Escape karna hai?'
              : 'Shahi Paneer pulao hits 92%+ taste compatibility today.'}
          </p>

          {isLaukiPresent ? (
            <div className="mt-4 w-full space-y-2">
              <div className="rounded-xl bg-[#FFF2E7] border border-[#FC8019]/30 p-3 flex items-center justify-between text-left">
                <div>
                  <p className="font-display font-extrabold text-[13px] text-[#161616]">Punjabi Angithi Meal</p>
                  <p className="text-[11px] text-[#686B78]">From ₹109 · 2.4 km from DTU Gate</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowLaukiModal(false);
                    onNavigate('mess-escape');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#FF5200] text-white font-display font-extrabold text-[11px]"
                >
                  Use Escape
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowLaukiModal(false)}
                className="w-full py-2 text-[12px] font-bold text-[#686B78]"
              >
                I'll eat at the mess today
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowLaukiModal(false)}
              className="mt-4 w-full h-11 rounded-xl bg-[#1BA672] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Awesome, save my Escape!
            </button>
          )}
        </div>
      </BottomSheet>

      {/* Edit Meal Item Sheet */}
      <BottomSheet
        open={Boolean(editingSlot)}
        onClose={() => setEditingSlot(null)}
        title={`Edit ${state.demoDay} ${editingSlot || ''}`}
      >
        <div className="space-y-3">
          <p className="text-[12px] text-[#686B78]">Comma-separated items (updates Mess Match instantly):</p>
          <textarea
            rows={3}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full rounded-xl border border-[#E9E9EB] p-3 text-[13px] focus:outline-none focus:border-[#FC8019]"
          />
          <button
            type="button"
            onClick={() => {
              if (!editingSlot) return;
              const list = editText.split(',').map((s) => s.trim()).filter(Boolean);
              if (list.length > 0) {
                onUpdateMenuItem(state.demoDay, editingSlot, list, list[0]);
              }
              setEditingSlot(null);
            }}
            className="w-full h-11 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px]"
          >
            Save & Recalculate Score
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
