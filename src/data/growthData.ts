import { ScreenId } from '../types';

export interface RagItemMeta {
  itemId: string;
  confidencePct: number;
  onTimeSlotPct: number;
  prepAndEtaMin: number;
  riderStatus: string;
  hygieneRating: string;
  slotNote: string;
  isMonthEndPick?: boolean;
}

// Illustrative 30-day timing & rider availability metadata for simulated RAG answers
export const RAG_ITEM_META: Record<string, RagItemMeta> = {
  hd_chole_bhature: {
    itemId: 'hd_chole_bhature',
    confidencePct: 92,
    onTimeSlotPct: 93,
    prepAndEtaMin: 21,
    riderStatus: '4 riders within 350 m of Main Gate',
    hygieneRating: '4.6 / 5 kitchen audit',
    slotNote: 'Fast turnover between 10:30 AM – 12:30 PM',
  },
  brunch_south: {
    itemId: 'brunch_south',
    confidencePct: 94,
    onTimeSlotPct: 94,
    prepAndEtaMin: 18,
    riderStatus: '3 riders stationed near Gate 1 bay',
    hygieneRating: '4.7 / 5 kitchen audit',
    slotNote: 'On time in 94% of orders for this slot this month',
    isMonthEndPick: true,
  },
  brunch_paratha: {
    itemId: 'brunch_paratha',
    confidencePct: 91,
    onTimeSlotPct: 91,
    prepAndEtaMin: 17,
    riderStatus: '3 riders within 300 m of Bus Stop',
    hygieneRating: '4.5 / 5 kitchen audit',
    slotNote: 'Fresh batch ready every 8 minutes',
    isMonthEndPick: true,
  },
  chole_combo: {
    itemId: 'chole_combo',
    confidencePct: 90,
    onTimeSlotPct: 90,
    prepAndEtaMin: 16,
    riderStatus: '5 riders active near DTU Gate 1',
    hygieneRating: '4.4 / 5 kitchen audit',
    slotNote: 'Shortest distance (0.2 km) — high slot reliability',
    isMonthEndPick: true,
  },
  hd_rajma_chawal: {
    itemId: 'hd_rajma_chawal',
    confidencePct: 86,
    onTimeSlotPct: 87,
    prepAndEtaMin: 25,
    riderStatus: '2 riders available near Sector 15',
    hygieneRating: '4.6 / 5 kitchen audit',
    slotNote: 'Moderate queue at 1:00 PM peak',
    isMonthEndPick: true,
  },
  pa_dal_makhani: {
    itemId: 'pa_dal_makhani',
    confidencePct: 88,
    onTimeSlotPct: 88,
    prepAndEtaMin: 24,
    riderStatus: '2 riders within 600 m of kitchen',
    hygieneRating: '4.5 / 5 kitchen audit',
    slotNote: 'Slightly longer tandoor time during rush hour',
  },
  pa_paneer_lababdar: {
    itemId: 'pa_paneer_lababdar',
    confidencePct: 84,
    onTimeSlotPct: 85,
    prepAndEtaMin: 26,
    riderStatus: '2 riders queued at Rohini hub',
    hygieneRating: '4.5 / 5 kitchen audit',
    slotNote: 'Popular lunch rush item — small buffer advised',
  },
  bb_veg_biryani: {
    itemId: 'bb_veg_biryani',
    confidencePct: 81,
    onTimeSlotPct: 82,
    prepAndEtaMin: 29,
    riderStatus: '2 riders en route from Sector 18',
    hygieneRating: '4.4 / 5 kitchen audit',
    slotNote: '3.6 km distance — best for 45+ min breaks',
  },
  bb_chicken_biryani: {
    itemId: 'bb_chicken_biryani',
    confidencePct: 80,
    onTimeSlotPct: 81,
    prepAndEtaMin: 30,
    riderStatus: '2 riders en route from Sector 18',
    hygieneRating: '4.4 / 5 kitchen audit',
    slotNote: '3.6 km distance — best for 45+ min breaks',
  },
  brunch_sandwich: {
    itemId: 'brunch_sandwich',
    confidencePct: 87,
    onTimeSlotPct: 88,
    prepAndEtaMin: 22,
    riderStatus: '3 riders near Sector 16 High Street',
    hygieneRating: '4.4 / 5 kitchen audit',
    slotNote: 'Made to order — 11 min prep',
  },
  shahi_paneer_thali: {
    itemId: 'shahi_paneer_thali',
    confidencePct: 83,
    onTimeSlotPct: 84,
    prepAndEtaMin: 27,
    riderStatus: '2 riders near Shahbad lane',
    hygieneRating: '4.5 / 5 kitchen audit',
    slotNote: 'Heavy thali packing adds ~3 min',
  },
};

