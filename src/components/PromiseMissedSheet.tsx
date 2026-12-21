import React, { useState } from 'react';
import { Award, CheckCircle2, Clock, Flame, Sparkles, Truck, X } from 'lucide-react';
import { audioEngine } from '../lib/audio';

export type PromiseRewardType = 'points' | 'skip_fee' | 'streak';

interface PromiseMissedSheetProps {
  open: boolean;
  onClose: () => void;
  onClaimReward: (reward: PromiseRewardType) => void;
  orderTitle?: string;
  promisedTime?: string;
  actualTime?: string;
}

export const PromiseMissedSheet: React.FC<PromiseMissedSheetProps> = ({
  open,
  onClose,
  onClaimReward,
  orderTitle = 'Dakshina Tiffin Co. · South Indian Breakfast Box',
  promisedTime = '11:05 AM',
  actualTime = '11:08 AM',
}) => {
  const [claimed, setClaimed] = useState<PromiseRewardType | null>(null);

  if (!open) return null;

  const options: Array<{
    id: PromiseRewardType;
    title: string;
    subtitle: string;
    valueText: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }> = [
    {
      id: 'points',
      title: '50 Campus Points',
      subtitle: 'Added instantly to your Campus+ wallet. Redeem on future meals.',
      valueText: '+50 pts',
      icon: Award,
      accent: '#FC8019',
    },
    {
      id: 'skip_fee',
      title: 'Skip-the-Fee Day',
      subtitle: '₹0 delivery fee on all qualifying orders until tomorrow night.',
      valueText: 'Free till tmrw',
      icon: Truck,
      accent: '#1BA672',
    },
    {
      id: 'streak',
      title: 'Streak Bonus',
      subtitle: 'Protects your daily Break Bites streak + adds +25 bonus points.',
      valueText: '+1 day · +25 pts',
      icon: Flame,
      accent: '#E11D48',
    },
  ];

  const handlePick = (id: PromiseRewardType) => {
    audioEngine.unlock();
    audioEngine.play('celebrate');
    setClaimed(id);
    onClaimReward(id);
  };

  const handleDone = () => {
    setClaimed(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={handleDone}
      role="dialog"
      aria-modal="true"
      aria-label="Class-Ready Promise missed reward"
    >
      <div
        className="w-full max-w-[420px] bg-white rounded-t-[28px] sm:rounded-[28px] p-5 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#D8DAE0] mx-auto mb-3 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-[#FF5200]">Class-Ready Promise · Demo simulation</p>
            <h2 className="font-display font-extrabold text-[19px] text-[#161616] leading-tight mt-0.5">
              {claimed ? 'Reward added to your Wallet' : 'We missed your 11:05 AM slot'}
            </h2>
            <p className="text-[12px] text-[#686B78] mt-1">
              {orderTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDone}
            className="w-9 h-9 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-[#161616]" />
          </button>
        </div>

        {/* Late arrival summary */}
        <div className="mt-3 rounded-xl bg-[#FFF6EE] border border-[#FC8019]/25 px-3.5 py-2.5 flex items-center justify-between text-[12px]">
          <span className="flex items-center gap-1.5 text-[#161616] font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#FC8019]" />
            Promised {promisedTime} · Arrived {actualTime}
          </span>
          <span className="font-mono font-bold text-[#FF5200] tabular-nums">+3 min late</span>
        </div>

        {!claimed ? (
          <>
            <p className="text-[12.5px] font-semibold text-[#161616] mt-4 mb-2.5">
              Pick one instant make-good reward:
            </p>
            <div className="space-y-2.5">
              {options.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePick(opt.id)}
                    className="w-full text-left p-3.5 rounded-2xl border border-[#E9E9EB] hover:border-[#FC8019] hover:bg-[#FFFBF7] flex items-start gap-3 transition-colors active:scale-[0.99]"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: opt.accent }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-extrabold text-[14px] text-[#161616]">
                          {opt.title}
                        </span>
                        <span className="font-mono text-[11px] font-bold tabular-nums shrink-0" style={{ color: opt.accent }}>
                          {opt.valueText}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#686B78] mt-0.5 leading-snug">
                        {opt.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[10.5px] text-[#93959F] mt-3.5 leading-snug">
              Contingent cost model: Swiggy pays only when a ≥90% Promise Pick arrives late (illustrative: 6% late × ₹25 reward ≈ ₹1.50/promised order).
            </p>
          </>
        ) : (
          <div className="mt-4 text-center py-2">
            <div className="w-12 h-12 rounded-full bg-[#E8F7F0] text-[#1BA672] flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-[13px] font-bold text-[#161616]">
              {claimed === 'points' && '+50 Campus Points credited to your Campus+ Hub.'}
              {claimed === 'skip_fee' && 'Skip-the-Fee Day active! Delivery is ₹0 until tomorrow, 11:59 PM.'}
              {claimed === 'streak' && 'Streak protected (+1 day) and +25 bonus points added.'}
            </p>
            <p className="text-[11.5px] text-[#686B78] mt-1">
              Updated live in your Profile Wallet and Cart checkout.
            </p>
            <button
              type="button"
              onClick={handleDone}
              className="mt-4 w-full h-11 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
