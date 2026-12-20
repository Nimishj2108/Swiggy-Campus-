import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ScanLine,
  Search,
  Ticket,
  Volume2,
  VolumeX,
  BellOff,
  GraduationCap,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { UNIVERSITIES } from '../data/campusData';
import { VoicePreference } from '../types';
import { audioEngine } from '../lib/audio';
import { SwiggyBuddy } from './SwiggyBuddy';

interface DemoMessCard {
  id: string;
  hostel: string;
  cardNo: string;
  holder: string;
  program: string;
  validTill: string;
  accent: string;
  badge: string;
}

const DEMO_MESS_CARDS: DemoMessCard[] = [
  {
    id: 'mc-rm',
    hostel: 'Ramanujan Hostel Mess',
    cardNo: 'DTU-26-RM412',
    holder: 'Nimish Jain',
    program: 'B.Tech CS · Sem 6',
    validTill: 'May 2027',
    accent: '#FC8019',
    badge: 'Hosteller',
  },
  {
    id: 'mc-ab',
    hostel: 'Aryabhatta Hostel Mess',
    cardNo: 'DTU-26-AB109',
    holder: 'Rohan Verma',
    program: 'B.Tech ECE · Sem 4',
    validTill: 'May 2027',
    accent: '#3868D9',
    badge: 'Hosteller',
  },
  {
    id: 'mc-cv',
    hostel: 'CV Raman Hostel Mess',
    cardNo: 'DTU-26-CV284',
    holder: 'Priya Nair',
    program: 'B.Tech IT · Sem 6',
    validTill: 'May 2027',
    accent: '#1BA672',
    badge: 'Active Plan',
  },
];

interface OnboardingFlowProps {
  initialUniversity: string;
  initialStep?: 1 | 2 | 3 | 4 | 5 | 6;
  onComplete: (data: {
    university: string;
    residence: 'Hostel' | 'Day Scholar' | 'PG / Independent';
    messVerified: boolean;
    voicePref: VoicePreference;
  }) => void;
  onSkipToHome: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialUniversity,
  initialStep = 1,
  onComplete,
  onSkipToHome,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(initialStep);
  const [query, setQuery] = useState('');
  const [university, setUniversity] = useState(initialUniversity || UNIVERSITIES[0]);
  const [residence, setResidence] = useState<'Hostel' | 'Day Scholar' | 'PG / Independent'>('Hostel');
  const [hasMess, setHasMess] = useState<boolean>(true);
  const [scanning, setScanning] = useState(false);
  const [scanStage, setScanStage] = useState('');
  const [verified, setVerified] = useState(false);
  const [claimedCard, setClaimedCard] = useState<DemoMessCard | null>(null);
  const [voicePref, setVoicePref] = useState<VoicePreference>('voice_and_sound');

  const filteredUnis = UNIVERSITIES.filter((u) => u.toLowerCase().includes(query.toLowerCase()));

  const runSimulatedScan = (label: string, card?: DemoMessCard) => {
    audioEngine.unlock();
    audioEngine.play('tap');
    if (card) {
      setClaimedCard(card);
      setScanning(false);
      setVerified(true);
      audioEngine.play('verify_success');
      return;
    }
    setScanning(true);
    setScanStage(`Scanning ${label}...`);
    window.setTimeout(() => setScanStage('Extracting institution name...'), 750);
    window.setTimeout(() => setScanStage('Validating semester membership...'), 1500);
    window.setTimeout(() => {
      setScanning(false);
      setVerified(true);
      audioEngine.play('verify_success');
      if (step === 3) {
        window.setTimeout(() => setStep(4), 600);
      } else {
        window.setTimeout(() => setStep(5), 600);
      }
    }, 2200);
  };

