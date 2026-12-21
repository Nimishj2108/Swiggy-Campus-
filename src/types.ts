export type AppMode = 'landing' | 'student' | 'demo' | 'ops' | 'growth';

export type ScreenId =
  | 'swiggy-home'
  | 'instamart'
  | 'scenes'
  | 'onboarding'
  | 'food-dna'
  | 'campus-home'
  | 'community'
  | 'mess-menu'
  | 'mess-escape'
  | 'brunch-break'
  | 'campus-drops'
  | 'beyond-gate'
  | 'cart'
  | 'tracking'
  | 'savings'
  | 'wrapped'
  | 'profile'
  | 'campus-ai'
  | 'nudge-lab'
  | 'growth-story'
  | 'last-call';

export type PersonaId = 'hosteller' | 'day_scholar' | 'pg_resident';

export type VoicePreference = 'voice_and_sound' | 'sound_only' | 'silent';
export type VoiceLanguage = 'en' | 'hinglish';

export type DietType = 'veg' | 'non-veg' | 'eggetarian';
export type MealSlot = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type BuddyMood =
  | 'idle'
  | 'waking'
  | 'rubbing_eyes'
  | 'checking_time'
  | 'looking_tiffin'
  | 'disappointed'
  | 'thinking'
  | 'excited'
  | 'jumping_out'
  | 'adding_ingredient'
  | 'tracking_eye'
  | 'celebrating'
  | 'riding_scooter'
  | 'eating_thali'
  | 'protecting_tickets'
  | 'waving'
  | 'counting_savings'
  | 'sleeping';

export interface FoodPreferenceItem {
  id: string;
  name: string;
  image: string;
  tags: string[];
  isVeg: boolean;
  cuisine: string;
  allergens?: string[];
  calories?: number;
}

export interface PersonaProfile {
  id: PersonaId;
  label: string;
  shortLabel: string;
  name: string;
  university: string;
  campusShort: string;
  location: string;
  hostelOrArea: string;
  residence: 'Hostel' | 'Day Scholar' | 'PG / Independent';
  studentVerified: boolean;
  messVerified: boolean;
  diet: DietType;
  allergies: string[];
  spiceLevel: 'Mild' | 'Medium' | 'Spicy';
  monthlyBudgetPaise: number;
  preferredMealMinPaise: number;
  preferredMealMaxPaise: number;
  favouriteFoods: string[];
  dislikedFoods: string[];
  typicalMealTimes: Record<MealSlot, string>;
  brunchWeeklyUsed: number;
  escapesTotal: number;
  description: string;
  defaultClockHour: number;
  defaultClockMinute: number;
}

export interface MessMealEntry {
  slot: MealSlot;
  timeRange: string;
  startHour: number;
  endHour: number;
  items: string[];
  primaryDish: string;
  image: string;
  isVeg: boolean;
  confirmedCount: number;
  reportedIssue?: string;
}

export interface WeeklyMessMenu {
  [day: string]: Record<MealSlot, MessMealEntry>;
}

export interface TimetableBlock {
  id: string;
  day: DayKey;
  title: string;
  type: 'lecture' | 'lab' | 'break' | 'free';
  startHour: number; // decimal e.g. 8.5 = 8:30 AM
  endHour: number;
  room: string;
}

export interface MatchBreakdown {
  score: number;
  preferenceScore: number;
  historyScore: number;
  timetableScore: number;
  varietyScore: number;
  hasHistory: boolean;
  label: 'Great Match' | 'Looks Good' | 'Worth Exploring Alternatives' | 'Potential Mess Escape';
  colorHex: string;
  explanations: string[];
}

export interface MenuCatalogItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  description: string;
  pricePaise: number;
  originalPricePaise?: number;
  image: string;
  isVeg: boolean;
  category: 'meal' | 'brunch' | 'escape' | 'popular';
  prepTimeMin: number;
  rating: number;
  distanceKm: number;
  proteinGrams: number;
  calories: number;
  tags: string[];
  allergens?: string[];
  isBrunchEligible?: boolean;
  isEscapeEligible?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  deliveryTimeMin: number;
  walkTimeMin: number;
  distanceKm: number;
  costForOnePaise: number;
  studentOffer?: string;
  image: string;
  isVegOnly: boolean;
  categories: string[];
  hasDineout: boolean;
  prepTimeMin: number;
  diningTimeMin: number;
  openUntil: string;
  tableAvailable: boolean;
  address: string;
}

export interface BentoIngredient {
  id: string;
  stage: 'base' | 'curry' | 'protein' | 'side' | 'treat';
  name: string;
  pricePaise: number;
  isVeg: boolean;
  isEgg?: boolean;
  calories: number;
  proteinG: number;
  color: string;
  accentColor: string;
  allergens?: string[];
}

export interface BentoSelection {
  base: string;
  curry: string;
  protein: string;
  side: string;
  treat: string;
  name?: string;
}

export interface PreconfiguredBento {
  id: string;
  name: string;
  pricePaise: number;
  image: string;
  isVeg: boolean;
  description: string;
  calories: number;
  proteinG: number;
  selection: BentoSelection;
}

export interface CampusDrop {
  id: string;
  title: string;
  windowLabel: string;
  cutoffLabel: string;
  collectionPoint: string;
  participants: number;
  targetForFree: number;
  deliveryFeePaise: number;
  riderCapacity: number;
  restaurantCluster: string;
  etaLabel: string;
  countdownSeconds: number;
  hasUserJoined: boolean;
  avatars: string[];
}

