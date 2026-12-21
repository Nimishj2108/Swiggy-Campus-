import React from 'react';
import {
  Bell,
  Coffee,
  Film,
  Heart,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Volume2,
} from 'lucide-react';
import { AppMode, ScreenId } from '../types';
import { audioEngine, SoundEffect } from '../lib/audio';

export type FeatureKey =
  | 'brunch-break'
  | 'mess-escape'
  | 'community'
  | 'food-dna'
  | 'campus-drops'
  | 'beyond-gate'
  | 'onboarding'
  | 'alerts';

export interface IntroducedFeature {
  key: FeatureKey;
  priority: string;
  title: string;
  badge: string;
  screen: ScreenId;
  onboardingStep?: 1 | 2 | 3 | 4 | 5 | 6;
  oneLiner: string;
  whyEmbedded: string;
  whyHappening: string;
  howHappening: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

export const INTRODUCED_FEATURES: IntroducedFeature[] = [
  {
    key: 'brunch-break',
    priority: '01',
    title: 'Brunch Break · ≤ 5 km',
    badge: '10 AM–12 PM',
    screen: 'brunch-break',
    oneLiner:
      'Flat ₹75 off during brunch timings for college students and all audiences — within 5 km only.',
    whyEmbedded:
      'Messes have low breakfast attendance, proved and recorded. Keeping the radius at 5 km cuts delivery charges sharply.',
    whyHappening:
      'Breakfast attendance drops sharply after 8:30 AM. Opening brunch offers for students and nearby audiences puts idle kitchens to work.',
    howHappening:
      'Geo-fence locks offers within 5 km of DTU → unlocks ₹75 OFF (10:00–12:00) → short routes keep fees low and deliveries fast.',
    icon: Coffee,
    accent: '#FC8019',
  },
  {
    key: 'mess-escape',
    priority: '02',
    title: 'Mess Escape Tickets',
    badge: '5 Free + ₹149',
    screen: 'mess-escape',
    oneLiner:
      '5 free monthly passes (30% off up to ₹50). After all 5 expire, students can buy 5 more Mess Escape coupons at ₹149.',
    whyEmbedded:
      'Prepaid hostellers dislike paying double on bad mess days. Paid ₹149 refill packs also unlock recurring Swiggy revenue.',
    whyHappening:
      'Students abandon carts on weekdays because ordering outside feels like wasting prepaid mess fees — heavy users want more passes after 5.',
    howHappening:
      'Verified mess card unlocks 5 free monthly passes → auto-applies 30% off (max ₹50) → buy +5 more Escape cards for ₹149 anytime.',
    icon: Ticket,
    accent: '#ff5200',
  },
  {
    key: 'community',
    priority: '03',
    title: 'Campus Community',
    badge: 'Live Alerts',
    screen: 'community',
    oneLiner:
      'See live hostel mess chatter and get notified when your trigger dishes trend — activate Mess Escape in one tap.',
    whyEmbedded:
      'Students already warn each other on hostel groups. Bringing that signal inside Campus+ turns frustration into instant action.',
    whyHappening:
      'Nobody likes walking into the mess only to discover Lauki or watery dal after waiting in line.',
    howHappening:
      'Pick your Escape trigger dishes → hostel peers post live updates → Campus+ rings an alert so you activate Mess Escape right away.',
    icon: MessageSquareHeart,
    accent: '#E11D48',
  },
  {
    key: 'food-dna',
    priority: '04',
    title: 'Food DNA · Swipe & Tune',
    badge: 'Audio Swipe',
    screen: 'food-dna',
    oneLiner:
      'Swipe left to skip, right to love, or tap for occasional — every swipe plays its own pleasant melodic tune!',
    whyEmbedded:
      'Makes onboarding fun in 15 seconds while mapping dislikes (like Lauki) to instant Mess Escape alerts.',
    whyHappening:
      'Students skip boring checkboxes and forms, leaving food apps clueless about their tastes, allergies & budget.',
    howHappening:
      'Card deck with ← Skip pluck, ↑ Maybe bell & → Love kalimba chime → locks diet/allergy filters & personal DNA badges.',
    icon: Heart,
    accent: '#0eaf79',
  },
  {
    key: 'campus-drops',
    priority: '05',
    title: 'Campus Drops',
    badge: 'Free Delivery',
    screen: 'campus-drops',
    oneLiner:
      'Scheduled group drops at DTU gates that unlock free delivery once 20 students join together.',
    whyEmbedded:
      'Single-order delivery fees eat up student budgets. Batching 20 gate orders cuts per-student logistics cost.',
    whyHappening:
      'Multiple riders travel to the exact same DTU gate at lunchtime carrying small individual meals.',
    howHappening:
      'Students pool into one countdown window → counter hits 20/20 → consolidated drop unlocks ₹0 delivery with QR pickup.',
    icon: Users,
    accent: '#1BA672',
  },
  {
    key: 'beyond-gate',
    priority: '06',
    title: 'Popular Spots ≤ 5 km',
    badge: 'Nearby Picks',
    screen: 'beyond-gate',
    oneLiner:
      'Features trusted picks like Punjabi Angithi, Haldiram’s & Biryani Blues matched to tight class gaps.',
    whyEmbedded:
      'Long-distance restaurants raise delivery charges and miss short breaks. Hyper-local kitchens stay affordable and punctual.',
    whyHappening:
      '25–45 minute lecture breaks and steep delivery charges kill everyday student orders.',
    howHappening:
      'Curates high-rated spots 2.4–3.6 km from DTU with break-fit ETAs and budget combos.',
    icon: MapPin,
    accent: '#1BA672',
  },
  {
    key: 'onboarding',
    priority: '07',
    title: 'Mess Card Verify',
    badge: 'Claim Demo',
    screen: 'onboarding',
    onboardingStep: 4,
    oneLiner:
      'Choose & claim from 3 pre-loaded demo hostel mess cards — instant verification with compact tech explainer.',
    whyEmbedded:
      'Stops non-mess abuse of Escape tickets while letting judges test verification in one tap.',
    whyHappening:
      'Subsidised student passes lose sustainability if unverified accounts claim them or sign-up takes days.',
    howHappening:
      'Select a hostel card → validates DTU roll/QR checksum → saves only a hashed verified=true flag.',
    icon: ShieldCheck,
    accent: '#3868D9',
  },
  {
    key: 'alerts',
    priority: '08',
    title: '3-Sound Smart Alerts',
    badge: 'Audio UX',
    screen: 'profile',
    oneLiner:
      'Distinct Sunrise Chime, Menu Alert Bell & Group Drop Pop tones so every ping carries instant meaning.',
    whyEmbedded:
      'Students ignore generic buzzes. Unique audio motifs separate Brunch deals, Community triggers & Drop unlocks.',
    whyHappening:
      'Time-sensitive brunch windows and group drops expire unnoticed when alerts all sound alike.',
    howHappening:
      'Web Audio synthesizes 3 bespoke cues mapped to each notification type — tap below to preview.',
    icon: Bell,
    accent: '#FC8019',
  },
];

const SOUND_SAMPLES: Array<{ label: string; sfx: SoundEffect }> = [
  { label: 'Brunch', sfx: 'notify_brunch' },
  { label: 'Alert', sfx: 'notify_alert' },
  { label: 'Drop', sfx: 'notify_drop' },
];

const DNA_SWIPE_TUNES: Array<{ label: string; sfx: SoundEffect; color: string }> = [
  { label: '← Skip', sfx: 'dna_swipe_left', color: '#ff5200' },
  { label: 'OK', sfx: 'dna_swipe_up', color: '#3868D9' },
  { label: 'Love →', sfx: 'dna_swipe_right', color: '#0eaf79' },
];

export function resolveActiveFeatureKey(screen: ScreenId, mode: AppMode): FeatureKey {
  if (mode === 'ops') return 'campus-drops';
  if (screen === 'brunch-break' || screen === 'growth-story' || screen === 'last-call') return 'brunch-break';
  if (screen === 'mess-escape') return 'mess-escape';
  if (screen === 'food-dna') return 'food-dna';
  if (screen === 'community' || screen === 'mess-menu' || screen === 'campus-ai') return 'community';
  if (screen === 'campus-drops' || screen === 'tracking' || screen === 'instamart') return 'campus-drops';
  if (screen === 'beyond-gate' || screen === 'swiggy-home' || screen === 'scenes') return 'beyond-gate';
  if (screen === 'onboarding') return 'onboarding';
  if (screen === 'profile' || screen === 'nudge-lab') return 'alerts';
  return 'brunch-break';
}

const SCREEN_LABELS: Record<ScreenId, string> = {
  'swiggy-home': 'Swiggy Food Home',
  instamart: 'Swiggy Instamart (14 mins)',
  scenes: 'Swiggy Scenes (Events & Nightlife)',
  onboarding: 'Claim Mess Card Verify',
  'food-dna': 'Food DNA Setup',
  'campus-home': 'Campus+ Home',
  community: 'Campus Community & Triggers',
  'mess-menu': 'Weekly Mess Menu',
  'brunch-break': 'Break Bites & Brunch (≤ 5 km)',
  'mess-escape': 'Mess Escape Tickets',
  'campus-drops': 'Squad & Campus Drops',
  'beyond-gate': 'Dineout & Party Mode',
  cart: 'Cart & Deal Stacker',
  tracking: 'Live Drop Tracking',
  savings: 'Student Savings',
  wrapped: 'Campus Wrapped',
  profile: 'Campus+ Hub & Alert Sounds',
  'campus-ai': 'Campus AI Buddy (RAG)',
  'nudge-lab': 'Nudge Lab (Push Simulator)',
  'growth-story': 'Growth Story & Timeline',
  'last-call': 'Last-Call Bento (Good Food Saved)',
};

const FilmAnimationScene: React.FC<{ featureKey: FeatureKey }> = ({ featureKey }) => {
  switch (featureKey) {
    case 'brunch-break':
      return (
        <svg viewBox="0 0 320 164" className="w-full h-[176px]" aria-hidden="true">
          {/* Left: 5 km geo-fence */}
          <circle cx="84" cy="84" r="54" fill="none" stroke="#FC8019" strokeOpacity="0.22" strokeDasharray="4 4" />
          <circle cx="84" cy="84" r="35" fill="none" stroke="#FC8019" strokeOpacity="0.45" />
          <circle cx="84" cy="84" r="16" fill="#FC8019" fillOpacity="0.25" stroke="#FC8019" strokeWidth="1.8" />
          <text x="84" y="88" textAnchor="middle" fill="#FFF" fontSize="9.5" fontWeight="800">DTU</text>
          <text x="84" y="152" textAnchor="middle" fill="#FC8019" fontSize="8.8" fontWeight="800">5 KM CAP · LOW FEE</text>
          <circle cx="110" cy="64" r="4.5" fill="#1BA672" className="animate-film-dot" />
          <circle cx="58" cy="68" r="4.5" fill="#FC8019" className="animate-film-dot" style={{ animationDelay: '0.4s' }} />
          <circle cx="96" cy="112" r="4.5" fill="#FACC15" className="animate-film-dot" style={{ animationDelay: '0.8s' }} />

          {/* Right: Separated Attendance Dip -> Brunch Rise curve */}
          <text x="164" y="22" fill="#FCA5A5" fontSize="8.5" fontWeight="800">MESS ↓</text>
          <text x="302" y="22" textAnchor="end" fill="#6EE7B7" fontSize="8.5" fontWeight="800">BRUNCH 10–12 ↑</text>
          <line x1="164" y1="114" x2="302" y2="114" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1.2" />
          <path d="M164 42 Q196 106 226 104" fill="none" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M226 104 Q264 38 302 44" fill="none" stroke="#1BA672" strokeWidth="3.2" strokeDasharray="7 5" className="animate-dash-flow" />
          <text x="184" y="128" fill="#94A3B8" fontSize="7.5" fontWeight="600">8:30 AM</text>
          <text x="274" y="128" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontWeight="600">10:30 AM</text>
          <rect x="202" y="136" width="96" height="22" rx="6" fill="#FC8019" />
          <text x="250" y="150.5" textAnchor="middle" fill="#FFF" fontSize="9.5" fontWeight="800">FLAT ₹75 OFF</text>
        </svg>
      );

    case 'community':
      return (
        <svg viewBox="0 0 320 164" className="w-full h-[176px]" aria-hidden="true">
          <rect x="14" y="24" width="132" height="44" rx="10" fill="#232734" stroke="#E11D48" strokeOpacity="0.75" />
          <text x="24" y="42" fill="#FDA4AF" fontSize="8" fontWeight="800">RAMANUJAN · 18 VOTES</text>
          <text x="24" y="57" fill="#FFF" fontSize="9.5" fontWeight="700">“Lauki &amp; watery dal!”</text>
          <rect x="14" y="80" width="132" height="44" rx="10" fill="#232734" stroke="#FC8019" strokeOpacity="0.7" />
          <text x="24" y="98" fill="#FDBA74" fontSize="8" fontWeight="800">ARYABHATTA · 12 VOTES</text>
          <text x="24" y="113" fill="#FFF" fontSize="9.5" fontWeight="700">“Anyone escaping today?”</text>
          <path d="M150 74 L190 74" stroke="#FC8019" strokeWidth="3" strokeDasharray="6 4" className="animate-dash-flow" />
          <polygon points="190,68 200,74 190,80" fill="#FC8019" />
          <rect x="204" y="30" width="102" height="88" rx="14" fill="#2A1219" stroke="#E11D48" strokeWidth="1.8" className="animate-film-dot" />
          <text x="255" y="55" textAnchor="middle" fill="#FDA4AF" fontSize="8.5" fontWeight="800">BELL ALERT</text>
          <text x="255" y="75" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="800">Trigger Hit!</text>
          <rect x="216" y="88" width="78" height="20" rx="5" fill="#FC8019" />
          <text x="255" y="101.5" textAnchor="middle" fill="#FFF" fontSize="8" fontWeight="800">ACTIVATE ESCAPE</text>
          <text x="160" y="148" textAnchor="middle" fill="#CBD5E1" fontSize="8.8" fontWeight="700">
            COMMUNITY BUZZ → INSTANT NOTIFY → ESCAPE
          </text>
        </svg>
      );

    case 'mess-escape':
      return (
        <svg viewBox="0 0 320 172" className="w-full h-[182px]" aria-hidden="true">
          {/* 5 Free Monthly Passes */}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${12 + i * 24}, ${24 + (i % 2) * 5})`}>
              <rect
                width="38"
                height="66"
                rx="8"
                fill={i < 4 ? '#232734' : '#3B1810'}
                stroke="#ff5200"
                strokeWidth={i === 4 ? 1.8 : 1}
                strokeOpacity={i === 4 ? 0.95 : 0.45}
                className={i === 4 ? 'animate-film-dot' : undefined}
              />
              <text x="19" y="25" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontWeight="700">FREE</text>
              <text x="19" y="42" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="800">#{i + 1}</text>
              <text x="19" y="56" textAnchor="middle" fill="#FDBA74" fontSize="7.5" fontWeight="800">-30%</text>
            </g>
          ))}

          {/* Animated flow arrow to Paid Refill Pack */}
          <path d="M156 58 L192 58" stroke="#0eaf79" strokeWidth="3" strokeDasharray="6 4" className="animate-dash-flow" />
          <polygon points="190,52 200,58 190,64" fill="#0eaf79" />

          {/* Paid +5 Pack @ ₹149 */}
          <g transform="translate(202, 20)" className="animate-float">
            <rect width="106" height="78" rx="12" fill="url(#escapeGrad)" stroke="#FEF08A" strokeWidth="1.6" />
            <defs>
              <linearGradient id="escapeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff5200" />
                <stop offset="100%" stopColor="#0eaf79" />
              </linearGradient>
            </defs>
            <rect x="10" y="9" width="86" height="16" rx="5" fill="rgba(2,6,12,0.35)" />
            <text x="53" y="20" textAnchor="middle" fill="#FEF08A" fontSize="7.5" fontWeight="800">ALL 5 USED?</text>
            <text x="53" y="43" textAnchor="middle" fill="#FFF" fontSize="12.5" fontWeight="800">+5 PASSES</text>
            <text x="53" y="61" textAnchor="middle" fill="#FFF" fontSize="14.5" fontWeight="800">₹149 ONLY</text>
            <text x="53" y="72" textAnchor="middle" fill="#D1FAE5" fontSize="6.8" fontWeight="700">NEW REVENUE STREAM</text>
          </g>

          {/* Bottom revenue & savings bar */}
          <rect x="16" y="114" width="288" height="32" rx="9" fill="#131924" stroke="#2D3342" />
          <circle cx="32" cy="130" r="5" fill="#0eaf79" className="animate-film-dot" />
          <text x="44" y="133.5" fill="#E2E8F0" fontSize="8.8" fontWeight="700">
            5 Free / Month → Buy 5 More @ ₹149 (up to ₹250 value)
          </text>
          <text x="160" y="162" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontWeight="800">
            SAVES STUDENTS MONEY · GROWS SWIGGY REVENUE
          </text>
        </svg>
      );

    case 'beyond-gate':
      return (
        <svg viewBox="0 0 320 164" className="w-full h-[176px]" aria-hidden="true">
          <circle cx="160" cy="76" r="62" fill="#FC8019" fillOpacity="0.06" stroke="#FC8019" strokeOpacity="0.35" strokeDasharray="4 4" />
          <circle cx="160" cy="76" r="38" fill="none" stroke="#1BA672" strokeOpacity="0.38" />
          <circle cx="160" cy="76" r="12" fill="#FC8019" />
          <text x="160" y="80" textAnchor="middle" fill="#FFF" fontSize="8" fontWeight="800">DTU</text>
          <line x1="160" y1="76" x2="78" y2="48" stroke="#FC8019" strokeWidth="1.8" strokeDasharray="4 3" className="animate-dash-flow" />
          <circle cx="78" cy="48" r="6" fill="#1BA672" className="animate-film-dot" />
          <text x="76" y="34" textAnchor="middle" fill="#FFF" fontSize="8.5" fontWeight="700">Punjabi Angithi · 2.4 km</text>
          <line x1="160" y1="76" x2="244" y2="50" stroke="#FC8019" strokeWidth="1.8" strokeDasharray="4 3" className="animate-dash-flow" />
          <circle cx="244" cy="50" r="6" fill="#FACC15" className="animate-film-dot" style={{ animationDelay: '0.5s' }} />
          <text x="242" y="34" textAnchor="middle" fill="#FFF" fontSize="8.5" fontWeight="700">Haldiram&apos;s · 3.1 km</text>
          <line x1="160" y1="76" x2="238" y2="112" stroke="#FC8019" strokeWidth="1.8" strokeDasharray="4 3" className="animate-dash-flow" />
          <circle cx="238" cy="112" r="6" fill="#FC8019" className="animate-film-dot" style={{ animationDelay: '0.9s' }} />
          <text x="238" y="130" textAnchor="middle" fill="#FFF" fontSize="8.5" fontWeight="700">Biryani Blues · 3.6 km</text>
          <text x="76" y="148" textAnchor="middle" fill="#6EE7B7" fontSize="8.6" fontWeight="800">ALL WITHIN 5 KM</text>
        </svg>
      );

    case 'food-dna':
      return (
        <svg viewBox="0 0 320 170" className="w-full h-[180px]" aria-hidden="true">
          {/* Left Skip Card */}
          <g transform="translate(18, 34) rotate(-8 42 52)">
            <rect width="84" height="104" rx="14" fill="#2A1612" stroke="#ff5200" strokeWidth="1.6" />
            <text x="42" y="34" textAnchor="middle" fill="#FDBA74" fontSize="8" fontWeight="800">← SWIPE LEFT</text>
            <text x="42" y="58" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Lauki</text>
            <rect x="18" y="72" width="48" height="18" rx="6" fill="#ff5200" />
            <text x="42" y="84.5" textAnchor="middle" fill="#FFF" fontSize="8" fontWeight="800">SKIP ✕</text>
          </g>

          {/* Center Musical Swipe Card */}
          <g transform="translate(114, 18)" className="animate-float">
            <rect width="92" height="114" rx="16" fill="#1E2430" stroke="#FACC15" strokeWidth="2" />
            <circle cx="46" cy="48" r="21" fill="#0eaf79" fillOpacity="0.25" stroke="#0eaf79" strokeWidth="1.6" />
            <text x="46" y="53" textAnchor="middle" fill="#6EE7B7" fontSize="14" fontWeight="800">♪</text>
            <text x="46" y="84" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="800">Food DNA</text>
            <text x="46" y="99" textAnchor="middle" fill="#94A3B8" fontSize="7.4" fontWeight="700">TAP OR SWIPE</text>
          </g>

          {/* Right Love Card */}
          <g transform="translate(218, 34) rotate(8 42 52)">
            <rect width="84" height="104" rx="14" fill="#0F2A22" stroke="#0eaf79" strokeWidth="1.8" className="animate-film-dot" />
            <text x="42" y="34" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontWeight="800">SWIPE RIGHT →</text>
            <text x="42" y="58" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="800">Paneer</text>
            <rect x="18" y="72" width="48" height="18" rx="6" fill="#0eaf79" />
            <text x="42" y="84.5" textAnchor="middle" fill="#FFF" fontSize="8" fontWeight="800">LOVE ♥</text>
          </g>

          <text x="160" y="156" textAnchor="middle" fill="#6EE7B7" fontSize="8.4" fontWeight="800">
            SKIP PLUCK · MAYBE BELL · LOVE KALIMBA CHIME
          </text>
        </svg>
      );

    case 'campus-drops':
      return (
        <svg viewBox="0 0 320 164" className="w-full h-[176px]" aria-hidden="true">
          {[
            [40, 32],
            [32, 78],
            [44, 122],
            [92, 42],
            [92, 110],
          ].map(([x, y], i) => (
            <g key={i}>
              <line x1={x} y1={y} x2="174" y2="78" stroke="#1BA672" strokeWidth="2" strokeDasharray="5 4" className="animate-dash-flow" />
              <circle cx={x} cy={y} r="7" fill="#FC8019" className="animate-film-dot" style={{ animationDelay: `${i * 0.25}s` }} />
            </g>
          ))}
          <rect x="172" y="42" width="128" height="72" rx="14" fill="#132A21" stroke="#1BA672" strokeWidth="2" />
          <text x="236" y="69" textAnchor="middle" fill="#6EE7B7" fontSize="9.2" fontWeight="700">DTU MAIN GATE</text>
          <text x="236" y="92" textAnchor="middle" fill="#FFF" fontSize="14.5" fontWeight="800">20 / 20 ORDERS</text>
          <text x="160" y="148" textAnchor="middle" fill="#6EE7B7" fontSize="9" fontWeight="800">
            1 CONSOLIDATED DROP → ₹0 DELIVERY FEE
          </text>
        </svg>
      );

    case 'onboarding':
      return (
        <svg viewBox="0 0 320 164" className="w-full h-[176px]" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${18 + i * 12}, ${26 + i * 18})`}>
              <rect width="88" height="48" rx="8" fill="#1E212B" stroke={i === 2 ? '#FC8019' : '#475569'} strokeWidth={i === 2 ? 2 : 1.2} />
              <rect x="10" y="12" width="20" height="20" rx="4" fill={i === 0 ? '#3868D9' : i === 1 ? '#1BA672' : '#FC8019'} />
              <line x1="38" y1="17" x2="76" y2="17" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
              <line x1="38" y1="28" x2="66" y2="28" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
          <path d="M132 76 L166 76" stroke="#3868D9" strokeWidth="2.8" strokeDasharray="4 4" className="animate-dash-flow" />
          <rect x="170" y="34" width="64" height="82" rx="12" fill="#172036" stroke="#3868D9" strokeWidth="1.8" />
          <text x="202" y="64" textAnchor="middle" fill="#93C5FD" fontSize="8.8" fontWeight="800">PATTERN</text>
          <text x="202" y="80" textAnchor="middle" fill="#FFF" fontSize="8.5" fontWeight="700">QR CHECK</text>
          <text x="202" y="96" textAnchor="middle" fill="#93C5FD" fontSize="8" fontWeight="700">1-TAP</text>
          <path d="M236 76 L250 76" stroke="#1BA672" strokeWidth="2.8" strokeDasharray="4 4" className="animate-dash-flow" />
          <circle cx="276" cy="76" r="26" fill="#132A21" stroke="#1BA672" strokeWidth="2.2" className="animate-film-dot" />
          <text x="276" y="73" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontWeight="800">HASH</text>
          <text x="276" y="86" textAnchor="middle" fill="#FFF" fontSize="8.5" fontWeight="800">OK ✓</text>
          <text x="160" y="148" textAnchor="middle" fill="#94A3B8" fontSize="8.6" fontWeight="700">
            CLAIM 1 OF 3 DEMO CARDS → ZERO UPLOAD
          </text>
        </svg>
      );

