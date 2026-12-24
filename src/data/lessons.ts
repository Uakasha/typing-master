import { Language, Lesson } from '../types';
import { getTodayKey } from '../utils/storage';

// 16 complete progressive chapters: 8 English + 8 Urdu
export const LESSONS: Lesson[] = [
  // ============ ENGLISH LESSONS (1-8) ============
  {
    id: 'en-1',
    language: 'en',
    chapterNumber: 1,
    title: 'Home Row Foundation',
    subtitle: 'Build relaxed anchor posture on the middle row keys.',
    category: 'Home Row',
    difficulty: 'Beginner',
    targetKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    targetWpm: 20,
    text: 'asdf jkl; fjdk slaj ghfj dksla; fall sad glad lad flask dash half hall ask dash; a glad lad had a small flask',
  },
  {
    id: 'en-2',
    language: 'en',
    chapterNumber: 2,
    title: 'Top Row Reach',
    subtitle: 'Smooth upward finger reaches returning gently to home row.',
    category: 'Top Row',
    difficulty: 'Beginner',
    targetKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    targetWpm: 25,
    text: 'quiet power write type tour your port route trip true wire pure peer tree quote; write your pure quiet report',
  },
  {
    id: 'en-3',
    language: 'en',
    chapterNumber: 3,
    title: 'Bottom Row Control',
    subtitle: 'Keep wrists still while reaching cleanly below the home row.',
    category: 'Bottom Row',
    difficulty: 'Beginner',
    targetKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.'],
    targetWpm: 28,
    text: 'calm zone next move box van man cab vim name zen climb; mix brave zoom curves, clean calm moves win',
  },
  {
    id: 'en-4',
    language: 'en',
    chapterNumber: 4,
    title: 'Everyday Words',
    subtitle: 'Type high-frequency words in steady, even rhythm.',
    category: 'Words',
    difficulty: 'Beginner',
    targetKeys: ['a', 'e', 'i', 'o', 'u', 't', 'n', 's', 'r'],
    targetWpm: 35,
    text: 'book pen tea clock mountain sky light paper focus calm desk craft water clear morning time work read learn build',
  },
  {
    id: 'en-5',
    language: 'en',
    chapterNumber: 5,
    title: 'Fluid Sentences',
    subtitle: 'Link words smoothly with crisp spacing and natural cadence.',
    category: 'Sentences',
    difficulty: 'Intermediate',
    targetKeys: ['Shift', 'Space', '.'],
    targetWpm: 42,
    text: 'Clear focus turns quiet practice into lasting mastery. A steady morning hour with a good book and warm tea builds calm skill. Precision always comes before raw speed.',
  },
  {
    id: 'en-6',
    language: 'en',
    chapterNumber: 6,
    title: 'Numbers & Figures',
    subtitle: 'Practice top-row digits for dates, times, and financial entries.',
    category: 'Numbers',
    difficulty: 'Intermediate',
    targetKeys: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    targetWpm: 32,
    text: 'Room 204 opens at 08:30 on 15 May 2026. Order 7894 totals 1560 units with 25 percent completed before 14:45.',
  },
  {
    id: 'en-7',
    language: 'en',
    chapterNumber: 7,
    title: 'Punctuation & Clarity',
    subtitle: 'Master commas, colons, quotes, and question marks with ease.',
    category: 'Punctuation',
    difficulty: 'Advanced',
    targetKeys: [',', '.', ';', ':', '?', '!', "'", '"', '-'],
    targetWpm: 38,
    text: 'Ready to begin? "Accuracy first," the mentor said; "speed follows naturally." Keep shoulders relaxed, eyes forward, and check every key: clean, exact, well-paced!',
  },
  {
    id: 'en-8',
    language: 'en',
    chapterNumber: 8,
    title: 'Executive Speed Drill',
    subtitle: 'Extended rhythmic passage built to sustain peak velocity.',
    category: 'Speed Drills',
    difficulty: 'Advanced',
    targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'e', 't', 'o'],
    targetWpm: 55,
    text: 'Across mountains and quiet cities, modern work relies on clear written communication. When fingers move directly to each key without glancing down, your thoughts flow onto the page at full clarity. Maintain an even tempo from start to finish and trust your muscle memory.',
  },

  // ============ URDU LESSONS (1-8) ============
  {
    id: 'ur-1',
    language: 'ur',
    chapterNumber: 1,
    title: 'بنیادی قطار (Home Row)',
    subtitle: 'درمیانی قطار پر انگلیوں کی صحیح جگہ اور توازن سیکھیں۔',
    category: 'Home Row',
    difficulty: 'Beginner',
    targetKeys: ['ا', 'س', 'د', 'ف', 'گ', 'ھ', 'ج', 'ک', 'ل'],
    targetWpm: 15,
    text: 'اسد فگل جکل سداف الگ داس سال کل دل حق سچ حال',
    wordMeanings: {
      اسد: 'Name / Lion',
      دل: 'Heart',
      سال: 'Year',
      کل: 'Tomorrow / All',
      حق: 'Truth',
      سچ: 'Honest',
      حال: 'Condition',
    },
  },
  {
    id: 'ur-2',
    language: 'ur',
    chapterNumber: 2,
    title: 'اوپری قطار (Top Row)',
    subtitle: 'اوپری قطار کے حروف کی ہموار اور آرام دہ مشق۔',
    category: 'Top Row',
    difficulty: 'Beginner',
    targetKeys: ['ق', 'و', 'ع', 'ر', 'ت', 'ے', 'ی', 'ہ', 'پ'],
    targetWpm: 18,
    text: 'قلم وقت عورت پہر تیر پرے روٹی پورے تیز پیار ریت',
    wordMeanings: {
      قلم: 'Pen',
      وقت: 'Time',
      پہر: 'Hour / Watch',
      تیر: 'Arrow',
      روٹی: 'Bread',
      تیز: 'Fast',
      پیار: 'Love',
      ریت: 'Sand',
    },
  },
  {
    id: 'ur-3',
    language: 'ur',
    chapterNumber: 3,
    title: 'نچلی قطار (Bottom Row)',
    subtitle: 'کلائی کو ساکن رکھ کر نچلے حروف تک درست رسائی حاصل کریں۔',
    category: 'Bottom Row',
    difficulty: 'Beginner',
    targetKeys: ['ز', 'ش', 'چ', 'ط', 'ب', 'ن', 'م', '،', '۔'],
    targetWpm: 20,
    text: 'زمیں شام چمن نام بان من بن شان، مزہ۔ بچہ نمک',
    wordMeanings: {
      زمیں: 'Earth',
      شام: 'Evening',
      چمن: 'Garden',
      نام: 'Name',
      شان: 'Grace',
      مزہ: 'Taste / Joy',
      بچہ: 'Child',
      نمک: 'Salt',
    },
  },
  {
    id: 'ur-4',
    language: 'ur',
    chapterNumber: 4,
    title: 'روزمرہ الفاظ (Words)',
    subtitle: 'عام استعمال کے خوبصورت اردو الفاظ روانی سے ٹائپ کریں۔',
    category: 'Words',
    difficulty: 'Beginner',
    targetKeys: ['ک', 'ت', 'ا', 'ب', 'ق', 'ل', 'م', 'چ', 'ئ', 'ے'],
    targetWpm: 22,
    text: 'کتاب قلم چائے وقت پہاڑ آسمان پانی صبح گھر سکون علم محنت روشنی',
    wordMeanings: {
      کتاب: 'Book',
      قلم: 'Pen',
      چائے: 'Tea',
      وقت: 'Time',
      پہاڑ: 'Mountain',
      آسمان: 'Sky',
      پانی: 'Water',
      صبح: 'Morning',
      گھر: 'Home',
      سکون: 'Calm',
      علم: 'Knowledge',
      محنت: 'Hard work',
      روشنی: 'Light',
    },
  },
  {
    id: 'ur-5',
    language: 'ur',
    chapterNumber: 5,
    title: 'آسان جملے (Sentences)',
    subtitle: 'مکمل جملے مناسب وقفوں اور سادہ روانی کے ساتھ لکھیں۔',
    category: 'Sentences',
    difficulty: 'Intermediate',
    targetKeys: [' ', '۔', 'ا', 'ک', 'ن', 'ے'],
    targetWpm: 26,
    text: 'صبح سویرے اٹھنا صحت کے لیے مفید ہے۔ علم ایک روشن چراغ ہے جو دل کو سکون دیتا ہے۔ محنت اور صبر سے ہر مشکل آسان ہو جاتی ہے۔',
    wordMeanings: {
      صبح: 'Morning',
      علم: 'Knowledge',
      چراغ: 'Lamp',
      سکون: 'Peace',
      محنت: 'Effort',
      صبر: 'Patience',
    },
  },
  {
    id: 'ur-6',
    language: 'ur',
    chapterNumber: 6,
    title: 'اعداد اور حساب (Numbers)',
    subtitle: 'تاریخ، وقت اور عددی اندراجات کی تیز اور درست مشق۔',
    category: 'Numbers',
    difficulty: 'Intermediate',
    targetKeys: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    targetWpm: 24,
    text: 'کلاس نمبر 12 صبح 09:30 بجے شروع ہوتی ہے۔ 2026 میں کل 365 دن ہیں۔ صفحہ 45 سے 78 تک پڑھیں۔',
    wordMeanings: {
      کلاس: 'Class',
      صبح: 'Morning',
      دن: 'Days',
      صفحہ: 'Page',
    },
  },
  {
    id: 'ur-7',
    language: 'ur',
    chapterNumber: 7,
    title: 'رموز اوقاف (Punctuation)',
    subtitle: 'سوالیہ، ختمہ اور سکتہ کا درست اردو استعمال سیکھیں۔',
    category: 'Punctuation',
    difficulty: 'Advanced',
    targetKeys: ['،', '۔', '؟', '؛', ':'],
    targetWpm: 26,
    text: 'آپ کا کیا حال ہے؟ وقت بہت قیمتی ہے؛ اسے ضائع نہ کریں۔ پڑھائی، محنت، اور سچائی: کامیابی کے تین اصول۔',
    wordMeanings: {
      وقت: 'Time',
      پڑھائی: 'Study',
      محنت: 'Hard work',
      کامیابی: 'Success',
      اصول: 'Principles',
    },
  },
  {
    id: 'ur-8',
    language: 'ur',
    chapterNumber: 8,
    title: 'رفتار کی مشق (Speed Drill)',
    subtitle: 'تیز رفتاری اور بلند درستگی کے لیے جامع اردو عبارت۔',
    category: 'Speed Drills',
    difficulty: 'Advanced',
    targetKeys: ['ا', 'ک', 'ر', 'ن', 'ت', 'س', 'م', 'ل', 'ی'],
    targetWpm: 34,
    text: 'ہر روز چند منٹ کی باقاعدہ مشق آپ کی اردو ٹائپنگ کو شاندار بنا سکتی ہے۔ کی بورڈ پر دیکھے بغیر لکھنے کی عادت ڈالیں اور اپنی رفتار میں نمایاں بہتری دیکھیں۔',
    wordMeanings: {
      باقاعدہ: 'Regular',
      مشق: 'Practice',
      رفتار: 'Speed',
      بہتری: 'Improvement',
    },
  },
];