export function getRagMeta(itemId: string): RagItemMeta {
  return (
    RAG_ITEM_META[itemId] || {
      itemId,
      confidencePct: 82,
      onTimeSlotPct: 84,
      prepAndEtaMin: 25,
      riderStatus: '2 riders active nearby',
      hygieneRating: '4.4 / 5 kitchen audit',
      slotNote: 'Standard kitchen pacing for this window',
    }
  );
}

// Low-cost quick budget items explicitly shown for "Cheapest dinner under ₹80?"
export const BUDGET_UNDER_80_ITEMS = [
  {
    id: 'budget_poha_box',
    name: 'Kanda Poha & Chai Cup',
    restaurantName: 'Garam Paratha Junction',
    priceRupees: 65,
    prepAndEtaMin: 16,
    confidencePct: 91,
    onTimeSlotPct: 92,
    riderStatus: '4 riders near DTU Gate 1',
    hygieneRating: '4.5 / 5 kitchen audit',
    isVeg: true,
    note: 'Light dinner option under ₹80 (food price).',
  },
  {
    id: 'budget_idli_2',
    name: 'Mini Idli-Sambar (2 pcs)',
    restaurantName: 'Dakshina Tiffin Co.',
    priceRupees: 70,
    prepAndEtaMin: 17,
    confidencePct: 94,
    onTimeSlotPct: 94,
    riderStatus: '3 riders at Gate 1 bay',
    hygieneRating: '4.7 / 5 kitchen audit',
    isVeg: true,
    note: 'On time in 94% of orders for this slot this month.',
  },
  {
    id: 'budget_dal_roti',
    name: 'Dal Tadka & 2 Roti Box',
    restaurantName: 'Bawana Chole Corner',
    priceRupees: 79,
    prepAndEtaMin: 21,
    confidencePct: 85,
    onTimeSlotPct: 86,
    riderStatus: '2 riders active near Gate 1',
    hygieneRating: '4.4 / 5 kitchen audit',
    isVeg: true,
    note: 'Filling homestyle meal under ₹80.',
  },
];

export interface NudgeTrigger {
  id: string;
  label: string;
  subtitle: string;
  time: string;
  pushTitle: string;
  pushBody: string;
  appLabel: string;
  targetScreen: ScreenId;
  quietMode?: boolean;
  setsMessOff?: boolean;
  setsMonthEnd?: boolean;
  opensPromiseMissed?: boolean;
  sound: 'notify_brunch' | 'notify_alert' | 'notify_drop';
  channelCopy: string;
}