    case 'alerts':
      return (
        <svg viewBox="0 0 320 164" className="w-full h-[176px]" aria-hidden="true">
          {[
            { x: 24, title: 'SUNRISE CHIME', sub: 'Brunch ₹75 OFF', color: '#FC8019', heights: [16, 28, 42, 52] },
            { x: 122, title: 'ALERT BELL', sub: 'Community Hit', color: '#FACC15', heights: [38, 18, 46, 26] },
            { x: 220, title: 'DROP POP', sub: '20/20 Unlocked', color: '#1BA672', heights: [20, 34, 48, 34] },
          ].map((wave, idx) => (
            <g key={wave.title} transform={`translate(${wave.x}, 24)`}>
              <rect width="76" height="90" rx="12" fill="#1E212B" stroke={wave.color} strokeOpacity="0.7" />
              {wave.heights.map((h, i) => (
                <rect
                  key={i}
                  x={14 + i * 13}
                  y={64 - h}
                  width="7"
                  height={h}
                  rx="3.5"
                  fill={wave.color}
                  className="animate-wave-bar"
                  style={{ animationDelay: `${idx * 0.2 + i * 0.1}s`, transformOrigin: `${17.5 + i * 13}px 64px` }}
                />
              ))}
              <text x="38" y="80" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="800">{wave.title}</text>
              <text x="38" y="112" textAnchor="middle" fill={wave.color} fontSize="8.2" fontWeight="700">{wave.sub}</text>
            </g>
          ))}
        </svg>
      );
  }
};