export const SPEED_TEST_PASSAGES: Record<Language, string[]> = {
  en: [
    'Good typing is less about rushing and more about steady rhythm. Keep your fingers lightly rested over the home row, look straight at the screen, and release each key cleanly as soon as it presses. With calm daily practice, speed arrives without tension and accuracy stays high across long documents.',
    'Time flows quietly through every well-crafted morning. An open book, a clean desk, and a warm cup of tea create space for deep focus. Learning a durable skill takes patience, repetition, and honest feedback. Measure your progress one week at a time and celebrate consistent improvement.',
    'Clear communication saves hours for every team. Whether writing brief notes, structured reports, or thoughtful messages, fluid typing lets your ideas move directly from mind to page without friction. Maintain light posture, drop your shoulders, and keep your breathing calm throughout the test.',
  ],
  ur: [
    'اچھی ٹائپنگ جلد بازی نہیں بلکہ مستقل اور ہموار رفتار کا نام ہے۔ اپنی انگلیوں کو درمیانی قطار پر آرام سے رکھیں، اسکرین کی طرف دیکھیں اور ہر لفظ کو درستگی کے ساتھ لکھیں۔ روزانہ چند منٹ کی باقاعدہ مشق آپ کی رفتار اور اعتماد دونوں کو بہتر بناتی ہے۔',
    'وقت ایک قیمتی سرمایہ ہے اور اسے سیکھنے میں صرف کرنا سب سے بہتر انتخاب ہے۔ ایک پرسکون صبح، کھلی کتاب اور تازہ چائے کی پیالی ذہن کو توجہ کے لیے تیار کر دیتی ہے۔ محنت، تسلسل اور درست رہنمائی سے ہر ہنر آسان ہو جاتا ہے۔',
  ],
};