  return (
    <div className="min-h-full bg-white flex flex-col animate-screen-in">
      {/* Top Bar */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#E9E9EB]">
        <button
          type="button"
          onClick={() => (step === 1 ? onSkipToHome() : setStep((s) => (s - 1) as typeof step))}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F2F2F5]"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4 text-[#161616]" />
        </button>
        <div className="flex gap-1.5 flex-1 justify-center px-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span
              key={n}
              className={`h-1 rounded-full transition-all ${
                n <= step ? 'bg-[#FC8019] w-6' : 'bg-[#E9E9EB] w-3'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={onSkipToHome}
          className="text-[12px] font-bold text-[#686B78]"
        >
          Skip
        </button>
      </div>

      <div className="flex-1 p-5 flex flex-col">
        {/* STEP 1: University Selection */}
        {step === 1 && (
          <div className="flex-1 flex flex-col">
            <h2 className="font-display text-[22px] font-extrabold text-[#161616] leading-tight">
              Where do you study?
            </h2>
            <p className="text-[13px] text-[#686B78] mt-1">
              We'll load campus dining spots, mess menus & Drop zones.
            </p>
            <div className="mt-4 flex items-center gap-2 bg-[#F2F2F5] rounded-xl px-3 h-11 border border-[#E9E9EB]">
              <Search className="w-4 h-4 text-[#686B78]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search college or campus"
                className="bg-transparent text-[13px] w-full focus:outline-none"
              />
            </div>
            <div className="mt-3 space-y-2 overflow-y-auto flex-1 max-h-[420px] phone-scroll">
              {filteredUnis.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.play('tap');
                    setUniversity(u);
                  }}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border text-[13px] font-semibold flex items-center justify-between transition-colors ${
                    university === u
                      ? 'border-[#FC8019] bg-[#FFF2E7] text-[#161616]'
                      : 'border-[#E9E9EB] bg-white text-[#161616]'
                  }`}
                >
                  <span className="truncate pr-2">{u}</span>
                  {university === u && <CheckCircle2 className="w-4 h-4 text-[#FC8019] shrink-0" />}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="mt-4 w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px] active:scale-[0.98]"
            >
              Continue
            </button>
          </div>
        )}

        {/* STEP 2: Residence Type */}
        {step === 2 && (
          <div className="flex-1 flex flex-col">
            <h2 className="font-display text-[22px] font-extrabold text-[#161616]">Where do you stay?</h2>
            <p className="text-[13px] text-[#686B78] mt-1">
              Helps tailor Mess Escape eligibility and delivery drop points.
            </p>
            <div className="mt-5 space-y-3">
              {(
                [
                  { id: 'Hostel', desc: 'Active hostel mess · Eligible for 5 Mess Escapes/month' },
                  { id: 'Day Scholar', desc: 'Commuting daily · Brunch Break & Fit My Break' },
                  { id: 'PG / Independent', desc: 'No mess plan · Brunch Break & Campus Drops savings' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    audioEngine.play('tap');
                    setResidence(opt.id);
                    setHasMess(opt.id === 'Hostel');
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    residence === opt.id ? 'border-[#FC8019] bg-[#FFF2E7]' : 'border-[#E9E9EB] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-[15px] text-[#161616]">{opt.id}</span>
                    {residence === opt.id && <CheckCircle2 className="w-4 h-4 text-[#FC8019]" />}
                  </div>
                  <p className="text-[12px] text-[#686B78] mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="mt-auto w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px]"
            >
              Continue
            </button>
          </div>
        )}

        {/* STEP 3: Student Verification */}
        {step === 3 && (
          <div className="flex-1 flex flex-col">
            <h2 className="font-display text-[22px] font-extrabold text-[#161616]">Verify student status</h2>
            <p className="text-[13px] text-[#686B78] mt-1">
              Synthetic demonstration verification — no real personal ID is required or stored.
            </p>

            {scanning ? (
              <div className="mt-6 rounded-2xl border-2 border-[#FC8019] bg-[#161616] p-5 text-white relative overflow-hidden h-[240px] flex flex-col items-center justify-center">
                <div className="absolute inset-x-4 top-4 h-0.5 bg-[#FC8019] shadow-[0_0_12px_#FC8019] animate-scan-line" />
                <GraduationCap className="w-10 h-10 text-[#FC8019] mb-3" />
                <p className="font-display font-bold text-[14px]">{scanStage}</p>
                <p className="text-[11px] text-white/60 mt-1">Local simulated OCR · No upload stored</p>
              </div>
            ) : (
              <div className="mt-5 space-y-2.5">
                {[
                  { label: 'Demo Student Verification (Instant)', sub: 'DTU · B.Tech CS · Valid 2026–27' },
                  { label: 'College Email Verification', sub: 'student@dtu.ac.in (simulated OTP)' },
                  { label: 'Scan Student ID Card', sub: 'Camera alignment guide demo' },
                  { label: 'Existing Swiggy Student Rewards', sub: 'Link verified status' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => runSimulatedScan(opt.label)}
                    className="w-full text-left p-3.5 rounded-2xl border border-[#E9E9EB] hover:border-[#FC8019] hover:bg-[#FFF2E7]/40 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <p className="font-display font-bold text-[13px] text-[#161616]">{opt.label}</p>
                      <p className="text-[11px] text-[#686B78]">{opt.sub}</p>
                    </div>
                    <ScanLine className="w-4 h-4 text-[#FC8019] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: Mess Membership Verification */}
        {step === 4 && (
          <div className="flex-1 flex flex-col">
            <h2 className="font-display text-[22px] font-extrabold text-[#161616] leading-tight">
              Do you have an active mess subscription?
            </h2>
            <p className="text-[13px] text-[#686B78] mt-1">
              Mess members unlock 5 monthly Mess Escape tickets. Non-mess users still get Brunch Break (≤ 5 km) &amp; Campus Drops.
            </p>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => setHasMess(true)}
                className={`h-11 rounded-xl border font-display font-bold text-[13px] ${
                  hasMess ? 'border-[#FC8019] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB] text-[#686B78]'
                }`}
              >
                Yes, I have mess
              </button>
              <button
                type="button"
                onClick={() => setHasMess(false)}
                className={`h-11 rounded-xl border font-display font-bold text-[13px] ${
                  !hasMess ? 'border-[#FC8019] bg-[#FFF2E7] text-[#FF5200]' : 'border-[#E9E9EB] text-[#686B78]'
                }`}
              >
                No mess plan
              </button>
            </div>

            {hasMess ? (
              <div className="mt-4 space-y-2.5">
                {!claimedCard ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="font-display font-extrabold text-[13px] text-[#161616] flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-[#FC8019]" />
                        Claim a demo mess card
                      </p>
                      <span className="text-[10px] font-bold text-[#93959F] uppercase tracking-wide">
                        No upload needed
                      </span>
                    </div>

                    {DEMO_MESS_CARDS.map((card) => (
                      <div
                        key={card.id}
                        className="rounded-2xl border border-[#E9E9EB] bg-white overflow-hidden shadow-xs"
                      >
                        <div
                          className="h-1.5 w-full"
                          style={{ backgroundColor: card.accent }}
                        />
                        <div className="p-3 flex items-center justify-between gap-2.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="text-[9.5px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded text-white shrink-0"
                                style={{ backgroundColor: card.accent }}
                              >
                                {card.badge}
                              </span>
                              <span className="font-mono text-[10px] font-bold text-[#686B78] truncate">
                                #{card.cardNo}
                              </span>
                            </div>
                            <p className="font-display font-extrabold text-[13px] text-[#161616] mt-1 truncate">
                              {card.hostel}
                            </p>
                            <p className="text-[11px] text-[#686B78] truncate">
                              {card.holder} · {card.program} · Valid {card.validTill}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => runSimulatedScan(card.hostel, card)}
                            className="px-3 py-2 rounded-xl bg-[#161616] hover:bg-[#FC8019] text-white font-display font-extrabold text-[11px] transition-colors shrink-0 active:scale-95"
                          >
                            Claim
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div
                      className="rounded-2xl border-2 bg-[#F4FAF7] p-3.5"
                      style={{ borderColor: '#1BA672' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-5 h-5 text-[#1BA672] shrink-0" />
                          <div className="min-w-0">
                            <p className="font-display font-extrabold text-[13.5px] text-[#1BA672]">
                              Card Claimed &amp; Instantly Verified!
                            </p>
                            <p className="text-[11px] font-bold text-[#161616] truncate mt-0.5">
                              {claimedCard.hostel} · #{claimedCard.cardNo}
                            </p>
                            <p className="text-[10.5px] text-[#686B78] truncate">
                              {claimedCard.holder} · Valid {claimedCard.validTill}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setClaimedCard(null);
                            setVerified(false);
                          }}
                          className="text-[10.5px] font-bold text-[#686B78] underline shrink-0"
                        >
                          Switch
                        </button>
                      </div>
                    </div>

                    {/* Very small compact box explaining how verification tech works */}
                    <div className="rounded-xl bg-[#F8F9FC] border border-[#E9E9EB] px-3 py-2 text-[10px] text-[#686B78] leading-snug">
                      <p className="font-bold text-[#161616] flex items-center gap-1 mb-0.5">
                        <ShieldCheck className="w-3 h-3 text-[#3868D9]" />
                        How this system verifies (Tech)
                      </p>
                      <p>
                        Extracts hostel/roll code → matches DTU active semester pattern &amp; QR checksum → stores only a hashed <span className="font-mono text-[#161616]">verified=true</span> flag with zero personal data saved.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.play('ticket_tear');
                        setStep(5);
                      }}
                      className="w-full h-11 rounded-xl bg-[#1BA672] text-white font-display font-extrabold text-[13px]"
                    >
                      Claim 5 Mess Escape Tickets →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 p-4 rounded-2xl bg-[#F2F2F5] text-[12px] text-[#686B78] leading-relaxed">
                No problem! You still get full access to Brunch Break ₹75 OFF (within 5 km), Campus Community, Campus Drops free delivery, Punjabi Angithi, Haldiram&apos;s, and Beyond the Gate Dineout.
              </div>
            )}

            {!hasMess && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('tap');
                  setStep(6);
                }}
                className="mt-auto w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px]"
              >
                Continue to Audio Setup
              </button>
            )}
          </div>
        )}

        {/* STEP 5: 5 Mess Escape Tickets Unlocked! */}
        {step === 5 && (
          <div className="flex-1 flex flex-col items-center text-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#1BA672]/15 text-[#1BA672] flex items-center justify-center mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="font-display text-[22px] font-extrabold text-[#161616]">You're officially in!</h2>
            <p className="text-[13px] text-[#686B78] mt-1">
              5 Mess Escapes unlocked for this month.
            </p>
            <p className="text-[11px] text-[#93959F] mt-0.5">{university}</p>

            <div className="mt-6 w-full space-y-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="animate-ticket-enter rounded-xl bg-gradient-to-r from-[#FF5200] to-[#FC8019] text-white px-4 py-2.5 flex items-center justify-between shadow-sm"
                  style={{ animationDelay: `${n * 0.14}s` }}
                >
                  <div className="flex items-center gap-2">
                    <Ticket className="w-4 h-4" />
                    <span className="font-display font-extrabold text-[12px]">Mess Escape #{n}</span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-white/90">30% off up to ₹50</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setStep(6)}
              className="mt-6 w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px]"
            >
              Personalise my Campus+
            </button>
          </div>
        )}

        {/* STEP 6: Buddy Talks Audio Preference */}
        {step === 6 && (
          <div className="flex-1 flex flex-col">
            <div className="flex justify-center mt-2 mb-3">
              <SwiggyBuddy mood="waving" size={92} />
            </div>
            <h2 className="font-display text-[22px] font-extrabold text-[#161616] text-center">
              Would you like Buddy to talk?
            </h2>
            <p className="text-[13px] text-[#686B78] text-center mt-1">
              You can switch English/Hinglish or mute anytime from the header.
            </p>

            <div className="mt-5 space-y-2.5">
              {(
                [
                  { id: 'voice_and_sound', title: 'Voice + Sounds', desc: 'Spoken nudges, subtitles & Campus+ chimes', icon: Volume2 },
                  { id: 'sound_only', title: 'Sounds Only', desc: 'Subtle kitchen SFX & subtitles, no voice', icon: BellOff },
                  { id: 'silent', title: 'Silent', desc: 'Subtitles only, completely quiet mode', icon: VolumeX },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      audioEngine.unlock();
                      setVoicePref(opt.id);
                      if (opt.id !== 'silent') audioEngine.play('food_pop');
                    }}
                    className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 ${
                      voicePref === opt.id ? 'border-[#FC8019] bg-[#FFF2E7]' : 'border-[#E9E9EB] bg-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${voicePref === opt.id ? 'text-[#FF5200]' : 'text-[#686B78]'}`} />
                    <div>
                      <p className="font-display font-bold text-[14px] text-[#161616]">{opt.title}</p>
                      <p className="text-[11px] text-[#686B78]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                if (voicePref !== 'silent') audioEngine.play('sonic_logo');
                onComplete({ university, residence, messVerified: hasMess, voicePref });
              }}
              className="mt-auto w-full h-12 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[14px]"
            >
              Continue to Food DNA
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
