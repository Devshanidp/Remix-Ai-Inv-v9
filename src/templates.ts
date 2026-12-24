import type { CSSProperties } from 'react';
import { ART_TEMPLATES, type Frame, type Motif, type Palette } from './art/artTemplates';
import { CURTAINS } from './curtains/curtains';

export type Tier = 'luxury' | 'premium' | 'standard' | 'basic';

export interface InviteTemplate {
  id: string;
  name: string;
  tier: Tier;
  tagline: string;
  image: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  // Heading font for the invitation (any font loaded in index.html).
  font: string;
  // 'dark' = full photo cover with light text; 'light' = soft faded cover;
  // 'card' = pastel invitation card inside a floral arch.
  // 'art' = illustrated cover drawn from `art` (see src/art).
  // 'palace' = gold-framed card behind palace doors (see src/palace).
  // 'velvet' and 'silk' = invitation card behind cloth curtains (see src/curtains).
  hero: 'light' | 'dark' | 'card' | 'art' | 'palace' | 'velvet' | 'silk';
  art?: { frame: Frame; motif: Motif; colors: Palette };
  // 'curtain' = the design's own fabric curtain opens when its seal is tapped (see src/curtains/curtains.ts).
  // 'palace' = carved palace doors swing open when the gold medallion is tapped.
  // 'velvet' = burgundy curtains part when the wax seal is tapped. 'silk' = a sheer veil blows open by itself.
  entrance?: 'curtain' | 'palace' | 'velvet' | 'silk';
  // Colours for card / curtain designs.
  scene?: { from: string; to: string; petal: string; rose: string };
  // A design with its own full page component instead of the shared layout.
  layout?: 'cloud-nikah' | 'emerald-munnar' | 'silk-bow';
  // Moving wedding cover: the name of a film in public/films (see FilmLoop).
  film?: string;
  // Gallery filter chip and "Top pick" badge.
  style?: DesignStyle;
  topPick?: boolean;
}

export type DesignStyle = 'nikah' | 'hindu' | 'christian' | 'classic' | 'haldi' | 'birthday' | 'baby' | 'home';
export const DESIGN_STYLES: { id: DesignStyle; label: string }[] = [
  { id: 'nikah', label: 'Nikah' },
  { id: 'hindu', label: 'Hindu' },
  { id: 'christian', label: 'Christian' },
  { id: 'classic', label: 'Classic' },
  { id: 'haldi', label: 'Haldi' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'baby', label: 'Baby shower' },
  { id: 'home', label: 'Housewarming' },
];

// Sample names that suit a design's style, for wedding covers and demos. Other styles use people.ts.
export const SAMPLE_COUPLE: Partial<Record<DesignStyle, { p1: string; p2: string; data: Record<string, string> }>> = {
  nikah: { p1: 'Kabeer', p2: 'Fidha', data: { groomParents: 'Mr. & Mrs. Siddic', brideParents: 'Mr. & Mrs. Salim', schedule: '11:30 AM - Nikah, 1:00 PM - Lunch', menu: 'Malabar Biryani, Pathiri, Payasam' } },
  christian: { p1: 'Daniel', p2: 'Maria', data: { groomParents: 'Mr. & Mrs. Thomas', brideParents: 'Mr. & Mrs. Joseph', schedule: '10:30 AM - Holy Matrimony, 12:30 PM - Lunch, 6:00 PM - Reception', menu: 'Appam & Stew, Fish Moilee, Wedding Cake' } },
};

// Which design styles suit each occasion; an occasion's own style comes first.
const EVENT_STYLES: Record<string, DesignStyle[]> = {
  haldi: ['haldi', 'hindu', 'classic'],
  birthday: ['birthday', 'classic'],
  babyshower: ['baby', 'classic'],
  housewarming: ['home', 'classic'],
  other: ['classic', 'birthday', 'home', 'nikah', 'hindu', 'christian'],
};
export const stylesFor = (eventType?: string): DesignStyle[] =>
  EVENT_STYLES[eventType || ''] || ['nikah', 'hindu', 'christian', 'classic'];

