import React, { useMemo } from 'react';
import { ArrowRight, RotateCcw, Target } from 'lucide-react';
import { buildWeakKeyLesson } from '../data/lessons';
import { KeyStat, Language, Lesson } from '../types';
import { ProgressRing } from '../components/ProgressRing';

interface WeakKeysScreenProps {
  language: Language;
  keyStats: Record<string, KeyStat>;
  onChangeLanguage: (lang: Language) => void;
  onStartDrill: (lesson: Lesson) => void;
  onClearWeakStats: () => void;
}

export const WeakKeysScreen: React.FC<WeakKeysScreenProps> = ({
  language,
  keyStats,
  onChangeLanguage,
  onStartDrill,
  onClearWeakStats,
}) => {
  const rankedKeys = useMemo(() => {
    return Object.values(keyStats)
      .filter((stat) => stat.language === language && stat.hits + stat.misses > 0)
      .map((stat) => {
        const total = stat.hits + stat.misses;
        const accuracy = Math.round((stat.hits / total) * 100);
        const errorRate = stat.misses / total;
        return { ...stat, total, accuracy, errorRate };
      })
      .sort((a, b) => {
        if (b.misses !== a.misses) return b.misses - a.misses;
        return a.accuracy - b.accuracy;
      });
  }, [keyStats, language]);

  const weakOnly = rankedKeys.filter((k) => k.misses > 0);
  const topWeakChars = (weakOnly.length > 0 ? weakOnly : rankedKeys).slice(0, 6).map((k) => k.key);

  const handleLaunchDrill = (customKeys?: string[]) => {
    const keys = customKeys && customKeys.length > 0 ? customKeys : topWeakChars;
    const fallback = language === 'ur' ? ['ک', 'ت', 'ا', 'ق', 'ر', 'م'] : ['e', 'r', 't', 's', 'a', 'n'];
    const lesson = buildWeakKeyLesson(keys.length > 0 ? keys : fallback, language);
    onStartDrill(lesson);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 space-y-6 screen-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Weak-Key Practice
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Every mistake is tracked locally per key to build targeted accuracy drills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('ur')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                language === 'ur'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              اردو Urdu
            </button>
          </div>
          {rankedKeys.length > 0 && (
            <button
              type="button"
              onClick={onClearWeakStats}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset stats</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Action Summary */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Target className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span>Personal Practice Generator</span>
          </div>
          {weakOnly.length > 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Your top missed keys in {language === 'en' ? 'English' : 'Urdu'} are{' '}
              <strong
                className={`text-slate-900 dark:text-white ${
                  language === 'ur' ? 'font-urdu text-base' : 'font-mono-num'
                }`}
              >
                {topWeakChars.join('  ')}
              </strong>
              . Launch a custom tutor drill tailored strictly to these keys.
            </p>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {rankedKeys.length > 0
                ? 'No missed keys recorded yet — impressive accuracy! Practice a general refresh drill or continue chapters.'
                : 'Complete a lesson or speed test to populate your personal key-error report. You can also launch a starter accuracy drill below.'}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleLaunchDrill()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Start weak-key drill</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Key Breakdown Grid */}
      {rankedKeys.length === 0 ? (
        <div className="bg-white dark:bg-[#111B2E] border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center space-y-2">
          <div className="text-base font-medium text-slate-800 dark:text-slate-200">
            No {language === 'en' ? 'English' : 'Urdu'} key data yet
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Every keystroke in the Tutor or Speed Test updates your personal accuracy chart automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {rankedKeys.slice(0, 18).map((stat) => {
            const isWeak = stat.accuracy < 90 && stat.misses > 0;
            return (
              <button
                key={`${stat.language}-${stat.key}`}
                type="button"
                onClick={() => handleLaunchDrill([stat.key, ...topWeakChars.filter((c) => c !== stat.key)])}
                className={`text-center bg-white dark:bg-[#111B2E] border rounded-2xl p-4 flex flex-col items-center gap-2 transition-colors cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 ${
                  isWeak
                    ? 'border-red-200 dark:border-red-900/70'
                    : 'border-slate-200 dark:border-[#1E2E4A]'
                }`}
              >
                <div
                  className={`text-2xl font-semibold ${
                    language === 'ur' ? 'font-urdu leading-none py-1' : 'font-mono-num'
                  } text-slate-900 dark:text-white`}
                >
                  {stat.key}
                </div>
                <ProgressRing
                  value={stat.accuracy}
                  size={52}
                  strokeWidth={4}
                  colorClass={
                    isWeak
                      ? 'stroke-red-600 dark:stroke-red-400'
                      : 'stroke-blue-700 dark:stroke-blue-400'
                  }
                />
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {stat.misses} miss{stat.misses === 1 ? '' : 'es'} / {stat.total}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