export const ARCADE_WORDS: Record<Language, string[]> = {
  en: [
    'focus', 'craft', 'blue', 'calm', 'speed', 'clock', 'book', 'pen', 'paper',
    'light', 'clear', 'desk', 'peak', 'snow', 'tea', 'cup', 'word', 'line',
    'swift', 'sharp', 'clean', 'truth', 'learn', 'write', 'read', 'flow', 'pace',
    'steady', 'bright', 'silent', 'silver', 'cobalt', 'modern', 'master', 'rhythm',
    'horizon', 'morning', 'practice', 'precision', 'mountain', 'keyboard', 'balance',
    'clarity', 'quality', 'effort', 'minute', 'window', 'garden', 'bridge', 'ocean',
  ],
  ur: [
    'کتاب', 'قلم', 'چائے', 'وقت', 'پہاڑ', 'آسمان', 'پانی', 'صبح', 'گھر', 'سکون',
    'علم', 'محنت', 'روشنی', 'دل', 'سال', 'سچ', 'تیز', 'پیار', 'شام', 'چمن',
    'نام', 'شان', 'صبر', 'صفحہ', 'دن', 'رات', 'ہوا', 'بارش', 'سفر', 'راستہ',
    'خوشی', 'امید', 'عزم', 'ہنر', 'دوست', 'باغ', 'پھول', 'تارہ', 'چاند', 'سورج',
  ],
};