export interface EventType {
  id: string;
  label: string;
  tagline: string;
  image: string;
  color: string;
  icon: string;
  comingSoon?: boolean;
}

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const EVENT_TYPES: EventType[] = [
  { id: 'wedding', label: 'Wedding', tagline: 'Two hearts, one journey', image: img('1511285560929-80b456fea0bc', 600), color: '#b83a5a', icon: '💍' },
  { id: 'betrothal', label: 'Betrothal', tagline: 'The promise of forever', image: img('1465495976277-4387d4b0b4c6', 600), color: '#9b59b6', icon: '💞' },
  { id: 'haldi', label: 'Haldi', tagline: 'Colours of joy', image: img('1457089328109-e5d9bd499191', 600), color: '#d4a017', icon: '🌼' },
  { id: 'reception', label: 'Reception', tagline: 'Dinner, music and dancing', image: img('1519225421980-715cb0215aed', 600), color: '#4a8fd4', icon: '🥂' },
  { id: 'birthday', label: 'Birthday', tagline: 'Another year of happy memories', image: img('1530103862676-de8c9debad1d', 600), color: '#a24fc4', icon: '🎂' },
  { id: 'babyshower', label: 'Baby Shower', tagline: 'Awaiting a little miracle', image: img('1555252333-9f8e92e65df9', 600), color: '#e0718f', icon: '🍼' },
  { id: 'housewarming', label: 'Housewarming', tagline: 'Beginning life in a new home', image: img('1560448204-e02f11c3d0e2', 600), color: '#5f8b62', icon: '🏡' },
  { id: 'other', label: 'Other Events', tagline: 'Moments worth sharing', image: img('1464366400600-7168b8af9bc3', 600), color: '#16917f', icon: '📅' },
];

export const TIERS: { id: Tier; label: string; price: number }[] = [
  {
    id: 'luxury',
    price: 1499,
    label: 'Luxury',
  },
  {
    id: 'premium',
    price: 699,
    label: 'Premium',
  },
  {
    id: 'standard',
    price: 399,
    label: 'Standard',
  },
  {
    id: 'basic',
    price: 199,
    label: 'Basic',
  },
];

const FONTS = {
  playfair: '"Playfair Display", ui-serif, Georgia, serif',
  cormorant: '"Cormorant Garamond", ui-serif, Georgia, serif',
  cinzel: '"Cinzel", ui-serif, Georgia, serif',
  vibes: '"Great Vibes", "Playfair Display", cursive',
  lora: '"Lora", ui-serif, Georgia, serif',
  system: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
};