export const NUDGE_TRIGGERS: NudgeTrigger[] = [
  {
    id: 'class_gap',
    label: 'Class gap opens',
    subtitle: '30-min break detected before 11:10 AM',
    time: '10:42 AM',
    pushTitle: '30-min gap before your next class',
    pushBody: 'Break Bites is ready. 3 Promise Picks reach Hostel B before 11:05 AM.',
    appLabel: 'Swiggy Campus+ · Break',
    targetScreen: 'brunch-break',
    sound: 'notify_brunch',
    channelCopy: 'Opens Break Bites pre-filled with 30 min break filter.',
  },
  {
    id: 'lunch_gap',
    label: 'Lunch gap',
    subtitle: 'Hostel mess queue peaks at 1:05 PM',
    time: '12:48 PM',
    pushTitle: 'Lunch Drop closes in 7 minutes',
    pushBody: '17/20 joined DTU Main Gate Drop. Add your meal to split fees to ₹0.',
    appLabel: 'Swiggy Campus+ · Squad',
    targetScreen: 'campus-drops',
    sound: 'notify_drop',
    channelCopy: 'Deep-links to active lunch batch drop.',
  },
  {
    id: 'post_lab',
    label: 'Post-lab',
    subtitle: '2-hour practical ended, energy low',
    time: '3:55 PM',
    pushTitle: 'Done with lab? Grab a quick bite',
    pushBody: 'High-protein wraps & chai combos under ₹120 within 18 min.',
    appLabel: 'Swiggy Campus+ · Buddy',
    targetScreen: 'campus-ai',
    sound: 'notify_brunch',
    channelCopy: 'Opens Campus AI pre-seeded for fast post-lab recovery.',
  },
  {
    id: 'exam_night',
    label: 'Exam night (quiet mode)',
    subtitle: 'Silent notification · zero buzz',
    time: '11:30 PM',
    pushTitle: 'Quiet study drop available till 1 AM',
    pushBody: 'No sound, no rush. Warm Maggi, coffee & bowls delivered quietly to Block B gate.',
    appLabel: 'Swiggy Campus+ · Quiet',
    targetScreen: 'campus-ai',
    quietMode: true,
    sound: 'notify_alert',
    channelCopy: 'Suppresses sound during exam week to prevent fatigue.',
  },
  {
    id: 'mess_closed',
    label: 'Mess closed',
    subtitle: 'Activates Mess-Off Mode on Home',
    time: '7:40 PM',
    pushTitle: 'Aaj mess off hai — backup ready',
    pushBody: 'Campus AI picked Promise Picks under your usual mess meal budget.',
    appLabel: 'Swiggy Campus+ · Second Plan',
    targetScreen: 'campus-home',
    setsMessOff: true,
    sound: 'notify_alert',
    channelCopy: 'Toggles Mess-Off strip on Home and prioritizes budget Promise Picks.',
  },
  {
    id: 'month_end',
    label: 'Month end',
    subtitle: 'Tight wallet · enables Month-End Mode',
    time: '6:15 PM',
    pushTitle: 'Month-end mode unlocked',
    pushBody: 'Sorted meals under ₹80 + Deal Stacker saves up to ₹50 on cart.',
    appLabel: 'Swiggy Campus+ · Save',
    targetScreen: 'cart',
    setsMonthEnd: true,
    sound: 'notify_brunch',
    channelCopy: 'Routes to Cart with Deal Stacker banner active.',
  },
  {
    id: 'friend_squad',
    label: 'Friend started a squad order',
    subtitle: 'Riya · Ramanujan Block B',
    time: '8:02 PM',
    pushTitle: 'Riya is ordering — join Squad?',
    pushBody: 'Cutoff in 6 mins. Split delivery (₹120 ÷ 6 = ₹20 each) at Hostel B gate.',
    appLabel: 'Swiggy Campus+ · Squad',
    targetScreen: 'campus-drops',
    sound: 'notify_drop',
    channelCopy: 'Opens Squad sheet with live countdown cut-off.',
  },
  {
    id: 'promise_missed',
    label: 'Promise missed',
    subtitle: 'Class-Ready Promise triggered',
    time: '11:09 AM',
    pushTitle: 'We missed your 11:05 AM promise',
    pushBody: 'Sorry about the delay. Tap to pick your instant reward: 50 pts, free fee day, or streak bonus.',
    appLabel: 'Swiggy Campus+ · Promise',
    targetScreen: 'campus-ai',
    opensPromiseMissed: true,
    sound: 'notify_alert',
    channelCopy: 'Opens the reward bottom sheet directly.',
  },
  {
    id: 'last_call_drop',
    label: 'Last-Call drop',
    subtitle: 'Good food saved · post-peak surplus',
    time: '9:00 PM',
    pushTitle: '3 Last-Call Bento boxes near Hostel B from ₹59',
    pushBody: 'Cooked today, protected from waste. Reserve Udupi Corner, Punjabi Angithi & Biryani Blues before cutoff.',
    appLabel: 'Swiggy Campus+ · Last-Call',
    targetScreen: 'last-call',
    sound: 'notify_drop',
    channelCopy: 'Opens Last-Call Bento page with live box counts & Buddy spotlight.',
  },
];

export interface HostelLeaderboardEntry {
  rank: number;
  hostel: string;
  captain: string;
  ordersThisWeek: number;
  savedRupees: number;
  isUserHostel?: boolean;
}

export const HOSTEL_LEADERBOARD: HostelLeaderboardEntry[] = [
  { rank: 1, hostel: 'Ramanujan Block B', captain: 'Riya S.', ordersThisWeek: 142, savedRupees: 4260, isUserHostel: true },
  { rank: 2, hostel: 'Aryabhatta Block A', captain: 'Karan M.', ordersThisWeek: 128, savedRupees: 3840 },
  { rank: 3, hostel: 'Bhaskara Wing C', captain: 'Ananya D.', ordersThisWeek: 114, savedRupees: 3420 },
  { rank: 4, hostel: 'Type II PG Hub', captain: 'Kabir R.', ordersThisWeek: 91, savedRupees: 2730 },
];