export function getDailyChallenge(): Lesson {
  const todayKey = getTodayKey();
  const seed = todayKey.split('-').reduce((acc, part) => acc + parseInt(part, 10), 0);
  const enPool = [
    {
      title: 'Morning Clarity',
      subtitle: 'Steady rhythm challenge with balanced punctuation.',
      text: 'Focus builds momentum one keystroke at a time. Stay calm, keep your eyes on the passage, and finish with sharp accuracy.',
      targetWpm: 38,
    },
    {
      title: 'Precision Sprint',
      subtitle: 'High-accuracy words and top-row reaches.',
      text: 'Clear thinking creates clear writing. Type every word completely without rushing past the comma, colon, or final period.',
      targetWpm: 42,
    },
    {
      title: 'Mountain Tempo',
      subtitle: 'Sustained speed drill across all three rows.',
      text: 'High peaks are reached with measured steps. Keep your hands floating gently above the keys and trust the pace you have trained.',
      targetWpm: 45,
    },
    {
      title: 'Numbers & Notes',
      subtitle: 'Practical office workflow drill with digits.',
      text: 'Schedule review at 09:45 on room 302. Confirm 125 drafts are ready before 16:00 with zero missed notes or formatting errors.',
      targetWpm: 35,
    },
  ];

  const chosen = enPool[seed % enPool.length];
  return {
    id: `daily-${todayKey}`,
    language: 'en',
    chapterNumber: 0,
    title: chosen.title,
    subtitle: chosen.subtitle,
    category: 'Speed Drills',
    difficulty: 'Intermediate',
    targetKeys: ['a', 'e', 'i', 'o', 's', 't'],
    targetWpm: chosen.targetWpm,
    text: chosen.text,
    isCustom: true,
  };
}

