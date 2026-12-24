export type Language = 'en' | 'ur';

export type Screen =
  | 'dashboard'
  | 'lessons'
  | 'tutor'
  | 'weak-keys'
  | 'speed-test'
  | 'arcade'
  | 'progress'
  | 'certificate';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyDefinition {
  code: string;
  label: string;
  shiftLabel?: string;
  urduLabel?: string;
  urduShiftLabel?: string;
  finger: FingerId;
  width?: number; // Relative width unit (1 = standard key)
  isHomeBump?: boolean;
  isSpecial?: boolean;
}

export interface Lesson {
  id: string;
  language: Language;
  chapterNumber: number;
  title: string;
  subtitle: string;
  category:
    | 'Home Row'
    | 'Top Row'
    | 'Bottom Row'
    | 'Words'
    | 'Sentences'
    | 'Numbers'
    | 'Punctuation'
    | 'Speed Drills';
  difficulty: Difficulty;
  targetKeys: string[];
  text: string;
  targetWpm: number;
  wordMeanings?: Record<string, string>;
  isCustom?: boolean;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestWpm: number;
  bestKpm: number;
  bestAccuracy: number;
  completionPercent: number;
  attempts: number;
  lastPracticedAt: string;
}

export interface KeyStat {
  key: string;
  language: Language;
  hits: number;
  misses: number;
}

export interface SessionRecord {
  id: string;
  type: 'lesson' | 'speed-test' | 'weak-keys' | 'daily-challenge' | 'arcade';
  language: Language;
  title: string;
  wpm: number;
  kpm: number;
  accuracy: number;
  durationSec: number;
  errors: number;
  score?: number;
  createdAt: string;
}

export interface StreakState {
  current: number;
  longest: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  completedChallengeDates: string[];
}

export interface Settings {
  soundEnabled: boolean;
  theme: 'light' | 'dark';
  preferredLanguage: Language;
  showKeyboard: boolean;
  showHands: boolean;
  certificateName: string;
  urduPhoneticAssist: boolean;
}

export interface ArcadeHighScores {
  en: number;
  ur: number;
}

export interface AppState {
  settings: Settings;
  lessonProgress: Record<string, LessonProgress>;
  keyStats: Record<string, KeyStat>; // keyed by `${language}:${char}`
  history: SessionRecord[];
  streak: StreakState;
  arcadeHighScores: ArcadeHighScores;
}
