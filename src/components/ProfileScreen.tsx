import React from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { AppState, PersonaProfile, ScreenId, VoiceLanguage, VoicePreference } from '../types';
import { audioEngine } from '../lib/audio';
import { SwiggyBuddy } from './SwiggyBuddy';

interface ProfileScreenProps {
  state: AppState;
  persona: PersonaProfile;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onUpdateAudio: (partial: Partial<AppState['voiceSettings']>) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  state,
  persona,
  onBack,
  onNavigate,
  onUpdateAudio,
}) => {
  const vs = state.voiceSettings;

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

        {/* Shortcuts */}
        <div className="bg-white rounded-2xl overflow-hidden border border-[#E9E9EB] divide-y divide-[#F2F2F5]">
          {[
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
          Demonstration profile is fictional · No personal data leaves your device.
        </p>
      </div>
    </div>
  );
};