interface FeatureListPanelProps {
  screen: ScreenId;
  mode: AppMode;
  onSelectFeature: (feature: IntroducedFeature) => void;
}

export const FeatureListPanel: React.FC<FeatureListPanelProps> = ({
  screen,
  mode,
  onSelectFeature,
}) => {
  const activeKey = resolveActiveFeatureKey(screen, mode);

  return (
    <aside className="w-full h-full flex flex-col">
      <div className="bg-white rounded-3xl border border-[#E2E4EA] shadow-[0_12px_36px_rgba(22,22,22,0.08)] overflow-hidden flex flex-col h-full">
        <div className="px-6 py-4 border-b border-[#e2e2e7] bg-gradient-to-r from-[#fff6ee] to-white shrink-0">
          <p className="font-display font-extrabold text-[19px] text-[#02060c] flex items-center gap-2 leading-tight tracking-tight">
            <Sparkles className="w-5 h-5 text-[#ff5200] shrink-0" />
            Features We Have Introduced
          </p>
          <p className="text-[13.5px] font-extrabold text-[#ff5200] mt-1.5">
            Click the feature to view it in the app.
          </p>
        </div>

        <div className="p-3.5 space-y-2.5 flex-1 overflow-y-auto phone-scroll">
          {INTRODUCED_FEATURES.map((feat) => {
            const Icon = feat.icon;
            const isActive = feat.key === activeKey;
            return (
              <div
                key={feat.key}
                className={`rounded-2xl border-2 transition-all ${
                  isActive
                    ? 'border-[#FC8019] bg-[#FFF8F1] shadow-[0_8px_22px_rgba(252,128,25,0.14)]'
                    : 'border-[#ECEEF2] bg-white hover:border-[#D4D7DF]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.play('tap');
                    onSelectFeature(feat);
                  }}
                  className="w-full text-left p-4 flex items-start gap-3.5"
                >
                  <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                    <span className="font-mono text-[10.5px] font-extrabold text-[#93959F]">
                      {feat.priority}
                    </span>
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: isActive ? feat.accent : '#F2F2F5',
                        color: isActive ? '#FFFFFF' : '#555866',
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-extrabold text-[15.5px] text-[#161616] leading-tight">
                        {feat.title}
                      </span>
                      <span
                        className="text-[10.5px] font-extrabold uppercase tracking-wider shrink-0"
                        style={{ color: isActive ? feat.accent : '#93959F' }}
                      >
                        {isActive ? 'Live' : feat.badge}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#282C3F] font-medium mt-1.5 leading-snug">
                      {feat.oneLiner}
                    </p>
                    <p className="text-[12px] text-[#686B78] mt-1.5 leading-snug border-l-2 border-[#FC8019]/55 pl-2.5">
                      {feat.whyEmbedded}
                    </p>
                  </div>
                </button>

                {feat.key === 'food-dna' && (
                  <div className="px-4 pb-3.5 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-[#686B78] flex items-center gap-1 mr-auto">
                      <Volume2 className="w-3.5 h-3.5 text-[#0eaf79]" /> Swipe tunes:
                    </span>
                    {DNA_SWIPE_TUNES.map((t) => (
                      <button
                        key={t.sfx}
                        type="button"
                        onClick={() => {
                          audioEngine.unlock();
                          audioEngine.play(t.sfx);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#E2E4EA] bg-white hover:bg-[#E8FAF3] text-[11px] font-bold transition-colors"
                        style={{ color: t.color }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}

                {feat.key === 'alerts' && (
                  <div className="px-4 pb-3.5 flex items-center gap-2">
                    <span className="text-[11.5px] font-bold text-[#686B78] flex items-center gap-1 mr-auto">
                      <Volume2 className="w-3.5 h-3.5 text-[#FC8019]" /> Try sounds:
                    </span>
                    {SOUND_SAMPLES.map((s) => (
                      <button
                        key={s.sfx}
                        type="button"
                        onClick={() => {
                          audioEngine.unlock();
                          audioEngine.play(s.sfx);
                        }}
                        className="px-3 py-1 rounded-lg border border-[#E2E4EA] bg-white hover:bg-[#FFF2E7] hover:border-[#FC8019] text-[11.5px] font-bold text-[#161616] transition-colors"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

interface FeatureFilmScreenProps {
  screen: ScreenId;
  mode: AppMode;
}

export const FeatureFilmScreen: React.FC<FeatureFilmScreenProps> = ({ screen, mode }) => {
  const activeKey = resolveActiveFeatureKey(screen, mode);
  const activeFeature =
    INTRODUCED_FEATURES.find((f) => f.key === activeKey) || INTRODUCED_FEATURES[0];

  return (
    <aside className="w-full h-full flex flex-col">
      <div className="rounded-3xl border-[4px] border-[#242833] bg-[#0E1015] text-white shadow-[0_24px_56px_rgba(14,16,21,0.34)] overflow-hidden flex flex-col h-full">
        {/* Top sprocket holes */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#171A22] border-b border-white/10 shrink-0">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="w-3 h-2 rounded-[2px] bg-white/15" />
          ))}
        </div>

        <div className="cinema-dot-matrix relative p-6 animate-film-flicker overflow-hidden flex-1 flex flex-col justify-between gap-4">
          <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FC8019]/10 to-transparent animate-film-bar" />

          <div className="relative z-10 flex flex-col gap-4 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11.5px] font-mono font-bold uppercase tracking-widest text-[#FC8019]">
                <Film className="w-4 h-4" />
                <span>The feature you are viewing</span>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-[#1BA672] animate-pulse" />
            </div>

            <div>
              <span className="text-[12px] font-mono font-bold text-[#FC8019]">
                PRIORITY #{activeFeature.priority} OF 08
              </span>
              <h3 className="font-display font-extrabold text-[23px] text-white leading-tight mt-1">
                {activeFeature.title}
              </h3>
              <p className="text-[12.5px] font-mono text-white/65 mt-1">
                Live Screen: {mode === 'ops' ? 'Operations Intelligence Centre' : SCREEN_LABELS[screen]}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#0B0D12]/88 px-3 py-4 flex items-center justify-center">
              <FilmAnimationScene featureKey={activeKey} />
            </div>

            <div className="space-y-3.5 text-[14px] leading-relaxed flex-1 flex flex-col justify-center">
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FDBA74] mb-1.5">
                  Why this is happening
                </p>
                <p className="text-white/92">{activeFeature.whyHappening}</p>
              </div>
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#6EE7B7] mb-1.5">
                  How this is happening
                </p>
                <p className="text-white/92">{activeFeature.howHappening}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-white/55">
              <span>DTU CAMPUS+ FILM REEL</span>
              <span>{activeFeature.priority} / 08</span>
            </div>
          </div>
        </div>

        {/* Bottom sprocket holes */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#171A22] border-t border-white/10 shrink-0">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="w-3 h-2 rounded-[2px] bg-white/15" />
          ))}
        </div>
      </div>
    </aside>
  );
};
