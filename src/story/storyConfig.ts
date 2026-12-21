import { SoundEffect } from '../lib/audio';

export type StoryChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export type StorySceneKind =
  | 'setting'
  | 'problem'
  | 'discovery'
  | 'product-brunch'
  | 'product-community'
  | 'product-verify'
  | 'product-drops'
  | 'product-checkout'
  | 'transformation'
  | 'impact';

export interface StoryChapterMeta {
  id: StoryChapterId;
  label: string;
  shortLabel: string;
  chordHz: number[];
}

export interface StoryScene {
  id: string;
  index: number;
  chapter: StoryChapterId;
  kind: StorySceneKind;
  timeStamp: string;
  location: string;
  title: string;
  hook: string;
  caption: string;
  narration: string;
  /** Optional path to a pre-recorded studio voiceover MP3/WAV (falls back to browser SpeechSynthesis). */
  audioUrl?: string;
  dialogue?: { speaker: string; role: string; line: string };
  durationMs: number;
  backdropImage?: string;
  kenBurns?: { fromScale: number; toScale: number; fromX: number; toX: number; fromY: number; toY: number };
  sfxOnEnter?: SoundEffect;
  interactivePrompt: string;
  accentHex: string;
}

export const STORY_IMAGES = {
  hostelMorning: '/src/assets/images/story_hostel_morning_1797885875830.jpg',
  messQueue: '/src/assets/images/story_mess_queue_1797885873537.jpg',
  friendsLunch: '/src/assets/images/story_friends_lunch_1797885876525.jpg',
  campusGateDusk: '/src/assets/images/story_campus_gate_dusk_1797885876435.jpg',
} as const;

export const STORY_CHAPTERS: StoryChapterMeta[] = [
  { id: 1, label: 'Chapter 1 · Setting the Scene', shortLabel: 'The Morning', chordHz: [174.61, 220.0, 261.63, 329.63] },
  { id: 2, label: 'Chapter 2 · Experiencing the Problem', shortLabel: 'The Friction', chordHz: [146.83, 174.61, 220.0, 261.63] },
  { id: 3, label: 'Chapter 3 · Discovering Our Solution', shortLabel: 'The Shift', chordHz: [196.0, 246.94, 293.66, 392.0] },
  { id: 4, label: 'Chapter 4 · Interactive Product Experience', shortLabel: 'Inside Campus+', chordHz: [220.0, 261.63, 329.63, 392.0] },
  { id: 5, label: 'Chapter 5 · Transformation', shortLabel: 'Before & After', chordHz: [174.61, 220.0, 261.63, 349.23] },
  { id: 6, label: 'Chapter 6 · Strategic & Business Impact', shortLabel: 'Business Impact', chordHz: [130.81, 196.0, 246.94, 329.63] },
];

