import React, { useEffect, useState } from 'react';
import { ArrowLeft, Heart, X, Clock, Check, Music2 } from 'lucide-react';
import { FOOD_DNA_CARDS } from '../data/campusData';
import { BuddyMood, DietType } from '../types';
import { deriveFoodDnaLabels, formatRupees } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { SafeFoodImage, VegIcon } from './SharedUI';
import { SwiggyBuddy } from './SwiggyBuddy';

interface FoodDnaFlowProps {
  initialDiet: DietType;
  initialAllergies: string[];
  initialBudgetMaxPaise: number;
  onSave: (data: {
    liked: string[];
    skipped: string[];
    occasional: string[];
    diet: DietType;
    allergies: string[];
    spiceLevel: 'Mild' | 'Medium' | 'Spicy';
    mealMaxPaise: number;
    monthlyBudgetPaise: number;
    labels: string[];
  }) => void;
  onBack: () => void;
}

export const FoodDnaFlow: React.FC<FoodDnaFlowProps> = ({
  initialDiet,
  initialAllergies,
  initialBudgetMaxPaise,
  onSave,
  onBack,
}) => {
  const [stage, setStage] = useState<'swipe' | 'prefs' | 'summary'>('swipe');
  const [idx, setIdx] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [occasional, setOccasional] = useState<string[]>([]);
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [reactionText, setReactionText] = useState('Swipe right to love, left to skip, tap for occasionally.');
  const [dragX, setDragX] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const [exitDir, setExitDir] = useState<'left' | 'right' | 'up' | null>(null);
  const [lastTuneLabel, setLastTuneLabel] = useState<string>('');

  const [diet, setDiet] = useState<DietType>(initialDiet);
  const [allergies, setAllergies] = useState<string[]>(initialAllergies);
  const [spiceLevel, setSpiceLevel] = useState<'Mild' | 'Medium' | 'Spicy'>('Medium');
  const [mealMaxRupees, setMealMaxRupees] = useState(Math.round(initialBudgetMaxPaise / 100));
  const [monthlyRupees, setMonthlyRupees] = useState(2500);

  const card = FOOD_DNA_CARDS[idx];

  const handleChoice = (choice: 'like' | 'skip' | 'occasional') => {
    if (!card || exitDir) return;
    audioEngine.unlock();
    const dishLower = card.name.toLowerCase();

    if (choice === 'like') {
      audioEngine.play('dna_swipe_right');
      setLastTuneLabel('♪ Love Chime');
      setExitDir('right');
      setLiked((p) => [...p, card.name]);
      if (dishLower.includes('paneer')) {
        setBuddyMood('excited');
        setReactionText('Paneer! An undeniable campus legend.');
      } else {
        setBuddyMood('celebrating');
        setReactionText(`Added ${card.name} to your favourites!`);
      }
    } else if (choice === 'skip') {
      audioEngine.play('dna_swipe_left');
      setLastTuneLabel('♪ Skip Pluck');
      setExitDir('left');
      setSkipped((p) => [...p, card.name]);
      if (dishLower.includes('lauki') || dishLower.includes('tinda') || dishLower.includes('karela')) {
        setBuddyMood('disappointed');
        setReactionText(`Fair call — we'll flag ${card.name.split(' ')[0]} on mess days.`);
      } else {
        setBuddyMood('thinking');
        setReactionText(`Noted! Skipping ${card.name}.`);
      }
    } else {
      audioEngine.play('dna_swipe_up');
      setLastTuneLabel('♪ Maybe Bell');
      setExitDir('up');
      setOccasional((p) => [...p, card.name]);
      setBuddyMood('looking_tiffin');
      setReactionText(`${card.name} once in a while works.`);
    }

    window.setTimeout(() => {
      setExitDir(null);
      setDragX(0);
      if (idx + 1 >= FOOD_DNA_CARDS.length) {
        audioEngine.play('dna_complete');
        setStage('prefs');
      } else {
        setIdx((i) => i + 1);
      }
    }, 240);
  };

  useEffect(() => {
    if (stage !== 'swipe') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleChoice('like');
      else if (e.key === 'ArrowLeft') handleChoice('skip');
      else if (e.key === 'ArrowUp') handleChoice('occasional');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const toggleAllergy = (a: string) => {
    setAllergies((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const labels = deriveFoodDnaLabels(liked, skipped, diet, mealMaxRupees * 100);

  return (
    <div className="min-h-full bg-[#F8F8FA] flex flex-col animate-screen-in">
      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-[#E9E9EB]">
        <button type="button" onClick={onBack} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F2F2F5]" aria-label="Back">
          <ArrowLeft className="w-4 h-4 text-[#161616]" />
        </button>
        <span className="font-display font-bold text-[14px] text-[#161616]">Food DNA</span>
        <button
          type="button"
          onClick={() => setStage('prefs')}
          className="text-[12px] font-bold text-[#686B78]"
        >
          {stage === 'swipe' ? 'Skip' : ''}
        </button>
      </div>

      {stage === 'swipe' && card && (
        <div className="flex-1 p-4 flex flex-col items-center">
          <h2 className="font-display text-[19px] font-extrabold text-[#161616] text-center">
            Let's get to know your taste.
          </h2>
          {/* Progress & Audio Tune indicator */}
          <div className="mt-2 w-full max-w-[320px] flex items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-[#686b78] tabular-nums">
              {idx + 1} of {FOOD_DNA_CARDS.length} · ← Skip / Love →
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8FAF3] text-[#0eaf79] font-bold text-[10.5px]">
              <Music2 className="w-3 h-3" />
              {lastTuneLabel || 'Swipe audio ON'}
            </span>
          </div>

          {/* Buddy Reaction Bar */}
          <div className="mt-2.5 w-full bg-white rounded-2xl px-3 py-2 border border-[#E9E9EB] flex items-center gap-2.5">
            <SwiggyBuddy mood={buddyMood} size={46} showShadow={false} />
            <p className="text-[12px] font-semibold text-[#161616] leading-snug">{reactionText}</p>
          </div>

          {/* Draggable / Swipable Card */}
          <div
            className="mt-4 w-full max-w-[320px] rounded-[24px] overflow-hidden bg-white shadow-lg border border-[#E9E9EB] select-none touch-none cursor-grab active:cursor-grabbing"
            style={{
              transform:
                exitDir === 'right'
                  ? 'translateX(360px) rotate(16deg) scale(0.96)'
                  : exitDir === 'left'
                  ? 'translateX(-360px) rotate(-16deg) scale(0.96)'
                  : exitDir === 'up'
                  ? 'translateY(-120px) scale(0.92)'
                  : `translateX(${dragX}px) rotate(${dragX * 0.045}deg)`,
              opacity: exitDir ? 0 : 1,
              transition:
                startX === null || exitDir
                  ? 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease-out'
                  : 'none',
            }}
            onPointerDown={(e) => {
              if (!exitDir) setStartX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (startX !== null && !exitDir) setDragX(e.clientX - startX);
            }}
            onPointerUp={() => {
              if (exitDir) return;
              if (dragX > 65) handleChoice('like');
              else if (dragX < -65) handleChoice('skip');
              else if (Math.abs(dragX) < 8) handleChoice('occasional');
              setStartX(null);
              setDragX(0);
            }}
            onPointerLeave={() => {
              if (exitDir) return;
              setStartX(null);
              setDragX(0);
            }}
          >
            <div className="relative h-[250px] bg-[#F2F2F5]">
              <SafeFoodImage src={card.image} alt={card.name} />
              {(dragX > 30 || exitDir === 'right') && (
                <div className="absolute top-4 left-4 bg-[#0eaf79] text-white font-display font-extrabold text-[13px] px-3.5 py-1.5 rounded-xl shadow-md">
                  LOVE IT ♥
                </div>
              )}
              {(dragX < -30 || exitDir === 'left') && (
                <div className="absolute top-4 right-4 bg-[#ff5200] text-white font-display font-extrabold text-[13px] px-3.5 py-1.5 rounded-xl shadow-md">
                  SKIP ✕
                </div>
              )}
              {exitDir === 'up' && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#3868D9] text-white font-display font-extrabold text-[13px] px-3.5 py-1.5 rounded-xl shadow-md">
                  OCCASIONAL
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <VegIcon isVeg={card.isVeg} size="md" />
                  <h3 className="font-display text-[18px] font-extrabold text-[#161616]">{card.name}</h3>
                </div>
                {card.calories && (
                  <span className="text-[11px] font-mono tabular-nums text-[#686B78]">{card.calories} kcal</span>
                )}
              </div>
              <p className="text-[12px] text-[#686B78] mt-1">
                {card.cuisine} · {card.tags.join(' · ')}
              </p>
              {card.allergens && (
                <p className="text-[11px] text-[#D97706] font-semibold mt-1">
                  May contain: {card.allergens.join(', ')}
                </p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-5 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => handleChoice('skip')}
              className="w-14 h-14 rounded-full bg-white border border-[#E9E9EB] shadow-sm text-[#FF5200] flex flex-col items-center justify-center active:scale-90 transition-transform"
              aria-label="Skip it"
            >
              <X className="w-6 h-6" />
              <span className="text-[8px] font-bold">SKIP</span>
            </button>
            <button
              type="button"
              onClick={() => handleChoice('occasional')}
              className="w-12 h-12 rounded-full bg-white border border-[#E9E9EB] shadow-sm text-[#3868D9] flex flex-col items-center justify-center active:scale-90 transition-transform"
              aria-label="Occasionally"
            >
              <Clock className="w-4 h-4" />
              <span className="text-[8px] font-bold">OK</span>
            </button>
            <button
              type="button"
              onClick={() => handleChoice('like')}
              className="w-14 h-14 rounded-full bg-[#1BA672] shadow-md text-white flex flex-col items-center justify-center active:scale-90 transition-transform"
              aria-label="Love it"
            >
              <Heart className="w-6 h-6 fill-white" />
              <span className="text-[8px] font-bold">LOVE</span>
            </button>
          </div>
        </div>
      )}

      {stage === 'prefs' && (
        <div className="flex-1 p-4 space-y-5 overflow-y-auto phone-scroll">
          <div>
            <h3 className="font-display text-[15px] font-extrabold text-[#161616]">Dietary Preference (Hard Filter)</h3>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {(['veg', 'eggetarian', 'non-veg'] as DietType[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiet(d)}
                  className={`py-2.5 rounded-xl border text-[12px] font-bold capitalize ${
                    diet === d ? 'border-[#1BA672] bg-[#1BA672]/10 text-[#1BA672]' : 'border-[#E9E9EB] bg-white text-[#686B78]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-[15px] font-extrabold text-[#161616]">Allergies (Hard Filter)</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {['Peanuts', 'Dairy', 'Gluten', 'Soy', 'Nuts'].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAllergy(a)}
                  className={`px-3 py-1.5 rounded-xl border text-[12px] font-semibold ${
                    allergies.includes(a) ? 'border-[#FF5200] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB] bg-white text-[#686B78]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-[15px] font-extrabold text-[#161616]">Spice Level</h3>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {(['Mild', 'Medium', 'Spicy'] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpiceLevel(sp)}
                  className={`py-2 rounded-xl border text-[12px] font-bold ${
                    spiceLevel === sp ? 'border-[#FC8019] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB] bg-white text-[#686B78]'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[13px] font-bold text-[#161616]">
              <span>Preferred Meal Budget</span>
              <span className="font-mono tabular-nums text-[#FC8019]">Up to {formatRupees(mealMaxRupees * 100)}</span>
            </div>
            <input
              type="range"
              min={80}
              max={250}
              step={10}
              value={mealMaxRupees}
              onChange={(e) => setMealMaxRupees(Number(e.target.value))}
              className="w-full mt-2 accent-[#FC8019]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[13px] font-bold text-[#161616]">
              <span>Monthly Outside-Food Budget</span>
              <span className="font-mono tabular-nums text-[#FC8019]">{formatRupees(monthlyRupees * 100)}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={6000}
              step={250}
              value={monthlyRupees}
              onChange={(e) => setMonthlyRupees(Number(e.target.value))}
              className="w-full mt-2 accent-[#FC8019]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.play('dna_complete');
              setStage('summary');
            }}
            className="w-full h-12 rounded-xl bg-[#ff5200] text-white font-display font-extrabold text-[14px]"
          >
            Generate My Food DNA
          </button>
        </div>
      )}

      {stage === 'summary' && (
        <div className="flex-1 p-5 flex flex-col items-center justify-center text-center">
          <SwiggyBuddy mood="celebrating" size={104} />
          <h2 className="font-display text-[22px] font-extrabold text-[#161616] mt-2">Your Food DNA is ready</h2>
          <p className="text-[12px] text-[#686B78] mt-1">
            Built from your {liked.length} loves, {skipped.length} skips & hard dietary filters.
          </p>

          <div className="mt-5 w-full space-y-2">
            {labels.map((l) => (
              <div
                key={l}
                className="bg-white border border-[#FC8019]/30 rounded-xl px-4 py-3 flex items-center gap-2.5 text-left"
              >
                <Check className="w-4 h-4 text-[#FC8019] shrink-0" />
                <span className="font-display font-bold text-[14px] text-[#161616]">{l}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onSave({
                liked: liked.length ? liked : ['Paneer', 'Rajma', 'Chole', 'Paratha'],
                skipped: skipped.length ? skipped : ['Lauki', 'Tinda'],
                occasional,
                diet,
                allergies,
                spiceLevel,
                mealMaxPaise: mealMaxRupees * 100,
                monthlyBudgetPaise: monthlyRupees * 100,
                labels,
              })
            }
            className="mt-6 w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px]"
          >
            Enter Campus+
          </button>
        </div>
      )}
    </div>
  );
};
