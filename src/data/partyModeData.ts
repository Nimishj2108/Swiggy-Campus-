import { FOOD_IMAGES } from './campusData';

export type PartyOccasion = 'Birthday' | 'Exams Over' | 'Freshers' | 'Farewell' | 'Club Night';

export interface PartyPackage {
  id: 'chill' | 'birthday' | 'farewell';
  name: string;
  minGuests: number;
  maxGuests: number;
  pricePerHead: number;
  tagline: string;
  inclusions: string[];
  accent: string;
}

export interface PartyVenue {
  id: string;
  name: string;
  cuisine: string;
  area: string;
  distanceKm: number;
  rating: number;
  minGuests: number;
  maxGuests: number;
  basePricePerHead: number;
  isVegOnly: boolean;
  quietHourPerk: string;
  image: string;
  recommendedPackageId: PartyPackage['id'];
}

export interface PartyGuest {
  id: string;
  name: string;
  initials: string;
  role: 'host' | 'guest';
  rsvp: 'going' | 'maybe' | 'pending';
  depositPaid: boolean;
  hadExtraDrink: boolean;
  ownItemPrice: number;
  splitPaid: boolean;
}

export const PARTY_OCCASIONS: PartyOccasion[] = [
  'Birthday',
  'Exams Over',
  'Freshers',
  'Farewell',
  'Club Night',
];

export const PARTY_PACKAGES: PartyPackage[] = [
  {
    id: 'chill',
    name: 'Chill',
    minGuests: 4,
    maxGuests: 6,
    pricePerHead: 249,
    tagline: 'Cozy booth · Quick snacks & shakes',
    inclusions: [
      '2 shareable starters platter',
      '1 main dish / pasta per head',
      'Cold coffee or mocktail (no alcohol)',
      'Reserved window booth (90 mins)',
    ],
    accent: '#1BA672',
  },
  {
    id: 'birthday',
    name: 'Birthday',
    minGuests: 7,
    maxGuests: 15,
    pricePerHead: 349,
    tagline: 'Decorated table · Cake-cutting slot',
    inclusions: [
      '3 starters + dip platter',
      'Main course combo per head',
      'Welcome mocktail (no alcohol)',
      'Complimentary dessert platter & table banner',
    ],
    accent: '#FC8019',
  },
  {
    id: 'farewell',
    name: 'Farewell / Fest',
    minGuests: 16,
    maxGuests: 40,
    pricePerHead: 449,
    tagline: 'Private zone · Group buffet setup',
    inclusions: [
      'Private long-table zone (2.5 hrs)',
      'Unlimited starter rotation (45 mins)',
      'Choice of 2 mains + bread + rice',
      'Dessert counter + photo corner (no alcohol)',
    ],
    accent: '#3868D9',
  },
];

export const PARTY_VENUES: PartyVenue[] = [
  {
    id: 'venue_engineers_cafe',
    name: 'The Engineers Café',
    cuisine: 'Café · Wood-fired Pizza · Mocktails',
    area: 'Rohini Sector 16 High Street',
    distanceKm: 1.4,
    rating: 4.5,
    minGuests: 4,
    maxGuests: 22,
    basePricePerHead: 249,
    isVegOnly: true,
    quietHourPerk: 'Free dessert platter on 4–7 PM group bookings',
    image: FOOD_IMAGES.alooParatha,
    recommendedPackageId: 'birthday',
  },
  {
    id: 'venue_punjabi_angithi',
    name: 'Punjabi Angithi Lounge',
    cuisine: 'North Indian · Tandoor · Thalis',
    area: 'Sector 16, Rohini',
    distanceKm: 2.4,
    rating: 4.6,
    minGuests: 4,
    maxGuests: 40,
    basePricePerHead: 349,
    isVegOnly: false,
    quietHourPerk: 'Private upper-deck zone for 15+ students',
    image: FOOD_IMAGES.punjabiAngithi,
    recommendedPackageId: 'farewell',
  },
  {
    id: 'venue_haldirams_party',
    name: "Haldiram's Courtyard",
    cuisine: 'Pure Veg · Chaat · North & South Indian',
    area: 'Sector 15 Market, Rohini',
    distanceKm: 3.1,
    rating: 4.6,
    minGuests: 4,
    maxGuests: 30,
    basePricePerHead: 249,
    isVegOnly: true,
    quietHourPerk: 'Zero booking fee during weekday afternoons',
    image: FOOD_IMAGES.choleBhature,
    recommendedPackageId: 'chill',
  },
];

export const DEPOSIT_PER_HEAD = 50;
export const EXTRA_DRINK_PER_PERSON = 60; // ₹240 split across 4 friends in Riya's story

export const PARTY_RULES: string[] = [
  'Full ₹50/head deposit refund up to 24 hours before the booking time.',
  'Taxes (5% GST) and any platform fees are shown upfront — zero surprise charges.',
  'The host is charged for a friend’s unpaid share only if the host explicitly agrees.',
  'No alcohol is included in any student package (100% campus-friendly menus).',
];

const FRIEND_ROSTER = [
  { name: 'Riya (Host)', initials: 'RY', role: 'host' as const },
  { name: 'Kabir', initials: 'KB', role: 'guest' as const },
  { name: 'Aarav', initials: 'AR', role: 'guest' as const },
  { name: 'Meera', initials: 'MR', role: 'guest' as const },
  { name: 'Dev', initials: 'DV', role: 'guest' as const },
  { name: 'Ananya', initials: 'AN', role: 'guest' as const },
  { name: 'Rohan', initials: 'RH', role: 'guest' as const },
  { name: 'Sana', initials: 'SN', role: 'guest' as const },
  { name: 'Vikram', initials: 'VK', role: 'guest' as const },
  { name: 'Ishita', initials: 'IS', role: 'guest' as const },
  { name: 'Tanmay', initials: 'TM', role: 'guest' as const },
  { name: 'Neha', initials: 'NH', role: 'guest' as const },
];

export function buildDemoGuests(groupSize: number, basePrice: number): PartyGuest[] {
  const count = Math.max(4, Math.min(40, groupSize));
  const list: PartyGuest[] = [];
  for (let i = 0; i < count; i++) {
    const preset = FRIEND_ROSTER[i];
    const name = preset ? preset.name : `Guest ${i + 1}`;
    const initials = preset ? preset.initials : `G${i + 1}`;
    // Default lock state: 6 of 8 paid for groupSize === 8 (or ~75% paid)
    const targetPaid = count === 8 ? 6 : Math.max(1, Math.floor(count * 0.75));
    list.push({
      id: `pg_${i}`,
      name,
      initials,
      role: i === 0 ? 'host' : 'guest',
      rsvp: i < count - 1 ? 'going' : 'maybe',
      depositPaid: i < targetPaid,
      hadExtraDrink: i >= 4 && i < Math.min(8, count),
      ownItemPrice: i % 3 === 0 ? basePrice + 40 : i % 3 === 1 ? basePrice - 30 : basePrice,
      splitPaid: i < 2,
    });
  }
  return list;
}

export const PARTY_GROWTH_KPIS = [
  { label: 'Bookings', detail: 'Monthly Party Mode tables confirmed' },
  { label: 'Group Size', detail: 'Average headcount per party booking' },
  { label: 'Show-Up Rate', detail: 'Checked-in QR parties vs booked' },
  { label: 'In-App Splits', detail: '% of bills settled via Party Split' },
  { label: 'Repeat Hosts', detail: 'Guests who later host their own party' },
];