const ALL: InviteTemplate[] = [
  // Luxury
  { id: 'cloud-nikah', name: 'Cloud Nikah', tier: 'luxury', tagline: 'Heaven in the clouds · Nikah', image: img('1499346030926-9a72daac6c63', 1200), accent: '#1f3358', accentDark: '#16254a', accentSoft: '#eef3fa', font: FONTS.cormorant, hero: 'light', layout: 'cloud-nikah', film: 'cloud-nikah', style: 'nikah', topPick: true },
  { id: 'white-rose-nikah', name: 'White Rose Nikah', tier: 'luxury', tagline: 'White roses and a castle in the mist', image: img('1499346030926-9a72daac6c63', 1200), accent: '#1f3358', accentDark: '#16254a', accentSoft: '#eef3fa', font: FONTS.cormorant, hero: 'light', layout: 'cloud-nikah', film: 'white-rose', style: 'nikah', topPick: true },
  // Silk Bow (see src/silkbow): untie the bow, the silk falls away; booklet, calendar heart, hand-fans.
  { id: 'silk-bow-hindu', name: 'Silk Bow', tier: 'luxury', tagline: 'Untie the satin bow · lilac silk', image: '/silkbow/hero-hindu.webp', accent: '#8E2A6E', accentDark: '#5A1A48', accentSoft: '#F4ECF7', font: FONTS.cormorant, hero: 'light', layout: 'silk-bow', style: 'hindu', topPick: true },
  { id: 'silk-bow-nikah', name: 'Silk Bow Nikah', tier: 'luxury', tagline: 'Untie the satin bow · lilac silk', image: '/silkbow/hero-nikah.webp', accent: '#8E2A6E', accentDark: '#5A1A48', accentSoft: '#F4ECF7', font: FONTS.cormorant, hero: 'light', layout: 'silk-bow', style: 'nikah' },
  { id: 'silk-bow-christian', name: 'Silk Bow Christian', tier: 'luxury', tagline: 'Untie the satin bow · lilac silk', image: '/silkbow/hero-christian.webp', accent: '#8E2A6E', accentDark: '#5A1A48', accentSoft: '#F4ECF7', font: FONTS.cormorant, hero: 'light', layout: 'silk-bow', style: 'christian' },
  { id: 'emerald-munnar', name: 'Emerald Munnar', tier: 'luxury', tagline: 'Sunrise over misty tea hills', image: '/munnar/cover.jpg', accent: '#8A6A12', accentDark: '#0B2E26', accentSoft: '#FAF8F3', font: FONTS.cormorant, hero: 'light', layout: 'emerald-munnar', style: 'nikah', topPick: true },
  { id: 'royal-palace', name: 'Royal Palace', tier: 'luxury', tagline: 'Golden palace doors swing open', image: '/palace/cover.jpg', accent: '#8F6319', accentDark: '#4A2E04', accentSoft: '#F7EAD2', font: FONTS.cormorant, hero: 'palace', entrance: 'palace', style: 'hindu', topPick: true },
  { id: 'royal-velvet', name: 'Royal Velvet', tier: 'luxury', tagline: 'Velvet curtains and a gold wax seal', image: '/velvet/cover.jpg', accent: '#7A1530', accentDark: '#3B0714', accentSoft: '#F7EDE6', font: FONTS.cormorant, hero: 'velvet', entrance: 'velvet', style: 'classic', topPick: true },
  { id: 'silk-organza', name: 'Silk Organza', tier: 'luxury', tagline: 'A sheer silk veil drifts open', image: '/silk/cover.jpg', accent: '#8A6530', accentDark: '#5E4518', accentSoft: '#F8F0E1', font: FONTS.cormorant, hero: 'silk', entrance: 'silk', style: 'christian', topPick: true },
  { id: 'floral-curtain', name: 'Floral Curtain', tier: 'luxury', tagline: 'Watercolour peonies on pink satin', image: img('1469371670807-013ccf25f16a', 1200), accent: '#a5728a', accentDark: '#6b4458', accentSoft: '#f7ebf0', font: FONTS.cormorant, hero: 'card', scene: { from: '#f8ecf1', to: '#ecdae6', petal: '#f4d3de', rose: '#e6a5b9' }, style: 'hindu', topPick: true },
  { id: 'lavender-curtain', name: 'Lavender Curtain', tier: 'luxury', tagline: 'Soft lilac curtain reveal', image: img('1513278974582-3e1b4a4fa21e', 1200), accent: '#8a72b0', accentDark: '#55457a', accentSoft: '#f1ebf8', font: FONTS.cormorant, hero: 'card', scene: { from: '#f3edf9', to: '#e3d8f0', petal: '#e2d5f2', rose: '#bfa8de' }, style: 'christian' },
  { id: 'royal-noir', name: 'Royal Noir', tier: 'luxury', tagline: 'Black-tie elegance', image: img('1606216794074-735e91aa2c92', 1200), accent: '#b8913a', accentDark: '#94722a', accentSoft: '#f6efdf', font: FONTS.cinzel, hero: 'dark', film: 'royal-noir', style: 'nikah' },
  { id: 'maharaja-gold', name: 'Maharaja Gold', tier: 'luxury', tagline: 'A palace celebration', image: img('1595407753234-0882f1e77954', 1200), accent: '#a8742a', accentDark: '#865a1e', accentSoft: '#f8eedd', font: FONTS.cormorant, hero: 'dark', film: 'maharaja-gold', style: 'hindu', topPick: true },
  { id: 'midnight-veil', name: 'Midnight Veil', tier: 'luxury', tagline: 'Timeless black & white', image: img('1460978812857-470ed1c77af0', 1200), accent: '#3f3f46', accentDark: '#18181b', accentSoft: '#f1f1f2', font: FONTS.vibes, hero: 'dark', style: 'christian' },
  { id: 'golden-hour', name: 'Golden Hour', tier: 'luxury', tagline: 'Sunset in the fields', image: img('1546032996-6dfacbacbf3f', 1200), accent: '#c0782f', accentDark: '#9a5e22', accentSoft: '#fbefe2', font: FONTS.playfair, hero: 'dark', style: 'classic', topPick: true },

  // Premium
  { id: 'forever-always', name: 'Forever and Always', tier: 'premium', tagline: 'Soft lavender romance', image: img('1591604466107-ec97de577aff', 1200), accent: '#8a6bb8', accentDark: '#6e5296', accentSoft: '#f2edf9', font: FONTS.vibes, hero: 'light', style: 'christian' },
  { id: 'sunshine-saree', name: 'Sunshine in a Saree', tier: 'premium', tagline: 'Warm marigold glow', image: img('1478146896981-b80fe463b330', 1200), accent: '#d08a1e', accentDark: '#a96f15', accentSoft: '#fdf3e1', font: FONTS.playfair, hero: 'light', style: 'hindu' },
  { id: 'rose-garden', name: 'Rose Garden', tier: 'premium', tagline: 'Peach roses & ivory', image: img('1525258946800-98cfd641d0de', 1200), accent: '#d0776b', accentDark: '#b05e53', accentSoft: '#fcefec', font: FONTS.cormorant, hero: 'light', style: 'christian' },
  { id: 'mountain-vows', name: 'Mountain Vows', tier: 'premium', tagline: 'Wide open skies', image: img('1532712938310-34cb3982ef74', 1200), accent: '#5e7c8f', accentDark: '#476273', accentSoft: '#edf2f5', font: FONTS.playfair, hero: 'dark', style: 'classic' },

  // Standard
  { id: 'blush-classic', name: 'Blush Classic', tier: 'standard', tagline: 'Our signature pink', image: img('1511285560929-80b456fea0bc', 1200), accent: '#d98a8a', accentDark: '#c87979', accentSoft: '#fdf2f4', font: FONTS.system, hero: 'light', style: 'classic' },
  { id: 'sage-garden', name: 'Sage Garden', tier: 'standard', tagline: 'Fresh greens & florals', image: img('1519225421980-715cb0215aed', 1200), accent: '#6f8f6a', accentDark: '#587353', accentSoft: '#eff4ee', font: FONTS.lora, hero: 'light', style: 'classic' },
  { id: 'confetti-joy', name: 'Confetti Joy', tier: 'standard', tagline: 'Bright and festive', image: img('1583939003579-730e3918a45a', 1200), accent: '#4a7fc0', accentDark: '#3a669c', accentSoft: '#edf3fb', font: FONTS.playfair, hero: 'light', style: 'classic' },
  { id: 'mr-mrs', name: 'Mr & Mrs', tier: 'standard', tagline: 'Rustic outdoor charm', image: img('1507504031003-b417219a0fde', 1200), accent: '#9a6b4a', accentDark: '#7c553a', accentSoft: '#f6efe9', font: FONTS.cormorant, hero: 'light', style: 'christian' },

  // Basic
  { id: 'pure-white', name: 'Pure White', tier: 'basic', tagline: 'Clean and calm', image: img('1470290378698-263fa7ca60ab', 1200), accent: '#6b7280', accentDark: '#4b5563', accentSoft: '#f3f4f6', font: FONTS.system, hero: 'light', style: 'classic' },
  { id: 'simple-rings', name: 'Simple Rings', tier: 'basic', tagline: 'Minimal and warm', image: img('1465495976277-4387d4b0b4c6', 1200), accent: '#b07d62', accentDark: '#8f644d', accentSoft: '#f7f0ec', font: FONTS.lora, hero: 'light', style: 'classic' },
  { id: 'bouquet', name: 'Bouquet', tier: 'basic', tagline: 'A pop of colour', image: img('1457089328109-e5d9bd499191', 1200), accent: '#c2415d', accentDark: '#9e344b', accentSoft: '#fcedf0', font: FONTS.system, hero: 'light', style: 'hindu' },

  // Illustrated designs
  ...ART_TEMPLATES,
];
// Every design listed in CURTAINS opens with its own curtain.
export const TEMPLATES: InviteTemplate[] = ALL.map(t => (CURTAINS[t.id] ? { ...t, entrance: 'curtain' } : t));

