import { AppState, Language, LessonProgress, SessionRecord, Settings } from '../types';

const STORAGE_KEY = 'typing_master_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  theme: 'light',
  preferredLanguage: 'en',
  showKeyboard: true,
  showHands: true,
  certificateName: '',
  urduPhoneticAssist: true,
};

export const INITIAL_STATE: AppState = {
  settings: DEFAULT_SETTINGS,
  lessonProgress: {},
  keyStats: {},
  history: [],
  streak: {
    current: 0,
    longest: 0,
    lastActiveDate: null,
    completedChallengeDates: [],
  },
  arcadeHighScores: {
    en: 0,
    ur: 0,
  },
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      lessonProgress: parsed.lessonProgress ?? {},
      keyStats: parsed.keyStats ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      streak: {
        current: parsed.streak?.current ?? 0,
        longest: parsed.streak?.longest ?? 0,
        lastActiveDate: parsed.streak?.lastActiveDate ?? null,
        completedChallengeDates: Array.isArray(parsed.streak?.completedChallengeDates)
          ? parsed.streak!.completedChallengeDates
          : [],
      },
      arcadeHighScores: {
        en: parsed.arcadeHighScores?.en ?? 0,
        ur: parsed.arcadeHighScores?.ur ?? 0,
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or unavailable; fail silently
  }
}

export function computeUpdatedStreak(prev: AppState['streak']): AppState['streak'] {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (prev.lastActiveDate === today) {
    return prev;
  }

  const nextCurrent = prev.lastActiveDate === yesterday ? prev.current + 1 : 1;
  return {
    ...prev,
    current: nextCurrent,
    longest: Math.max(prev.longest, nextCurrent),
    lastActiveDate: today,
  };
}

export function getDisplayStreak(streak: AppState['streak']): number {
  if (!streak.lastActiveDate) return 0;
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  if (streak.lastActiveDate === today || streak.lastActiveDate === yesterday) {
    return streak.current;
  }
  return 0;
}

export function mergeLessonProgress(
  prev: Record<string, LessonProgress>,
  lessonId: string,
  stats: { wpm: number; kpm: number; accuracy: number; completionPercent: number; completed: boolean }
): Record<string, LessonProgress> {
  const existing = prev[lessonId];
  const updated: LessonProgress = {
    lessonId,
    completed: existing?.completed || stats.completed,
    bestWpm: Math.max(existing?.bestWpm ?? 0, stats.wpm),
    bestKpm: Math.max(existing?.bestKpm ?? 0, stats.kpm),
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, stats.accuracy),
    completionPercent: Math.max(existing?.completionPercent ?? 0, stats.completionPercent),
    attempts: (existing?.attempts ?? 0) + 1,
    lastPracticedAt: new Date().toISOString(),
  };
  return { ...prev, [lessonId]: updated };
}

export function recordKeyResult(
  prev: AppState['keyStats'],
  language: Language,
  char: string,
  isCorrect: boolean
): AppState['keyStats'] {
  if (!char || char === ' ' || char === '\n') return prev;
  const normalized = language === 'en' ? char.toLowerCase() : char;
  const storageKey = `${language}:${normalized}`;
  const current = prev[storageKey] ?? {
    key: normalized,
    language,
    hits: 0,
    misses: 0,
  };
  return {
    ...prev,
    [storageKey]: {
      ...current,
      hits: current.hits + (isCorrect ? 1 : 0),
      misses: current.misses + (isCorrect ? 0 : 1),
    },
  };
}

export function appendHistoryRecord(
  prev: SessionRecord[],
  record: Omit<SessionRecord, 'id' | 'createdAt'>
): SessionRecord[] {
  const full: SessionRecord = {
    ...record,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  return [full, ...prev].slice(0, 120);
}
