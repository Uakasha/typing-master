import React from 'react';
import { ArrowRight, CheckCircle2, Target } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { Language, Lesson, LessonProgress } from '../types';
import { ProgressRing } from '../components/ProgressRing';

interface LessonsScreenProps {
  language: Language;
  lessonProgress: Record<string, LessonProgress>;
  onChangeLanguage: (lang: Language) => void;
  onStartLesson: (lesson: Lesson) => void;
  onOpenWeakKeys: () => void;
}

export const LessonsScreen: React.FC<LessonsScreenProps> = ({
  language,
  lessonProgress,
  onChangeLanguage,
  onStartLesson,
  onOpenWeakKeys,
}) => {
  const filtered = LESSONS.filter((l) => l.language === language);
  const completedCount = filtered.filter((l) => lessonProgress[l.id]?.completed).length;
  const totalCompletionPct = Math.round((completedCount / filtered.length) * 100);

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 space-y-6 screen-enter">
      {/* Header row with segmented language switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Structured Lessons
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            16 progressive chapters across English and Urdu · {completedCount} of {filtered.length} completed in{' '}
            {language === 'en' ? 'English' : 'Urdu'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl"
            role="tablist"
            aria-label="Choose lesson language"
          >
            <button
              type="button"
              role="tab"
              aria-selected={language === 'en'}
              onClick={() => onChangeLanguage('en')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              English (8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={language === 'ur'}
              onClick={() => onChangeLanguage('ur')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === 'ur'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              اردو Urdu (8)
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenWeakKeys}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium rounded-xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-700 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Target className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span>Weak Keys</span>
          </button>
        </div>
      </div>

      {/* Course progress summary strip */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing value={totalCompletionPct} size={60} strokeWidth={5} />
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {language === 'en' ? 'English Curriculum' : 'Urdu Curriculum (Phonetic RTL)'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'en'
                ? 'Home row, top row, bottom row, words, sentences, numbers, punctuation, and speed drills.'
                : 'Type using your OS Urdu keyboard, standard English phonetic keys, or on-screen Urdu keys.'}
            </div>
          </div>
        </div>
        <div className="text-right tabular-nums text-xs text-slate-500 dark:text-slate-400">
          <span className="text-lg font-mono-num font-semibold text-slate-900 dark:text-white">
            {completedCount}/{filtered.length}
          </span>{' '}
          chapters mastered
        </div>
      </div>

      {/* Chapter grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((lesson) => {
          const prog = lessonProgress[lesson.id];
          const percent = prog?.completed ? 100 : prog?.completionPercent ?? 0;

          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onStartLesson(lesson)}
              className="group text-left bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] hover:border-blue-400 dark:hover:border-blue-500 rounded-2xl p-5 flex items-center gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="shrink-0">
                <ProgressRing
                  value={percent}
                  size={62}
                  strokeWidth={5}
                  displayValue={prog?.completed ? '100%' : `${percent}%`}
                  colorClass={
                    prog?.completed
                      ? 'stroke-blue-700 dark:stroke-blue-400'
                      : 'stroke-sky-600 dark:stroke-sky-500'
                  }
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums font-medium text-blue-700 dark:text-blue-300">
                    Chapter {lesson.chapterNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.difficulty}</span>
                  {prog?.completed && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                  )}
                </div>

                <h2
                  dir={language === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate ${
                    language === 'ur' ? 'font-urdu text-right leading-snug' : 'font-display'
                  }`}
                >
                  {lesson.title}
                </h2>

                <p
                  dir={language === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-xs text-slate-500 dark:text-slate-400 line-clamp-1 ${
                    language === 'ur' ? 'font-urdu text-right' : ''
                  }`}
                >
                  {lesson.subtitle}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <div className="flex items-center gap-2">
                    <span>Goal {lesson.targetWpm} WPM</span>
                    {prog && prog.bestWpm > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-700 dark:text-slate-200 font-medium">
                          Best {prog.bestWpm} WPM / {prog.bestAccuracy}%
                        </span>
                      </>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-300 group-hover:translate-x-0.5 transition-transform">
                    <span>{prog?.completed ? 'Review' : 'Start'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
