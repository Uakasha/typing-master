import { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Gamepad2,
  Gauge,
  Home,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppState, Language, Lesson, Screen } from './types';
import { LESSONS } from './data/lessons';
import { soundEngine } from './utils/audio';
import {
  appendHistoryRecord,
  computeUpdatedStreak,
  getDisplayStreak,
  getTodayKey,
  INITIAL_STATE,
  loadState,
  mergeLessonProgress,
  recordKeyResult,
  saveState,
} from './utils/storage';
import { DashboardScreen } from './screens/DashboardScreen';
import { LessonsScreen } from './screens/LessonsScreen';
import { TutorScreen } from './screens/TutorScreen';
import { WeakKeysScreen } from './screens/WeakKeysScreen';
import { SpeedTestScreen } from './screens/SpeedTestScreen';
import { ArcadeScreen } from './screens/ArcadeScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { CertificateScreen } from './screens/CertificateScreen';

const DESKTOP_NAV: Array<{ id: Screen; label: string }> = [
  { id: 'dashboard', label: 'Home' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'speed-test', label: 'Speed Test' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'progress', label: 'Progress' },
];

const MOBILE_NAV: Array<{ id: Screen; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Home', icon: <Home className="w-4 h-4" /> },
  { id: 'lessons', label: 'Lessons', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'speed-test', label: 'Speed', icon: <Gauge className="w-4 h-4" /> },
  { id: 'arcade', label: 'Arcade', icon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'progress', label: 'Progress', icon: <BarChart3 className="w-4 h-4" /> },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [activeLesson, setActiveLesson] = useState<Lesson>(LESSONS[0]);
  const [certPreset, setCertPreset] = useState<{
    wpm: number;
    accuracy: number;
    language: Language;
  } | null>(null);

  // Sync theme & sound engine whenever settings change
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    soundEngine.setEnabled(state.settings.soundEnabled);
    saveState(state);
  }, [state]);

  const updateSettings = (patch: Partial<AppState['settings']>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleStartLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setScreen('tutor');
  };

  const handleKeyAttempt = (language: Language, expectedChar: string, isCorrect: boolean) => {
    setState((prev) => ({
      ...prev,
      keyStats: recordKeyResult(prev.keyStats, language, expectedChar, isCorrect),
    }));
  };

  const handleLessonComplete = (result: {
    lesson: Lesson;
    wpm: number;
    kpm: number;
    accuracy: number;
    durationSec: number;
    errors: number;
  }) => {
    const today = getTodayKey();
    const isDaily = result.lesson.id.startsWith('daily-');
    const isWeak = result.lesson.id.startsWith('weak-');

    setState((prev) => {
      const nextStreakBase = computeUpdatedStreak(prev.streak);
      const nextStreak =
        isDaily && !nextStreakBase.completedChallengeDates.includes(today)
          ? {
              ...nextStreakBase,
              completedChallengeDates: [...nextStreakBase.completedChallengeDates, today],
            }
          : nextStreakBase;

      return {
        ...prev,
        lessonProgress: result.lesson.isCustom
          ? prev.lessonProgress
          : mergeLessonProgress(prev.lessonProgress, result.lesson.id, {
              wpm: result.wpm,
              kpm: result.kpm,
              accuracy: result.accuracy,
              completionPercent: 100,
              completed: true,
            }),
        streak: nextStreak,
        history: appendHistoryRecord(prev.history, {
          type: isDaily ? 'daily-challenge' : isWeak ? 'weak-keys' : 'lesson',
          language: result.lesson.language,
          title: result.lesson.title,
          wpm: result.wpm,
          kpm: result.kpm,
          accuracy: result.accuracy,
          durationSec: result.durationSec,
          errors: result.errors,
        }),
      };
    });
  };

  const handleSpeedTestResult = (result: {
    language: Language;
    wpm: number;
    kpm: number;
    accuracy: number;
    durationSec: number;
    errors: number;
  }) => {
    setState((prev) => ({
      ...prev,
      streak: computeUpdatedStreak(prev.streak),
      history: appendHistoryRecord(prev.history, {
        type: 'speed-test',
        language: result.language,
        title: `${result.durationSec}s Speed Test`,
        wpm: result.wpm,
        kpm: result.kpm,
        accuracy: result.accuracy,
        durationSec: result.durationSec,
        errors: result.errors,
      }),
    }));
  };

  const handleArcadeFinish = (language: Language, score: number, wordsCleared: number) => {
    setState((prev) => ({
      ...prev,
      streak: wordsCleared > 0 ? computeUpdatedStreak(prev.streak) : prev.streak,
      arcadeHighScores: {
        ...prev.arcadeHighScores,
        [language]: Math.max(prev.arcadeHighScores[language], score),
      },
      history:
        score > 0
          ? appendHistoryRecord(prev.history, {
              type: 'arcade',
              language,
              title: `Typing Arcade (${wordsCleared} words)`,
              wpm: 0,
              kpm: 0,
              accuracy: 100,
              durationSec: 0,
              errors: 0,
              score,
            })
          : prev.history,
    }));
  };

  const handleOpenCertificate = (stats: { wpm: number; accuracy: number; language: Language }) => {
    setCertPreset(stats);
    setScreen('certificate');
  };

  const nextLesson = (() => {
    if (activeLesson.isCustom) return null;
    const sameLang = LESSONS.filter((l) => l.language === activeLesson.language);
    const idx = sameLang.findIndex((l) => l.id === activeLesson.id);
    return idx >= 0 && idx < sameLang.length - 1 ? sameLang[idx + 1] : null;
  })();

  const displayStreak = getDisplayStreak(state.streak);
  const dailyCompleted = state.streak.completedChallengeDates.includes(getTodayKey());

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200">
      {/* Top Navigation Bar — clean single-row 3-zone layout */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 dark:bg-[#0E1729]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#1E2E4A] print:hidden">
        <div className="max-w-[1160px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => setScreen('dashboard')}
            className="text-lg font-display font-bold tracking-tight text-[#1E3A8A] dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            Typing Master
          </button>

          {/* Zone 2: Desktop primary nav tabs */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Primary navigation">
            {DESKTOP_NAV.map((item) => {
              const isActive =
                screen === item.id ||
                (item.id === 'lessons' && (screen === 'tutor' || screen === 'weak-keys')) ||
                (item.id === 'progress' && screen === 'certificate');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                    isActive
                      ? 'text-blue-700 dark:text-blue-300'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-blue-700 dark:bg-blue-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Sound & theme utility controls + Certificate action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              aria-label={state.settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={state.settings.soundEnabled ? 'Sound on' : 'Sound off'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#162238] text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label={
                state.settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title={state.settings.theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#162238] text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              {state.settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setCertPreset(null);
                setScreen('certificate');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Certificate</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Screen Content */}
      <main className="flex-1 pb-16 md:pb-8">
        {screen === 'dashboard' && (
          <DashboardScreen
            streak={displayStreak}
            dailyCompleted={dailyCompleted}
            history={state.history}
            lessonProgress={state.lessonProgress}
            onNavigate={setScreen}
            onStartLesson={handleStartLesson}
          />
        )}

        {screen === 'lessons' && (
          <LessonsScreen
            language={state.settings.preferredLanguage}
            lessonProgress={state.lessonProgress}
            onChangeLanguage={(lang) => updateSettings({ preferredLanguage: lang })}
            onStartLesson={handleStartLesson}
            onOpenWeakKeys={() => setScreen('weak-keys')}
          />
        )}

        {screen === 'tutor' && (
          <TutorScreen
            lesson={activeLesson}
            nextLesson={nextLesson}
            showKeyboard={state.settings.showKeyboard}
            showHands={state.settings.showHands}
            onToggleKeyboard={() => updateSettings({ showKeyboard: !state.settings.showKeyboard })}
            onToggleHands={() => updateSettings({ showHands: !state.settings.showHands })}
            onBack={() => setScreen(activeLesson.id.startsWith('weak-') ? 'weak-keys' : 'lessons')}
            onSelectLesson={handleStartLesson}
            onOpenCertificate={handleOpenCertificate}
            onKeyAttempt={handleKeyAttempt}
            onComplete={handleLessonComplete}
          />
        )}

        {screen === 'weak-keys' && (
          <WeakKeysScreen
            language={state.settings.preferredLanguage}
            keyStats={state.keyStats}
            onChangeLanguage={(lang) => updateSettings({ preferredLanguage: lang })}
            onStartDrill={handleStartLesson}
            onClearWeakStats={() => setState((prev) => ({ ...prev, keyStats: {} }))}
          />
        )}

        {screen === 'speed-test' && (
          <SpeedTestScreen
            language={state.settings.preferredLanguage}
            onChangeLanguage={(lang) => updateSettings({ preferredLanguage: lang })}
            onKeyAttempt={handleKeyAttempt}
            onRecordResult={handleSpeedTestResult}
            onOpenCertificate={handleOpenCertificate}
          />
        )}

        {screen === 'arcade' && (
          <ArcadeScreen
            language={state.settings.preferredLanguage}
            highScores={state.arcadeHighScores}
            onChangeLanguage={(lang) => updateSettings({ preferredLanguage: lang })}
            onFinishGame={handleArcadeFinish}
          />
        )}

        {screen === 'progress' && (
          <ProgressScreen
            history={state.history}
            lessonProgress={state.lessonProgress}
            currentStreak={displayStreak}
            longestStreak={state.streak.longest}
            onClearHistory={() =>
              setState((prev) => ({
                ...prev,
                history: INITIAL_STATE.history,
              }))
            }
          />
        )}

        {screen === 'certificate' && (
          <CertificateScreen
            defaultName={state.settings.certificateName}
            history={state.history}
            presetStats={certPreset}
            onNameChange={(name) => updateSettings({ certificateName: name })}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 dark:bg-[#0E1729]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#1E2E4A] grid grid-cols-5 print:hidden"
        aria-label="Mobile navigation"
      >
        {MOBILE_NAV.map((item) => {
          const isActive =
            screen === item.id ||
            (item.id === 'lessons' && (screen === 'tutor' || screen === 'weak-keys')) ||
            (item.id === 'progress' && screen === 'certificate');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-blue-700 dark:text-blue-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
