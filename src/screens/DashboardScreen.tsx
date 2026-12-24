import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  Gamepad2,
  Gauge,
  Target,
} from 'lucide-react';
import { getDailyChallenge } from '../data/lessons';
import { STUDIO_IMAGES } from '../utils/wordMedia';
import { Lesson, LessonProgress, Screen, SessionRecord } from '../types';
import { ProgressRing } from '../components/ProgressRing';

interface DashboardScreenProps {
  streak: number;
  dailyCompleted: boolean;
  history: SessionRecord[];
  lessonProgress: Record<string, LessonProgress>;
  onNavigate: (screen: Screen) => void;
  onStartLesson: (lesson: Lesson) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  streak,
  dailyCompleted,
  history,
  lessonProgress,
  onNavigate,
  onStartLesson,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const daily = getDailyChallenge();

  const typingHistory = history.filter((h) => h.type !== 'arcade');
  const avgWpm =
    typingHistory.length > 0
      ? Math.round(typingHistory.reduce((s, r) => s + r.wpm, 0) / typingHistory.length)
      : 0;
  const avgAccuracy =
    typingHistory.length > 0
      ? Math.round(typingHistory.reduce((s, r) => s + r.accuracy, 0) / typingHistory.length)
      : 0;
  const completedCount = Object.values(lessonProgress).filter((p) => p.completed).length;
  const totalPct = Math.round((completedCount / 16) * 100);

  const navCards: Array<{
    screen: Screen;
    title: string;
    description: string;
    meta: string;
    icon: React.ReactNode;
  }> = [
    {
      screen: 'lessons',
      title: 'English & Urdu Lessons',
      description: '16 structured chapters from home row fundamentals to full speed drills.',
      meta: `${completedCount}/16 completed`,
      icon: <BookOpen className="w-5 h-5 text-blue-700 dark:text-blue-300" />,
    },
    {
      screen: 'speed-test',
      title: 'Timed Speed Test',
      description: 'Benchmark net WPM and accuracy across clean 30s and 60s passages.',
      meta: 'English · Urdu',
      icon: <Gauge className="w-5 h-5 text-blue-700 dark:text-blue-300" />,
    },
    {
      screen: 'weak-keys',
      title: 'Weak-Key Practice',
      description: 'Automatically targets the keys where you make the most errors.',
      meta: 'Personal drill',
      icon: <Target className="w-5 h-5 text-blue-700 dark:text-blue-300" />,
    },
    {
      screen: 'arcade',
      title: 'Typing Arcade',
      description: 'Fast falling-words reflex challenge with combo streaks and high scores.',
      meta: 'Interactive game',
      icon: <Gamepad2 className="w-5 h-5 text-blue-700 dark:text-blue-300" />,
    },
    {
      screen: 'progress',
      title: 'Progress Report',
      description: 'Inspect your speed curve, accuracy trend, and past session history.',
      meta: `${typingHistory.length} sessions`,
      icon: <BarChart3 className="w-5 h-5 text-blue-700 dark:text-blue-300" />,
    },
    {
      screen: 'certificate',
      title: 'Certificate Studio',
      description: 'Generate and export a downloadable PNG or PDF proficiency certificate.',
      meta: 'PNG · Print PDF',
      icon: <Award className="w-5 h-5 text-blue-700 dark:text-blue-300" />,
    },
  ];

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 space-y-6 screen-enter">
      {/* Split Hero Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
              English QWERTY · Urdu Phonetic RTL
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] text-balance">
              Calm, precise touch typing for everyday speed.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              Train with real-time finger guidance, clean distraction-free passages, weak-key drills,
              and verified progress tracking stored right on your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('lessons')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
            >
              <span>Explore chapters</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('speed-test')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162238] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1E2E4A] transition-colors cursor-pointer"
            >
              <span>Take speed test</span>
            </button>
          </div>
        </div>

        {/* Hero Desk Photo */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-[#1E2E4A] bg-gradient-to-br from-blue-900 to-slate-900 min-h-[220px] lg:min-h-0">
          {!heroImgFailed ? (
            <img
              src={STUDIO_IMAGES.heroDesk}
              alt="Minimal white desk with anodized aluminum keyboard and dark navy keycaps"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-800 via-blue-900 to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between text-white">
            <div>
              <div className="text-xs text-blue-200">Overall curriculum</div>
              <div className="text-xl font-display font-semibold mt-0.5 tabular-nums">
                {completedCount} of 16 chapters
              </div>
            </div>
            <ProgressRing
              value={totalPct}
              size={58}
              strokeWidth={5}
              colorClass="stroke-blue-300"
              trackClass="stroke-white/25"
              valueClass="text-white"
            />
          </div>
        </div>
      </div>

      {/* Quick Stats + Streak + Daily Challenge Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Streak</span>
              <Flame className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            </div>
            <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white mt-2">
              {streak} <span className="text-xs font-normal text-slate-500">d</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg speed</div>
            <div className="text-2xl font-mono-num font-semibold text-blue-700 dark:text-blue-300 mt-2">
              {avgWpm} <span className="text-xs font-normal text-slate-500">WPM</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
            <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white mt-2">
              {typingHistory.length > 0 ? `${avgAccuracy}%` : '—'}
            </div>
          </div>

          <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-500 dark:text-slate-400">Sessions</div>
            <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white mt-2">
              {history.length}
            </div>
          </div>
        </div>

        {/* Daily Challenge Card */}
        <div className="lg:col-span-5 bg-blue-700 dark:bg-[#163473] text-white rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs text-blue-100">
              {dailyCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-100" />
              ) : (
                <Calendar className="w-3.5 h-3.5 text-blue-100" />
              )}
              <span>{dailyCompleted ? 'Daily challenge completed' : 'Daily challenge'}</span>
            </div>
            <div className="text-lg font-display font-semibold truncate">{daily.title}</div>
            <div className="text-xs text-blue-100/90 tabular-nums">
              Target {daily.targetWpm} WPM · Builds daily streak
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartLesson(daily)}
            className="px-4 py-2.5 text-sm font-medium rounded-xl bg-white text-blue-800 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dailyCompleted ? 'Replay' : 'Play now'}
          </button>
        </div>
      </div>

      {/* Navigation Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {navCards.map((card) => (
          <button
            key={card.screen}
            type="button"
            onClick={() => onNavigate(card.screen)}
            className="group text-left bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] hover:border-blue-400 dark:hover:border-blue-500 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 flex items-center justify-center">
                {card.icon}
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {card.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">{card.meta}</span>
              <span className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-300 group-hover:translate-x-0.5 transition-transform">
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
