import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronRight,
  Copy,
  Flame,
  Share2,
  Truck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppState, PersonaProfile, ScreenId, VoiceLanguage, VoicePreference } from '../types';
import { audioEngine } from '../lib/audio';
import { SwiggyBuddy } from './SwiggyBuddy';

interface ProfileScreenProps {
  state: AppState;
  persona: PersonaProfile;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onUpdateAudio: (partial: Partial<AppState['voiceSettings']>) => void;
  onToggleMonthEnd?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  state,
  persona,
  onBack,
  onNavigate,
  onUpdateAudio,
  onToggleMonthEnd,
}) => {
  const [tab, setTab] = useState<'hub' | 'settings'>('hub');
  const [showShareCard, setShowShareCard] = useState(false);
  const [copied, setCopied] = useState(false);

  const vs = state.voiceSettings;
  const orderSavedRupees = Math.round(
    state.orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((s, o) => s + o.discountSavedPaise + o.deliverySavedPaise, 0) / 100
  );
  const semesterSavedRupees = Math.max(1240, orderSavedRupees + 1050);

  const pillarProgress = [
    { name: 'Break', pct: 75, note: `${state.selectedBreakMin}m default slot` },
    { name: 'Buddy', pct: 90, note: 'Promise Pick unlocked' },
    { name: 'Squad', pct: 68, note: 'Ramanujan #1 hostel' },
    { name: 'Save', pct: 82, note: `₹${semesterSavedRupees.toLocaleString('en-IN')} saved` },
  ];

  const handleCopyShare = () => {
    const text = `I saved ₹${semesterSavedRupees.toLocaleString('en-IN')} this semester with Swiggy Campus+ (${state.campusPoints} pts · ${state.streakDays}-day streak)!`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in">
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center gap-2.5">
        <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
          <ArrowLeft className="w-4 h-4 text-[#161616]" />
        </button>
        <h1 className="font-display font-extrabold text-[15px] text-[#161616]">Campus+ Profile</h1>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Identity Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] flex items-center gap-3">
          <SwiggyBuddy mood="waving" size={62} showShadow={false} />
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-[17px] text-[#161616]">{persona.name}</h2>
            <p className="text-[11px] text-[#686B78]">{persona.university} · {persona.residence}</p>
            <div className="flex items-center gap-2 mt-1 text-[10px] font-bold">
              <span className="text-[#1BA672] flex items-center gap-0.5">
                <CheckCircle2 className="w-3 h-3" /> Student Verified
              </span>
              <span className={persona.messVerified ? 'text-[#FC8019]' : 'text-[#93959F]'}>
                · {persona.messVerified ? 'Mess Verified' : 'No Mess'}
              </span>
            </div>
          </div>
        </div>

        {/* Segmented Tab Switch: Campus+ Hub | Audio & DNA */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#E8EAEE]">
          <button
            type="button"
            onClick={() => setTab('hub')}
            className={`py-2 rounded-lg text-[12px] font-bold transition-colors ${
              tab === 'hub' ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            Campus+ Hub
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`py-2 rounded-lg text-[12px] font-bold transition-colors ${
              tab === 'settings' ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
            }`}
          >
            DNA &amp; Audio
          </button>
        </div>

        {tab === 'hub' && (
          <div className="space-y-3.5">
            {/* Wallet Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
                <Award className="w-4 h-4 text-[#FC8019] mb-1" />
                <p className="font-mono font-extrabold text-[17px] text-[#161616] tabular-nums leading-none">
                  {state.campusPoints}
                </p>
                <p className="text-[10px] text-[#686B78] mt-1">Campus Points</p>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
                <Truck className="w-4 h-4 text-[#1BA672] mb-1" />
                <p className="font-display font-extrabold text-[12px] text-[#161616] leading-tight">
                  {state.freeDeliveryUntil ? 'Active' : 'Locked'}
                </p>
                <p className="text-[10px] text-[#686B78] mt-1 truncate">
                  {state.freeDeliveryUntil || 'Skip-the-Fee'}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
                <Flame className="w-4 h-4 text-[#E11D48] mb-1" />
                <p className="font-mono font-extrabold text-[17px] text-[#161616] tabular-nums leading-none">
                  {state.streakDays}d
                </p>
                <p className="text-[10px] text-[#686B78] mt-1">Order Streak</p>
              </div>
            </div>

            {state.freeDeliveryUntil && (
              <div className="rounded-xl bg-[#E8F7F0] border border-[#1BA672]/30 px-3.5 py-2.5 text-[11.5px] font-bold text-[#15803D]">
                Free delivery active until {state.freeDeliveryUntil}
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate('last-call')}
              className="w-full rounded-2xl bg-[#16181F] text-white px-3.5 py-3 flex items-center justify-between gap-2 text-left"
            >
              <div>
                <p className="text-[10.5px] font-semibold text-[#FDBA74]">Last-Call Bento · Good food saved</p>
                <p className="font-display font-extrabold text-[15px] leading-tight mt-0.5 tabular-nums">
                  {state.mealsSavedCount ?? 0} meals saved
                  {state.hasFirstLastCallBonus && (
                    <span className="ml-2 text-[10px] font-bold text-[#6EE7B7]">+30 pts bonus earned</span>
                  )}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#FC8019] shrink-0" />
            </button>

            {/* Semester Savings Card */}
            <div className="rounded-[22px] bg-gradient-to-br from-[#FC8019] to-[#FF5200] p-4 text-white shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-white/90">Semester Savings Card</p>
                  <p className="font-display font-extrabold text-[26px] tabular-nums leading-tight mt-0.5">
                    ₹{semesterSavedRupees.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-white/85">Saved this semester · {persona.campusShort}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShareCard(true)}
                  className="px-3 py-1.5 rounded-xl bg-white text-[#FF5200] font-display font-extrabold text-[11.5px] flex items-center gap-1 shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
              </div>
            </div>

            {/* Month-end Mode Toggle */}
            <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] flex items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-[13px] text-[#161616]">Month-end Mode</p>
                <p className="text-[11px] text-[#686B78]">Prioritises meals under ₹80 &amp; Deal Stacker</p>
              </div>
              <button
                type="button"
                onClick={onToggleMonthEnd}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 ${
                  state.monthEndMode ? 'bg-[#161616] text-white' : 'bg-[#F2F2F5] text-[#686B78]'
                }`}
              >
                {state.monthEndMode ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* 4-Pillar Progress */}
            <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2.5">
              <h3 className="font-display font-extrabold text-[13px] text-[#161616]">
                Campus+ 4-Pillar Progress
              </h3>
              {pillarProgress.map((p) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex justify-between text-[11.5px]">
                    <span className="font-bold text-[#161616]">{p.name}</span>
                    <span className="text-[#686B78]">{p.note}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F2F2F5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#FC8019]"
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-3.5">
        {/* Food DNA Summary */}
        <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display font-bold text-[13px] text-[#161616]">Food DNA & Filters</h3>
            <button type="button" onClick={() => onNavigate('food-dna')} className="text-[11px] font-bold text-[#FC8019]">
              Edit
            </button>
          </div>
          <p className="text-[12px] text-[#161616] font-semibold">
            {state.foodDnaLabels.join(' · ')}
          </p>
          <p className="text-[11px] text-[#686B78] mt-1 capitalize">
            Diet: {state.diet} · Allergies: {state.allergies.length ? state.allergies.join(', ') : 'None'} · Spice: {state.spiceLevel}
          </p>
        </div>

        {/* Buddy Talks Audio Controls */}
        <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-[13px] text-[#161616] flex items-center gap-1.5">
              {vs.muted ? <VolumeX className="w-4 h-4 text-[#686B78]" /> : <Volume2 className="w-4 h-4 text-[#FC8019]" />}
              Buddy Talks & Sound
            </h3>
            <button
              type="button"
              onClick={() => onUpdateAudio({ muted: !vs.muted })}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                vs.muted ? 'bg-[#F2F2F5] text-[#686B78]' : 'bg-[#FFF2E7] text-[#FF5200]'
              }`}
            >
              {vs.muted ? 'Muted' : 'Active'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'voice_and_sound', label: 'Voice + SFX' },
                { id: 'sound_only', label: 'SFX Only' },
                { id: 'silent', label: 'Silent' },
              ] as Array<{ id: VoicePreference; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  onUpdateAudio({ preference: opt.id, voiceEnabled: opt.id === 'voice_and_sound', sfxEnabled: opt.id !== 'silent' });
                }}
                className={`py-2 rounded-lg border text-[11px] font-bold ${
                  vs.preference === opt.id ? 'border-[#FC8019] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB] text-[#686B78]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(['en', 'hinglish'] as VoiceLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onUpdateAudio({ language: lang })}
                className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                  vs.language === lang ? 'border-[#161616] bg-[#161616] text-white' : 'border-[#E9E9EB] text-[#686B78]'
                }`}
              >
                {lang === 'en' ? 'English Voice' : 'Natural Hinglish'}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#686B78] font-semibold">Volume</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={vs.volume}
              onChange={(e) => onUpdateAudio({ volume: Number(e.target.value) })}
              className="w-40 accent-[#FC8019]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.play('sonic_logo');
            }}
            className="w-full py-2 rounded-xl border border-[#E9E9EB] text-[11px] font-bold text-[#161616]"
          >
            Test Campus+ Sonic Identity
          </button>

          <div>
            <p className="text-[10.5px] font-bold text-[#686B78] mb-1.5">
              3 Distinct Notification Alert Sounds
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { sfx: 'notify_brunch', label: 'Brunch Chime' },
                  { sfx: 'notify_alert', label: 'Menu Bell' },
                  { sfx: 'notify_drop', label: 'Drop Pop' },
                ] as const
              ).map((tone) => (
                <button
                  key={tone.sfx}
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.play(tone.sfx);
                  }}
                  className="py-1.5 px-1 rounded-lg border border-[#E9E9EB] bg-[#FAFAFC] hover:bg-[#FFF2E7] hover:border-[#FC8019] text-[10px] font-bold text-[#161616] transition-colors"
                >
                  {tone.label}
                </button>
              ))}
            </div>
          </div>
        </div>
          </div>
        )}

        {/* Shortcuts */}
        <div className="bg-white rounded-2xl overflow-hidden border border-[#E9E9EB] divide-y divide-[#F2F2F5]">
          {[
            { label: 'Last-Call Bento (Good Food Saved)', screen: 'last-call' as ScreenId },
            { label: 'Growth Story (4 Pillars & Timeline)', screen: 'growth-story' as ScreenId },
            { label: 'Nudge Lab (Push Simulator)', screen: 'nudge-lab' as ScreenId },
            { label: 'Campus AI Buddy (RAG)', screen: 'campus-ai' as ScreenId },
            { label: 'Re-run Verification Onboarding', screen: 'onboarding' as ScreenId },
            { label: 'My Savings & Budget', screen: 'savings' as ScreenId },
            { label: 'Play Campus Wrapped', screen: 'wrapped' as ScreenId },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.screen)}
              className="w-full px-4 py-3 flex items-center justify-between text-left text-[13px] font-semibold text-[#161616]"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 text-[#93959F]" />
            </button>
          ))}
        </div>

        <p className="text-[10px] text-[#93959F] text-center">
          Demonstration profile is fictional · Illustrative numbers only.
        </p>
      </div>

      {/* Shareable Semester Savings Card Modal */}
      {showShareCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowShareCard(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Share Semester Savings Card"
        >
          <div
            className="w-full max-w-[340px] rounded-[26px] bg-white p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-display font-extrabold text-[14px] text-[#161616]">Share Savings Card</p>
              <button
                type="button"
                onClick={() => setShowShareCard(false)}
                className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-[#161616]" />
              </button>
            </div>
            <div className="rounded-[20px] bg-gradient-to-br from-[#16181F] via-[#1E222D] to-[#2B180F] text-white p-5 space-y-3">
              <p className="font-display font-extrabold text-[13px] text-[#FC8019]">Swiggy Campus+</p>
              <div>
                <p className="text-[11px] text-white/70">{persona.name} · {persona.campusShort}</p>
                <p className="font-display font-extrabold text-[34px] tabular-nums leading-tight mt-0.5">
                  ₹{semesterSavedRupees.toLocaleString('en-IN')}
                </p>
                <p className="text-[12px] text-white/85">Saved this semester</p>
              </div>
              <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span>{state.campusPoints} pts</span>
                <span>{state.streakDays}d streak</span>
                <span>{state.freeDeliveryUntil ? 'Free Fee ON' : 'Squad #1'}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyShare}
              className="w-full h-11 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied caption!' : 'Copy Share Caption'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