export function buildWeakKeyLesson(keys: string[], language: Language): Lesson {
  const activeKeys = keys.slice(0, 6);
  const chunks: string[] = [];

  if (language === 'ur') {
    const urduWordBank = LESSONS.filter((l) => l.language === 'ur')
      .flatMap((l) => l.text.replace(/[،۔؟؛:]/g, '').split(/\s+/))
      .filter((w) => w.length >= 2);
    const matching = urduWordBank.filter((w) => activeKeys.some((k) => w.includes(k)));
    const unique = Array.from(new Set(matching));
    if (unique.length >= 4) {
      for (let i = 0; i < 12; i++) {
        chunks.push(unique[i % unique.length]);
      }
    } else {
      for (let i = 0; i < 10; i++) {
        chunks.push(activeKeys.slice(0, 3).join('') + ' ' + activeKeys.slice(-3).join(''));
      }
    }
  } else {
    const englishWordBank = [
      'ask', 'all', 'also', 'back', 'book', 'calm', 'case', 'city', 'clean', 'clear',
      'clock', 'code', 'craft', 'data', 'desk', 'each', 'easy', 'fast', 'find', 'focus',
      'form', 'from', 'full', 'give', 'good', 'grow', 'hand', 'high', 'home', 'hour',
      'idea', 'just', 'keep', 'key', 'kind', 'know', 'last', 'lead', 'learn', 'left',
      'life', 'light', 'line', 'link', 'list', 'live', 'long', 'look', 'made', 'make',
      'many', 'mark', 'mind', 'mode', 'more', 'move', 'much', 'name', 'near', 'need',
      'next', 'note', 'open', 'over', 'pace', 'page', 'part', 'path', 'peak', 'plan',
      'play', 'pure', 'quick', 'quiet', 'read', 'real', 'rest', 'rich', 'rise', 'road',
      'room', 'safe', 'same', 'save', 'scan', 'seed', 'self', 'send', 'show', 'side',
      'sign', 'size', 'slow', 'snow', 'soft', 'sort', 'star', 'stay', 'step', 'stop',
      'sure', 'take', 'task', 'team', 'tell', 'test', 'text', 'that', 'them', 'then',
      'time', 'tone', 'tool', 'true', 'turn', 'type', 'unit', 'very', 'view', 'wait',
      'walk', 'warm', 'wave', 'week', 'well', 'west', 'what', 'when', 'will', 'wind',
      'wire', 'wise', 'with', 'word', 'work', 'year', 'your', 'zero', 'zone', 'zoom',
    ];
    const scored = englishWordBank
      .map((word) => ({
        word,
        score: activeKeys.reduce((sum, k) => sum + (word.includes(k.toLowerCase()) ? 1 : 0), 0),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    const picks = scored.slice(0, 14).map((s) => s.word);
    if (picks.length >= 4) {
      chunks.push(...picks);
    } else {
      for (let i = 0; i < 12; i++) {
        const a = activeKeys[i % activeKeys.length];
        const b = activeKeys[(i + 1) % activeKeys.length];
        const c = activeKeys[(i + 2) % activeKeys.length];
        chunks.push(`${a}${b}${c}${a}`);
      }
    }
  }

  return {
    id: `weak-${language}-${Date.now()}`,
    language,
    chapterNumber: 0,
    title: language === 'ur' ? 'کمزور حروف کی ذاتی مشق' : 'Personal Weak-Key Practice',
    subtitle: `Targeted drill focused on: ${activeKeys.join('  ')}`,
    category: 'Speed Drills',
    difficulty: 'Intermediate',
    targetKeys: activeKeys,
    targetWpm: language === 'ur' ? 20 : 32,
    text: chunks.join(' '),
    isCustom: true,
  };
}