export interface EscapeTicket {
  id: string;
  ticketNumber: string;
  status: 'available' | 'active' | 'redeemed';
  redeemedDate?: string;
  redeemedMeal?: string;
  discountPaise?: number;
}

export interface CartItem {
  id: string;
  catalogId?: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  pricePaise: number;
  quantity: number;
  image: string;
  isVeg: boolean;
  customSummary?: string;
  isBrunchEligible?: boolean;
  isEscapeEligible?: boolean;
}

export interface CheckoutTotals {
  foodSubtotalPaise: number;
  restaurantDiscountPaise: number;
  messEscapeDiscountPaise: number;
  brunchDiscountPaise: number;
  deliveryChargePaise: number;
  campusDropBenefitPaise: number;
  platformFeePaise: number;
  gstPaise: number;
  finalPayablePaise: number;
  totalSavingsPaise: number;
  appliedBenefit: 'mess_escape' | 'brunch' | 'none';
  blockReason?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  restaurantName: string;
  itemsSummary: string;
  totalPaidPaise: number;
  foodSubtotalPaise: number;
  discountSavedPaise: number;
  deliverySavedPaise: number;
  escapeUsed: boolean;
  brunchUsed: boolean;
  dropJoined: boolean;
  dropId?: string;
  collectionPoint: string;
  qrCode: string;
  status: 'confirmed' | 'preparing' | 'assigned' | 'consolidated' | 'on_the_way' | 'arriving' | 'ready' | 'collected' | 'cancelled';
  stageIndex: number; // 0..7
  isIncremental: boolean;
  refundedTicketId?: string;
  userRating?: number;
  mealSlot: MealSlot;
}

export interface AudioSettings {
  preference: VoicePreference;
  language: VoiceLanguage;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  ambientEnabled: boolean;
  muted: boolean;
  volume: number; // 0..1
}

export interface SubtitleEvent {
  text: string;
  mood?: BuddyMood;
  timestamp: number;
}

export interface UnitEconomicsInputs {
  aovRupees: number;
  commissionPct: number;
  platformFeeRupees: number;
  deliveryRevenueRupees: number;
  baseDeliveryCostRupees: number;
  swiggyDiscountRupees: number;
  restaurantDiscountRupees: number;
  paymentProcessingPct: number;
  otherVariableRupees: number;
  serviceRadiusKm: number;
  dropParticipationPct: number;
  cancellationPct: number;
  incrementalOrderPct: number;
  eligibleStudents: number;
  monthlyFreq: number;
}

export interface ConsolidationInputs {
  students: number;
  restaurantConcentration: number; // 0.3..1
  collectionPoints: number;
  orderVolume: number;
  riderCapacity: number;
  avgDistanceKm: number;
  prepTimeMin: number;
  deliveryWindowMin: number;
}

export interface AppState {
  personaId: PersonaId;
  onboardingComplete: boolean;
  hasSeenLaukiMoment: boolean;
  voiceSettings: AudioSettings;
  demoDay: DayKey;
  demoHour: number; // 0..23
  demoMinute: number; // 0..59
  likedFoods: string[];
  skippedFoods: string[];
  occasionalFoods: string[];
  diet: DietType;
  allergies: string[];
  spiceLevel: 'Mild' | 'Medium' | 'Spicy';
  monthlyBudgetPaise: number;
  mealMinPaise: number;
  mealMaxPaise: number;
  weeklyMenu: WeeklyMessMenu;
  timetable: TimetableBlock[];
  messFeedback: Record<string, 'like' | 'dislike' | 'ate'>;
  escapeTickets: EscapeTicket[];
  activeTicketId: string | null;
  brunchWeeklyUsed: number;
  brunchCouponActive: boolean;
  cart: CartItem[];
  selectedDropId: string | null;
  campusDrops: CampusDrop[];
  deliveryAddress: string;
  orders: OrderRecord[];
  activeOrderId: string | null;
  savedBentos: PreconfiguredBento[];
  bookedTables: Array<{ restaurantId: string; restaurantName: string; guests: number; slot: string; confirmedAt: string }>;
  escapeRecommendationsShown: number;
  messMatchSwappedToPaneer: boolean;
  foodDnaLabels: string[];
  notifications: Array<{ id: string; title: string; body: string; time: string; read: boolean; sound?: 'notify_brunch' | 'notify_alert' | 'notify_drop' }>;
  unitEconomics: UnitEconomicsInputs;
  consolidation: ConsolidationInputs;
  // Campus+ Growth Engine shared state
  campusPoints: number;
  freeDeliveryUntil: string | null;
  streakDays: number;
  dailyPushCount: number;
  pushMuted: boolean;
  messOff: boolean;
  monthEndMode: boolean;
  selectedBreakMin: 15 | 30 | 45 | 60;
  // Last-Call Bento shared state
  lastCallBoxes: LastCallBox[];
  mealsSavedCount: number;
  lastCallReservations: LastCallReservation[];
  hasFirstLastCallBonus: boolean;
}

export interface LastCallBox {
  id: string;
  restaurantName: string;
  itemName: string;
  description: string;
  regularPriceRupees: number;
  lastCallPriceRupees: number;
  boxesLeft: number;
  pickupWindow: string;
  eatBy: string;
  isVeg: boolean;
  hygieneRating: string;
  distanceKm: number;
  image: string;
}

export interface LastCallReservation {
  id: string;
  boxId: string;
  restaurantName: string;
  itemName: string;
  paidRupees: number;
  savedRupees: number;
  mode: 'pickup' | 'squad_delivery';
  pickupCode: string;
  eatBy: string;
  status: 'confirmed' | 'refunded';
  createdAt: string;
}