export const DEFAULT_TEMPLATE_ID = 'blush-classic';

export const getTemplate = (id?: string) =>
  TEMPLATES.find(t => t.id === id) || TEMPLATES.find(t => t.id === DEFAULT_TEMPLATE_ID)!;

// CSS variables the invitation reads its colours and heading font from.
export const templateStyle = (t: InviteTemplate): CSSProperties => ({
  ['--accent' as any]: t.accent,
  ['--accent-dark' as any]: t.accentDark,
  ['--accent-soft' as any]: t.accentSoft,
  ['--font-serif' as any]: t.font,
});

// Payments are switched off for now: every design is free to build and share.
// Set to true to bring back prices and the payment window.
export const PAYMENTS_ENABLED = false;

// The plan's list price, shown on the plan tabs and cards even while checkout is switched off.
export const tierListPrice = (tier: Tier) => TIERS.find(t => t.id === tier)?.price ?? 0;
export const tierPrice = (tier: Tier) => PAYMENTS_ENABLED ? TIERS.find(t => t.id === tier)?.price ?? 0 : 0;

// Which invitation sections each tier includes. Higher tiers include everything below them.
export type Section = 'countdown' | 'couple' | 'venue' | 'rsvp' | 'gallery' | 'schedule' | 'menu' | 'music' | 'memories';
const TIER_EXTRAS: Record<Tier, Section[]> = {
  basic: ['music'],
  standard: ['couple', 'venue', 'rsvp', 'gallery'],
  premium: ['countdown', 'schedule', 'menu'],
  luxury: ['memories'],
};
const TIER_RANK: Tier[] = ['basic', 'standard', 'premium', 'luxury'];
export const tierSections = (tier: Tier): Section[] =>
  TIER_RANK.slice(0, TIER_RANK.indexOf(tier) + 1).flatMap(t => TIER_EXTRAS[t]);