export const STORY_SCENES: StoryScene[] = [
  {
    id: 'scene-morning',
    index: 0,
    chapter: 1,
    kind: 'setting',
    timeStamp: '09:42 AM · Tuesday',
    location: 'Ramanujan Hostel, DTU Rohini',
    title: 'Breakfast ended forty-two minutes ago.',
    hook: 'Meet Nimish — final-year Computer Science, prepaid hostel mess, late-night submission.',
    caption: 'Between 8 AM labs and late coding nights, hostel breakfast closes before half the floor wakes up.',
    narration:
      'It is nine forty-two on a Tuesday morning at Delhi Technological University. Meet Nimish, a hosteller who already paid for his mess plan this semester. After an early deadline, hostel breakfast ended forty-two minutes ago — and his next lecture starts soon.',
    dialogue: {
      speaker: 'Nimish',
      role: 'B.Tech CS · Block B',
      line: '“Mess closed at nine again. Only twenty-five minutes free before OS lab.”',
    },
    durationMs: 10500,
    backdropImage: STORY_IMAGES.hostelMorning,
    kenBurns: { fromScale: 1.02, toScale: 1.1, fromX: -12, toX: 12, fromY: 0, toY: -8 },
    sfxOnEnter: 'calendar',
    interactivePrompt: 'Press Next when you are ready to walk down to the hostel mess.',
    accentHex: '#FC8019',
  },
  {
    id: 'scene-problem',
    index: 1,
    chapter: 2,
    kind: 'problem',
    timeStamp: '12:55 PM · Tuesday',
    location: 'Block B Hostel Mess Hall',
    title: 'Paid once for the mess. Paying twice to eat well.',
    hook: 'Low breakfast attendance is only half the story. Lunch brings boiled lauki, watery dal, and ₹25 solo fees.',
    caption: 'When today’s meal misses, students hesitate: waste prepaid mess money, or pay full retail plus delivery alone.',
    narration:
      'By lunchtime, the real friction hits. Nimish walks into the mess to find lauki and watery dal — a twenty-four percent match with his tastes. Ordering outside alone means paying twice: full meal price plus single-order delivery charges during a rushed twenty-five minute gap.',
    dialogue: {
      speaker: 'Corridor Group Chat',
      role: 'Block B · 18 unread',
      line: '“Skip mess today — watery dal again. Anyone pooling outside?”',
    },
    durationMs: 12000,
    backdropImage: STORY_IMAGES.messQueue,
    kenBurns: { fromScale: 1.08, toScale: 1.02, fromX: 14, toX: -10, fromY: -6, toY: 6 },
    sfxOnEnter: 'notify_alert',
    interactivePrompt: 'Notice the three friction points students hit daily before clicking Next.',
    accentHex: '#E11D48',
  },
  {
    id: 'scene-discovery',
    index: 2,
    chapter: 3,
    kind: 'discovery',
    timeStamp: '10:00 AM – 1:15 PM',
    location: 'Inside the Swiggy App',
    title: 'When the mess doesn’t work, Campus+ does.',
    hook: 'Not a replacement for hostel food. A second meal plan woven directly into the Swiggy app students already open.',
    caption: 'Five coordinated features turn missed breakfasts, bad mess days, and solo delivery fees into one campus habit.',
    narration:
      'That is why we built Swiggy Campus Plus. Rather than trying to replace the hostel mess, Campus Plus acts as the student’s second meal plan inside Swiggy — pairing smart brunch offers, live hostel alerts, capped Mess Escape passes, and consolidated campus gate drops.',
    durationMs: 9500,
    backdropImage: STORY_IMAGES.campusGateDusk,
    kenBurns: { fromScale: 1.04, toScale: 1.09, fromX: 0, toX: -12, fromY: 4, toY: -6 },
    sfxOnEnter: 'sonic_logo',
    interactivePrompt: 'Step inside the live prototype to experience every feature hands-on.',
    accentHex: '#FC8019',
  },
  {
    id: 'scene-brunch',
    index: 3,
    chapter: 4,
    kind: 'product-brunch',
    timeStamp: '10:30 AM · Brunch Window',
    location: '≤ 5 km of DTU Campus',
    title: 'Missed breakfast? Make it brunch.',
    hook: 'Flat ₹75 off (min ₹149) between 10 AM and 12 PM — locked within 5 km to keep delivery fees low and fast.',
    caption: 'Opens idle morning kitchens for college students and nearby brunch audiences using code BRUNCH75.',
    narration:
      'First, Brunch Break solves low breakfast attendance. Between ten and twelve, code BRUNCH75 unlocks flat seventy-five rupees off orders above one hundred forty-nine — strictly within five kilometres of campus, so nearby kitchens stay busy and delivery stays affordable.',
    durationMs: 12000,
    sfxOnEnter: 'notify_brunch',
    interactivePrompt: 'Try the Demo Clock inside the phone to test Before, Live, Closed, and 2/2 Exhausted states.',
    accentHex: '#FC8019',
  },
  {
    id: 'scene-community',
    index: 4,
    chapter: 4,
    kind: 'product-community',
    timeStamp: '12:18 PM · Live Buzz',
    location: 'Campus Community Feed',
    title: 'Know before you even walk down the stairs.',
    hook: 'Students already warn each other on hostel chats. Community brings that live signal straight into Campus+.',
    caption: 'Pick your trigger dishes once. When peers flag them, a dedicated Menu Alert Bell wakes your Escape pass.',
    narration:
      'Next comes Campus Community. Students already warn friends about bad mess days in chat groups. By bringing that buzz inside Campus Plus, picking your trigger dishes turns a crowd alert into a one-tap Mess Escape activation before you even wait in line.',
    durationMs: 12000,
    sfxOnEnter: 'notify_alert',
    interactivePrompt: 'Tap Notify Me, toggle trigger dishes, or submit a meal report inside the phone.',
    accentHex: '#E11D48',
  },
  {
    id: 'scene-verify',
    index: 5,
    chapter: 4,
    kind: 'product-verify',
    timeStamp: 'Instant Verification',
    location: 'Hostel Mess Card & Escape Wallet',
    title: 'Claim once. Escape guilt-free five times a month.',
    hook: 'Pre-loaded demo mess cards verify in one tap with zero document uploads — unlocking 5 monthly Escape passes.',
    caption: 'Each pass gives 30% off (up to ₹50, min ₹129). Capped at 5/month so hostellers stop feeling guilty while margins stay protected.',
    narration:
      'To protect subsidies, Mess Escape passes require hostel verification. In our prototype, students claim one of three demo mess cards with zero file upload — unlocking five monthly passes worth thirty percent off up to fifty rupees, removing double-pay guilt while capping exposure.',
    durationMs: 11500,
    sfxOnEnter: 'ticket_tear',
    interactivePrompt: 'Switch between claiming a demo mess card and inspecting the 5 Escape passes inside the phone.',
    accentHex: '#3868D9',
  },
  {
    id: 'scene-drops',
    index: 6,
    chapter: 4,
    kind: 'product-drops',
    timeStamp: '12:55 PM · Cutoff Approaching',
    location: 'DTU Main Gate · Bay A',
    title: 'Twenty students. One gate. Free delivery.',
    hook: 'Individual riders waste fuel carrying single bowls to the exact same gate. Campus Drops pool 20 orders into one batch.',
    caption: 'Tiered benefits reward momentum: 5+ unlocks ₹10 off, 10+ unlocks ₹20 off, and 20+ unlocks ₹0 eligible delivery.',
    narration:
      'Now watch the unit economics engine. DTU Main Gate Drop is at seventeen out of twenty students. As peers join the same lunch window, delivery drops from twenty-five rupees to zero — because batching orders turns costly solo rides into consolidated campus trips.',
    durationMs: 13000,
    sfxOnEnter: 'notify_drop',
    interactivePrompt: 'Tap Join Drop or + Sim student joins inside the phone to trigger the 20/20 free delivery unlock.',
    accentHex: '#1BA672',
  },
  {
    id: 'scene-checkout',
    index: 7,
    chapter: 4,
    kind: 'product-checkout',
    timeStamp: '01:02 PM → 01:14 PM',
    location: 'Checkout & Gate Pickup',
    title: 'Transparent math. One QR pickup.',
    hook: 'Punjabi Angithi Dal Makhani ₹149 — minus Mess Escape and free Campus Drop delivery — calculated in exact integer paise.',
    caption: 'Mess Escape and BRUNCH75 never stack with each other, yet either stacks cleanly with Campus Drop delivery savings.',
    narration:
      'At checkout, there are no hidden surprises. Every rupee is computed in exact integer paise. One Mess Escape stacks cleanly with free Campus Drop delivery — then shifts to eight-stage live tracking with a simple QR code waiting at DTU Main Gate.',
    durationMs: 12500,
    sfxOnEnter: 'coupon',
    interactivePrompt: 'Toggle between the live Cart bill breakdown and 8-stage QR Order Tracking inside the phone.',
    accentHex: '#FC8019',
  },
  {
    id: 'scene-transformation',
    index: 8,
    chapter: 5,
    kind: 'transformation',
    timeStamp: 'A Better Campus Week',
    location: 'Academic Block 3 Steps, DTU',
    title: 'From skipped meals to a predictable second meal plan.',
    hook: 'Every improvement below comes straight from our working Campus+ checkout, drop, and break-fit rules.',
    caption: 'Better timing, lower delivery friction, and zero guilt on the five days hostel food genuinely misses.',
    narration:
      'The transformation is immediate. Missed mornings become affordable ten-to-twelve brunch within five kilometres. Solo twenty-five rupee delivery turns into zero-rupee pooled gate drops. And five bad mess days a month stop costing students twice.',
    durationMs: 10500,
    backdropImage: STORY_IMAGES.friendsLunch,
    kenBurns: { fromScale: 1.03, toScale: 1.08, fromX: -8, toX: 8, fromY: 0, toY: -6 },
    sfxOnEnter: 'celebrate',
    interactivePrompt: 'Switch between Before and After views to inspect the exact student experience shift.',
    accentHex: '#1BA672',
  },
  {
    id: 'scene-impact',
    index: 9,
    chapter: 6,
    kind: 'impact',
    timeStamp: 'Scalable Beyond DTU',
    location: 'DTU Pilot Model (Illustrative)',
    title: 'Student delight engineered into unit economics.',
    hook: 'Illustrative DTU pilot simulation powered live by our app’s consolidation and per-order ledger formulas.',
    caption: 'All figures on screen are transparent pilot assumptions — not verified Swiggy financial actuals.',
    narration:
      'Finally, why should Swiggy build this? Because consolidating campus drops compresses fulfilment cost per order, while capped Escape passes and geo-fenced brunch turn idle windows into repeat habits. Adjust the drop participation slider to see the exact break-even point. Campus Plus doesn’t compete with the hostel mess — it becomes the student’s second meal plan.',
    durationMs: 14000,
    backdropImage: STORY_IMAGES.campusGateDusk,
    kenBurns: { fromScale: 1.05, toScale: 1.0, fromX: 8, toX: -8, fromY: -4, toY: 4 },
    sfxOnEnter: 'sonic_logo',
    interactivePrompt: 'Drag the Campus Drop participation slider to inspect live contribution & break-even economics.',
    accentHex: '#FC8019',
  },
];

export const TOTAL_STORY_DURATION_MS = STORY_SCENES.reduce((acc, s) => acc + s.durationMs, 0);