export const GROWTH_PILLARS = [
  {
    id: 'break',
    step: '01',
    name: 'Break',
    tagline: 'Own the class gap',
    painPoint: 'Students have 25–45 minutes between lectures and miss meals worrying food will arrive late.',
    mechanic: 'Break Bites timed push opens pre-filtered for 15/30/45/60 min gaps, budget chips, and pure-veg.',
    channel: 'Timed push · Break Bites home card',
    copyExample: '“30-min gap? 3 Promise Picks reach Hostel B before 11:05 AM.”',
    targetScreen: 'brunch-break' as ScreenId,
  },
  {
    id: 'buddy',
    step: '02',
    name: 'Buddy',
    tagline: 'Assistant that keeps its promise',
    painPoint: 'ETAs feel like guesses — students distrust ordering right before a mandatory class.',
    mechanic: 'RAG-style Campus AI cites live menu, 30-day slot reliability & riders near gate. ≥90% gets a green Promise Pick.',
    channel: 'Campus AI chat · Promise missed bottom sheet',
    copyExample: '“On time in 94% of orders this month. Late hua to hum pay karenge.”',
    targetScreen: 'campus-ai' as ScreenId,
  },
  {
    id: 'squad',
    step: '03',
    name: 'Squad',
    tagline: 'Order together, split the fee',
    painPoint: 'Solo ₹25–₹40 delivery fees make everyday student meals feel overpriced.',
    mechanic: 'Hostel join prompt with countdown, instant bill split (₹120 ÷ 6 = ₹20 each), hostel leaderboard & Campus Captains.',
    channel: 'Join-squad popup · Live batch drop sheet',
    copyExample: '“Riya is ordering — join before 8:08 PM and pay ₹20 split.”',
    targetScreen: 'campus-drops' as ScreenId,
  },
  {
    id: 'save',
    step: '04',
    name: 'Save',
    tagline: 'Prove every rupee saved',
    painPoint: 'Prepaid hostellers feel guilty spending extra unless savings are clear and stackable.',
    mechanic: 'Cart Deal Stacker picks the best valid offer mix, Month-End Mode filters under ₹80, and shareable Semester Savings Card.',
    channel: 'Cart Deal Stacker · Campus+ Hub wallet',
    copyExample: '“You saved ₹1,240 this semester — share your Campus+ card.”',
    targetScreen: 'profile' as ScreenId,
  },
];

export const AARAV_TIMELINE = [
  {
    time: '10:42 AM',
    title: 'Class ends · timed push fires',
    detail: 'Notification: “30-min gap before your 11:10 AM lab. Break Bites pre-filled for 30 min.”',
    tag: 'Break',
    actionLabel: 'Open Nudge Lab',
    target: 'nudge-lab' as ScreenId,
  },
  {
    time: '10:43 AM',
    title: 'Break Bites picks fast meals',
    detail: 'Aarav taps 30 min · ₹100 budget · Pure Veg. Dakshina Tiffin Co. shows green Promise Pick (94%).',
    tag: 'Break',
    actionLabel: 'See Break Bites',
    target: 'brunch-break' as ScreenId,
  },
  {
    time: '10:44 AM',
    title: 'Buddy verifies reliability (RAG)',
    detail: '“Idli-vada, ₹90. On time in 94% of orders for this slot. Promise Pick: if late, I pay you.”',
    tag: 'Buddy',
    actionLabel: 'Ask Campus AI',
    target: 'campus-ai' as ScreenId,
  },
  {
    time: '10:45 AM',
    title: 'Squad prompt saves delivery fee',
    detail: 'Hostel B batch hits cutoff: friends split fees (₹120 ÷ 6 = ₹20 each) at the main gate.',
    tag: 'Squad',
    actionLabel: 'View Squad',
    target: 'campus-drops' as ScreenId,
  },
  {
    time: '11:08 AM',
    title: 'Delivery arrives 3 min late',
    detail: 'Unexpected rain at Gate 1 pushes ETA from 11:05 AM to 11:08 AM.',
    tag: 'Promise',
    actionLabel: 'Simulate Late',
    target: 'campus-ai' as ScreenId,
  },
  {
    time: '11:10 AM',
    title: 'Instant reward restores trust',
    detail: 'Aarav chooses 50 Campus Points (or Skip-the-Fee Day / Streak Bonus). Wallet updates immediately.',
    tag: 'Save',
    actionLabel: 'Open Wallet',
    target: 'profile' as ScreenId,
  },
];

export const PILOT_PLAN = [
  { phase: 'Weeks 1–2', focus: 'Menu & 30-day slot reliability baseline at DTU (5 km radius).' },
  { phase: 'Weeks 3–4', focus: 'Roll out Break Bites + Promise Pick to Ramanujan & Aryabhatta hostels.' },
  { phase: 'Weeks 5–6', focus: 'Enable Campus Captains, Squad bill split & Deal Stacker in cart.' },
  { phase: 'Weeks 7–8', focus: 'Audit KPIs: repeat rate, promise hit %, contingent reward cost/order.' },
];

export const PILOT_GUARDRAILS = [
  { title: 'Privacy', detail: 'Hashed student & mess verification flags only; no raw roll numbers stored.' },
  { title: 'Over-promising', detail: 'Promise Pick badge is locked unless 30-day slot confidence is ≥ 90%.' },
  { title: 'Notification fatigue', detail: 'Strict cap of max 2 pushes per day plus silent Exam Night quiet mode.' },
];
