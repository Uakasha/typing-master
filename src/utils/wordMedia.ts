// Exact generated studio photo paths from Phase 1
export const STUDIO_IMAGES = {
  heroDesk: '/src/assets/images/hero_typing_desk_1798132925201.jpg',
  bookPen: '/src/assets/images/word_book_pen_1798132924877.jpg',
  teaCup: '/src/assets/images/word_tea_cup_1798132926355.jpg',
  mountainSky: '/src/assets/images/word_mountain_sky_1798132926264.jpg',
  clockTime: '/src/assets/images/word_clock_time_1798132926283.jpg',
} as const;

export type WordIconKind =
  | 'book'
  | 'time'
  | 'tea'
  | 'mountain'
  | 'keyboard'
  | 'feather'
  | 'compass'
  | 'sun'
  | 'droplet'
  | 'home'
  | 'hash'
  | 'spark'
  | 'globe';

export interface WordVisualInfo {
  image?: string;
  icon: WordIconKind;
  caption: string;
}

const PHOTO_KEYWORDS: Array<{ keywords: string[]; image: string; icon: WordIconKind; caption: string }> = [
  {
    keywords: ['book', 'pen', 'write', 'read', 'paper', 'learn', 'page', 'note', 'report', 'quote', 'word', 'draft', 'study', 'کتاب', 'قلم', 'علم', 'صفحہ', 'پڑھائی'],
    image: STUDIO_IMAGES.bookPen,
    icon: 'book',
    caption: 'Reading & Writing',
  },
  {
    keywords: ['tea', 'cup', 'warm', 'coffee', 'calm', 'flask', 'quiet', 'morning', 'peace', 'rest', 'چائے', 'سکون', 'صبح', 'پانی', 'مزہ'],
    image: STUDIO_IMAGES.teaCup,
    icon: 'tea',
    caption: 'Calm Morning Focus',
  },
  {
    keywords: ['mountain', 'sky', 'peak', 'snow', 'city', 'cities', 'horizon', 'world', 'tree', 'air', 'پہاڑ', 'آسمان', 'زمیں', 'شام', 'چمن', 'سفر'],
    image: STUDIO_IMAGES.mountainSky,
    icon: 'mountain',
    caption: 'Open Horizon',
  },
  {
    keywords: ['time', 'clock', 'hour', 'minute', 'speed', 'pace', 'tempo', 'fast', 'quick', 'day', 'week', 'year', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'وقت', 'پہر', 'تیز', 'رفتار', 'سال', 'دن', 'بجے'],
    image: STUDIO_IMAGES.clockTime,
    icon: 'time',
    caption: 'Time & Rhythm',
  },
  {
    keywords: ['type', 'typing', 'key', 'keys', 'keyboard', 'finger', 'fingers', 'desk', 'work', 'build', 'power', 'craft', 'skill', 'practice', 'ٹائپنگ', 'مشق', 'محنت', 'کام', 'ہنر'],
    image: STUDIO_IMAGES.heroDesk,
    icon: 'keyboard',
    caption: 'Touch Typing Craft',
  },
];

export function resolveWordVisual(rawWord: string, meaning?: string): WordVisualInfo {
  const cleaned = rawWord.replace(/[.,;:!?'"()\-—،۔؟؛]/g, '').toLowerCase().trim();
  if (!cleaned) {
    return {
      image: STUDIO_IMAGES.heroDesk,
      icon: 'keyboard',
      caption: 'Ready to type',
    };
  }

  for (const entry of PHOTO_KEYWORDS) {
    if (entry.keywords.some((kw) => cleaned === kw || (kw.length >= 3 && cleaned.includes(kw)))) {
      return {
        image: entry.image,
        icon: entry.icon,
        caption: meaning || entry.caption,
      };
    }
  }

  // Deterministic subtle architectural visual category fallback
  const fallbackIcons: Array<{ icon: WordIconKind; caption: string }> = [
    { icon: 'compass', caption: 'Precision Focus' },
    { icon: 'feather', caption: 'Light Touch' },
    { icon: 'sun', caption: 'Clear Sight' },
    { icon: 'droplet', caption: 'Steady Flow' },
    { icon: 'home', caption: 'Home Row Anchor' },
    { icon: 'globe', caption: 'Language Fluency' },
  ];

  const isDigits = /^\d+$/.test(cleaned);
  if (isDigits) {
    return {
      image: STUDIO_IMAGES.clockTime,
      icon: 'hash',
      caption: 'Numeric Entry',
    };
  }

  const hash = Array.from(cleaned).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const pick = fallbackIcons[hash % fallbackIcons.length];
  return {
    icon: pick.icon,
    caption: meaning || pick.caption,
  };
}