// Chat steps and the section each belongs to (no section = always asked).
const STEP_SECTION: Record<string, Section | undefined> = {
  groomParents: 'couple', brideParents: 'couple', groomPhoto: 'couple', bridePhoto: 'couple',
  schedule: 'schedule', menu: 'menu', galleryPhotos: 'gallery', memoriesPhotos: 'memories', music: 'music',
};
export const STEP_ORDER = ['groomName', 'brideName', 'groomParents', 'brideParents', 'date', 'time', 'location', 'schedule', 'menu', 'bannerImage', 'groomPhoto', 'bridePhoto', 'galleryPhotos', 'memoriesPhotos', 'music', 'done'];
// `people` drops the second-person / parents steps for one-person events (birthday, housewarming...).
export const nextStepFor = (tier: Tier, after: string, people?: { couple: boolean; parents: boolean }) => {
  const has = tierSections(tier);
  const skip = new Set<string>([
    ...(people && !people.couple ? ['brideName', 'brideParents', 'bridePhoto'] : []),
    ...(people && !people.parents ? ['groomParents', 'brideParents'] : []),
  ]);
  const rest = STEP_ORDER.slice(STEP_ORDER.indexOf(after) + 1);
  return rest.find(st => !skip.has(st) && (!STEP_SECTION[st] || has.includes(STEP_SECTION[st]!))) || 'done';
};

// Feature list shown in each tier's details card (✓ when the tier includes it).
export const TIER_FEATURES: { label: string; ml: string; from: Tier }[] = [
  { label: 'Cover photo', ml: 'കവർ ഫോട്ടോ', from: 'basic' },
  { label: 'Names & date', ml: 'പേരുകൾ, തീയതി', from: 'basic' },
  { label: 'Map & directions', ml: 'മാപ്പ്', from: 'basic' },
  { label: 'Background music', ml: 'മ്യൂസിക്', from: 'basic' },
  { label: 'Couple photos & parents', ml: 'കപ്പിൾ ഫോട്ടോകൾ', from: 'standard' },
  { label: 'Photo gallery', ml: 'ഗാലറി', from: 'standard' },
  { label: 'RSVP & guest list', ml: 'RSVP', from: 'standard' },
  { label: 'Venue section', ml: 'വേദി', from: 'standard' },
  { label: 'Live countdown timer', ml: 'കൗണ്ട്ഡൗൺ', from: 'premium' },
  { label: 'Event schedule', ml: 'പരിപാടികളുടെ സമയക്രമം', from: 'premium' },
  { label: 'Food menu', ml: 'ഫുഡ് മെനു', from: 'premium' },
  { label: 'Memories slideshow', ml: 'ഓർമ്മകളുടെ സ്ലൈഡ്ഷോ', from: 'luxury' },
  { label: 'Curtain-opening entrance', ml: 'കർട്ടൻ തുറക്കുന്ന എൻട്രി', from: 'luxury' },
  { label: 'Built for you by JNS', ml: 'JNS തന്നെ ചെയ്തുതരും', from: 'luxury' },
  { label: 'Malayalam or Tamil typing', ml: 'മലയാളം അല്ലെങ്കിൽ തമിഴ് ടൈപ്പിങ്', from: 'luxury' },
];
export const tierIncludes = (tier: Tier, from: Tier) => TIER_RANK.indexOf(tier) >= TIER_RANK.indexOf(from);
