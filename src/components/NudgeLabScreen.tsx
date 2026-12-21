import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Clock,
  RotateCcw,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { AppState, ScreenId } from '../types';
import { NUDGE_TRIGGERS, NudgeTrigger } from '../data/growthData';
import { audioEngine } from '../lib/audio';

interface NudgeLabScreenProps {
  state: AppState;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onPushSent: (trigger: NudgeTrigger) => void;
  onToggleMutePushes: () => void;
  onResetPushCount: () => void;
  onSelectBreakMin: (mins: 15 | 30 | 45 | 60) => void;
  onOpenPromiseMissed: () => void;
}

type PopupKind = 'none' | 'break_picker' | 'join_squad' | 'deal_stacker';

export const NudgeLabScreen: React.FC<NudgeLabScreenProps> = ({
  state,
  onBack,
  onNavigate,
  onPushSent,
  onToggleMutePushes,
  onResetPushCount,
  onSelectBreakMin,
  onOpenPromiseMissed,
}) => {
  const [activePush, setActivePush] = useState<NudgeTrigger | null>(NUDGE_TRIGGERS[0]);
  const [popup, setPopup] = useState<PopupKind>('none');
  const [limitNotice, setLimitNotice] = useState(false);
  const [countdownSec, setCountdownSec] = useState(354); // 5:54

  useEffect(() => {
    if (popup !== 'join_squad') return;
    const id = window.setInterval(() => {
      setCountdownSec((s) => (s > 1 ? s - 1 : 360));
    }, 1000);
    return () => window.clearInterval(id);
  }, [popup]);

  const handleTrigger = (t: NudgeTrigger) => {
    audioEngine.unlock();
    if (state.dailyPushCount >= 2) {
      setLimitNotice(true);
      setActivePush(t);
      return;
    }
    setLimitNotice(false);
    setActivePush(t);
    if (!state.pushMuted && !t.quietMode) {
      audioEngine.play(t.sound);
    }
    onPushSent(t);
  };

  const handleTapPush = (t: NudgeTrigger) => {
    if (t.opensPromiseMissed) {
      onOpenPromiseMissed();
      return;
    }
    onNavigate(t.targetScreen);
  };

  const mins = Math.floor(countdownSec / 60);
  const secs = String(countdownSec % 60).padStart(2, '0');

  return (
    <div className="min-h-full bg-[#F5F6F8] pb-24 animate-screen-in">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Nudge Lab</h1>
            <p className="text-[11px] text-[#686B78] truncate">Push &amp; popup simulator · Demo</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleMutePushes}
          className={`h-8 px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 ${
            state.pushMuted
              ? 'border-[#E9E9EB] bg-[#F2F2F5] text-[#686B78]'
              : 'border-[#FC8019]/40 bg-[#FFF2E7] text-[#FF5200]'
          }`}
        >
          {state.pushMuted ? <BellOff className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
          {state.pushMuted ? 'Muted' : 'Sound on'}
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Daily push cap meter */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] flex items-center justify-between gap-3">
          <div>
            <p className="font-display font-extrabold text-[13px] text-[#161616]">
              Max 2 pushes per day
            </p>
            <p className="text-[11px] text-[#686B78] tabular-nums">
              {state.dailyPushCount} / 2 sent today · Fatigue guardrail active
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex gap-1">
              {[0, 1].map((slot) => (
                <span
                  key={slot}
                  className={`w-4 h-2.5 rounded-full ${
                    state.dailyPushCount > slot ? 'bg-[#FC8019]' : 'bg-[#E9E9EB]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setLimitNotice(false);
                onResetPushCount();
              }}
              className="p-1.5 rounded-lg bg-[#F2F2F5] text-[#686B78] hover:text-[#161616]"
              title="Reset daily counter"
              aria-label="Reset daily push counter"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Lock-screen preview card */}
        <div className="rounded-[24px] bg-gradient-to-br from-[#16181F] via-[#1D212B] to-[#261D17] p-4 text-white shadow-md">
          <div className="flex items-center justify-between text-[11px] text-white/65 mb-3">
            <span className="font-mono tabular-nums">{activePush?.time || '10:42 AM'}</span>
            <span>DTU Lock Screen Preview</span>
          </div>

          {activePush ? (
            <button
              type="button"
              onClick={() => handleTapPush(activePush)}
              className="w-full text-left rounded-2xl bg-white/95 text-[#161616] p-3.5 shadow-lg active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#686B78]">
                <span className="text-[#FC8019]">{activePush.appLabel}</span>
                <span>{activePush.quietMode ? 'Silent' : 'Tap to open →'}</span>
              </div>
              <p className="font-display font-extrabold text-[13.5px] mt-1 leading-snug">
                {activePush.pushTitle}
              </p>
              <p className="text-[11.5px] text-[#4A5060] mt-0.5 leading-snug">
                {activePush.pushBody}
              </p>
            </button>
          ) : (
            <div className="rounded-2xl bg-white/10 p-4 text-center text-[12px] text-white/70">
              Tap any trigger below to preview a notification.
            </div>
          )}

          {limitNotice && (
            <p className="mt-2.5 text-[11px] text-[#FDBA74] font-semibold">
              Daily cap reached (2/2). Real app holds non-urgent pushes till tomorrow — tap Reset to test more.
            </p>
          )}
          {activePush && (
            <p className="mt-2.5 text-[10.5px] text-white/65">
              {activePush.channelCopy}
            </p>
          )}
        </div>

        {/* 8 Triggers Control List */}
        <div>
          <h2 className="font-display font-extrabold text-[13.5px] text-[#161616] mb-2">
            Trigger Panel (8 Scenarios)
          </h2>
          <div className="grid grid-cols-1 gap-2">
            {NUDGE_TRIGGERS.map((t) => {
              const selected = activePush?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTrigger(t)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'border-[#FC8019] bg-[#FFF8F1]'
                      : 'border-[#E9E9EB] bg-white hover:border-[#D4D7DF]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-display font-bold text-[12.5px] text-[#161616] truncate">
                      {t.label}
                    </p>
                    <p className="text-[10.5px] text-[#686B78] truncate">{t.subtitle}</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#FC8019] shrink-0 tabular-nums">
                    {t.time}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 In-App Popups Preview */}
        <div>
          <h2 className="font-display font-extrabold text-[13.5px] text-[#161616] mb-2">
            In-App Popups (3 Types)
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'break_picker' as PopupKind, label: 'Break Picker', icon: Clock },
              { id: 'join_squad' as PopupKind, label: 'Join Squad', icon: Users },
              { id: 'deal_stacker' as PopupKind, label: 'Deal Stacker', icon: Tag },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    audioEngine.play('tap');
                    setPopup(p.id);
                  }}
                  className="bg-white rounded-2xl p-3 border border-[#E9E9EB] hover:border-[#FC8019] flex flex-col items-center gap-1.5 text-center"
                >
                  <Icon className="w-4 h-4 text-[#FC8019]" />
                  <span className="font-display font-bold text-[11px] text-[#161616] leading-tight">
                    {p.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Popup Preview Modal inside Nudge Lab */}
        {popup !== 'none' && (
          <div className="bg-white rounded-2xl p-4 border-2 border-[#FC8019] shadow-md space-y-3">
            <div className="flex items-start justify-between gap-2">
              <p className="font-display font-extrabold text-[14px] text-[#161616]">
                {popup === 'break_picker' && 'Class mein kitna time hai?'}
                {popup === 'join_squad' && 'Riya is ordering — join Squad?'}
                {popup === 'deal_stacker' && 'Save ₹50 more with Deal Stacker'}
              </p>
              <button
                type="button"
                onClick={() => setPopup('none')}
                className="w-7 h-7 rounded-full bg-[#F2F2F5] flex items-center justify-center shrink-0"
                aria-label="Close popup"
              >
                <X className="w-3.5 h-3.5 text-[#161616]" />
              </button>
            </div>

            {popup === 'break_picker' && (
              <>
                <div className="grid grid-cols-4 gap-1.5">
                  {([15, 30, 45, 60] as const).map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => {
                        onSelectBreakMin(min);
                        setPopup('none');
                        onNavigate('brunch-break');
                      }}
                      className={`py-2.5 rounded-xl font-display font-extrabold text-[12px] border ${
                        state.selectedBreakMin === min
                          ? 'bg-[#FC8019] border-[#FC8019] text-white'
                          : 'bg-[#F8F8FA] border-[#E9E9EB] text-[#161616]'
                      }`}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#686B78]">
                  Tap a break window to open Break Bites pre-filtered.
                </p>
              </>
            )}

            {popup === 'join_squad' && (
              <>
                <p className="text-[12px] text-[#686B78] leading-snug">
                  Hostel B batch cut-off in <span className="font-mono font-bold text-[#FF5200] tabular-nums">{mins}:{secs}</span>. Split delivery fee: <strong className="text-[#161616]">₹120 ÷ 6 = ₹20 each</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPopup('none');
                    onNavigate('campus-drops');
                  }}
                  className="w-full h-10 rounded-xl bg-[#1BA672] text-white font-display font-extrabold text-[12.5px]"
                >
                  Join Riya&apos;s Squad
                </button>
              </>
            )}

            {popup === 'deal_stacker' && (
              <>
                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex justify-between">
                    <span className="text-[#686B78]">Mess Escape (30% up to ₹50)</span>
                    <span className="font-mono font-bold text-[#1BA672]">−₹45</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#686B78]">Campus Drop (20+ batch)</span>
                    <span className="font-mono font-bold text-[#1BA672]">−₹25 fee</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPopup('none');
                    onNavigate('cart');
                  }}
                  className="w-full h-10 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[12.5px]"
                >
                  Open Cart with Deal Stacker
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
