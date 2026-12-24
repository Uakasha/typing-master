import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Hand,
  RotateCcw,
} from 'lucide-react';
import { KeyDefinition, Language, Lesson } from '../types';
import { findKeyForChar, mapPhoneticEnglishToUrdu } from '../data/keyboard';
import { soundEngine } from '../utils/audio';
import { ProgressRing } from '../components/ProgressRing';
import { TypingText } from '../components/TypingText';
import { WordVisual } from '../components/WordVisual';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { HandsGuide } from '../components/HandsGuide';

interface TutorScreenProps {
  lesson: Lesson;
  nextLesson: Lesson | null;
  showKeyboard: boolean;
  showHands: boolean;
  onToggleKeyboard: () => void;
  onToggleHands: () => void;
  onBack: () => void;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenCertificate: (stats: { wpm: number; accuracy: number; language: Language }) => void;
  onKeyAttempt: (language: Language, expectedChar: string, isCorrect: boolean) => void;
  onComplete: (result: {
    lesson: Lesson;
    wpm: number;
    kpm: number;
    accuracy: number;
    durationSec: number;
    errors: number;
  }) => void;
}

export const TutorScreen: React.FC<TutorScreenProps> = ({
  lesson,
  nextLesson,
  showKeyboard,
  showHands,
  onToggleKeyboard,
  onToggleHands,
  onBack,
  onSelectLesson,
  onOpenCertificate,
  onKeyAttempt,
  onComplete,
}) => {
  const targetChars = useMemo(() => Array.from(lesson.text), [lesson.text]);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [activeKeyCode, setActiveKeyCode] = useState<string | null>(null);
  const [errorKeyCode, setErrorKeyCode] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const keyTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  // Reset state whenever the active lesson changes
  useEffect(() => {
    setTyped('');
    setStartedAt(null);
    setElapsedSec(0);
    setTotalKeystrokes(0);
    setErrorCount(0);
    setActiveKeyCode(null);
    setErrorKeyCode(null);
    setIsCompleted(false);
    finishedRef.current = false;
    inputRef.current?.focus();
  }, [lesson.id]);

  // Live timer tick
  useEffect(() => {
    if (!startedAt || isCompleted) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.max(1, (Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [startedAt, isCompleted]);

  const flashKey = (code: string | null, isErr: boolean) => {
    if (!code) return;
    if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
    if (isErr) {
      setErrorKeyCode(code);
      setActiveKeyCode(null);
    } else {
      setActiveKeyCode(code);
      setErrorKeyCode(null);
    }
    keyTimerRef.current = window.setTimeout(() => {
      setActiveKeyCode(null);
      setErrorKeyCode(null);
    }, 150);
  };

  const handleRestart = () => {
    setTyped('');
    setStartedAt(null);
    setElapsedSec(0);
    setTotalKeystrokes(0);
    setErrorCount(0);
    setActiveKeyCode(null);
    setErrorKeyCode(null);
    setIsCompleted(false);
    finishedRef.current = false;
    inputRef.current?.focus();
  };

  const commitCharacter = (incomingChar: string, explicitKeyCode?: string) => {
    if (finishedRef.current) return;
    const typedChars = Array.from(typed);
    const idx = typedChars.length;
    if (idx >= targetChars.length) return;

    const now = Date.now();
    const effectiveStart = startedAt ?? now;
    if (!startedAt) {
      setStartedAt(now);
    }

    const expected = targetChars[idx];
    const isCorrect = incomingChar === expected;
    const keyInfo = findKeyForChar(incomingChar, lesson.language);
    const keyCode = explicitKeyCode ?? keyInfo?.keyDef.code ?? null;

    setTotalKeystrokes((prev) => prev + 1);
    onKeyAttempt(lesson.language, expected, isCorrect);

    const nextTyped = typed + incomingChar;
    setTyped(nextTyped);

    if (isCorrect) {
      if (incomingChar === ' ') {
        soundEngine.playWordComplete();
      } else {
        soundEngine.playKeyClick(false);
      }
      flashKey(keyCode, false);
    } else {
      setErrorCount((prev) => prev + 1);
      soundEngine.playError();
      flashKey(keyCode, true);
    }

    const nextLen = Array.from(nextTyped).length;
    if (nextLen >= targetChars.length && !finishedRef.current) {
      finishedRef.current = true;
      const finalSec = Math.max(1, (Date.now() - effectiveStart) / 1000);
      setElapsedSec(finalSec);
      setIsCompleted(true);
      soundEngine.playSuccess();

      const nextErrors = isCorrect ? errorCount : errorCount + 1;
      const nextTotal = totalKeystrokes + 1;
      const correctChars = Array.from(nextTyped).filter((c, i) => c === targetChars[i]).length;
      const accuracy = nextTotal > 0 ? Math.max(0, Math.round(((nextTotal - nextErrors) / nextTotal) * 100)) : 100;
      const wpm = Math.max(0, Math.round((correctChars / 5) / (finalSec / 60)));
      const kpm = Math.max(0, Math.round(nextTotal / (finalSec / 60)));

      onComplete({
        lesson,
        wpm,
        kpm,
        accuracy,
        durationSec: Math.round(finalSec),
        errors: nextErrors,
      });
    }
  };

  const handleBackspace = () => {
    if (finishedRef.current) return;
    const arr = Array.from(typed);
    if (arr.length === 0) return;
    soundEngine.playKeyClick(true);
    setTyped(arr.slice(0, -1).join(''));
    flashKey('Backspace', false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
      return;
    }

    if (e.key === 'Tab' || e.key === 'Enter' || e.key === 'Escape') {
      if (e.key === 'Escape') handleRestart();
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      let charToCommit = e.key;
      if (lesson.language === 'ur') {
        const expected = targetChars[Array.from(typed).length];
        // Allow direct Urdu Unicode OR seamless phonetic QWERTY mapping when user types English keys
        const isAsciiLetter = /^[a-zA-Z;,.'"\[\]\\/`\-=<>?]$/.test(e.key);
        if (isAsciiLetter && expected !== e.key) {
          const mapped = mapPhoneticEnglishToUrdu(e.key);
          if (mapped) charToCommit = mapped;
        }
      }
      commitCharacter(charToCommit, e.code);
    }
  };

  // Fallback for mobile virtual keyboard / IME composition input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    const added = Array.from(val);
    for (const ch of added) {
      commitCharacter(ch);
    }
    e.target.value = '';
  };

  const handleVirtualKeyPress = (char: string, keyDef: KeyDefinition) => {
    inputRef.current?.focus();
    if (char === 'Backspace') {
      handleBackspace();
      return;
    }
    if (char === 'Enter') return;
    commitCharacter(char, keyDef.code);
  };

  const typedChars = Array.from(typed);
  const currentIndex = typedChars.length;
  const nextChar = currentIndex < targetChars.length ? targetChars[currentIndex] : '';

  // Compute current word cleanly for WordVisual
  const { currentWord, currentWordMeaning } = useMemo(() => {
    if (!targetChars.length) return { currentWord: '', currentWordMeaning: undefined };
    const safeIdx = Math.min(currentIndex, targetChars.length - 1);
    let start = safeIdx;
    while (start > 0 && targetChars[start - 1] !== ' ') start--;
    let end = safeIdx;
    while (end < targetChars.length && targetChars[end] !== ' ') end++;
    const word = targetChars.slice(start, end).join('').trim();
    const cleaned = word.replace(/[.,;:!?'"()\-—،۔؟؛]/g, '');
    const meaning = lesson.wordMeanings?.[cleaned] ?? lesson.wordMeanings?.[word];
    return { currentWord: word || 'space', currentWordMeaning: meaning };
  }, [currentIndex, targetChars, lesson.wordMeanings]);

  // Live metrics
  const correctChars = typedChars.filter((c, i) => c === targetChars[i]).length;
  const progressPercent = targetChars.length > 0 ? Math.round((currentIndex / targetChars.length) * 100) : 0;
  const accuracy =
    totalKeystrokes > 0
      ? Math.max(0, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100))
      : 100;
  const minutes = elapsedSec > 0 ? elapsedSec / 60 : 0;
  const wpm = minutes > 0.01 ? Math.round((correctChars / 5) / minutes) : 0;
  const kpm = minutes > 0.01 ? Math.round(totalKeystrokes / minutes) : 0;

  const formattedTime = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
    Math.floor(elapsedSec % 60)
  ).padStart(2, '0')}`;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-4 space-y-4 screen-enter">
      {/* Compact top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#192742] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div className="min-w-0">
            <h1
              dir={lesson.language === 'ur' ? 'rtl' : 'ltr'}
              className={`text-lg sm:text-xl font-semibold text-slate-900 dark:text-white truncate ${
                lesson.language === 'ur' ? 'font-urdu text-left leading-tight' : 'font-display'
              }`}
            >
              {lesson.chapterNumber > 0 ? `Chapter ${lesson.chapterNumber}: ` : ''}
              {lesson.title}
            </h1>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 whitespace-nowrap overflow-hidden">
              <span>{lesson.language === 'ur' ? 'Urdu (RTL Phonetic)' : 'English (QWERTY)'}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Target {lesson.targetWpm} WPM</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleKeyboard}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              showKeyboard
                ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                : 'bg-white dark:bg-[#111B2E] border-slate-200 dark:border-[#1E2E4A] text-slate-600 dark:text-slate-300'
            }`}
          >
            {showKeyboard ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Keyboard</span>
          </button>
          <button
            type="button"
            onClick={onToggleHands}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              showHands
                ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                : 'bg-white dark:bg-[#111B2E] border-slate-200 dark:border-[#1E2E4A] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Hands</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#192742] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Top HUD: Current word visual + Live circular gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        <div className="lg:col-span-4 flex">
          <div className="w-full">
            <WordVisual word={currentWord} language={lesson.language} meaning={currentWordMeaning} />
          </div>
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl px-4 py-3 flex items-center justify-around gap-3 overflow-x-auto">
          <ProgressRing
            value={progressPercent}
            size={60}
            strokeWidth={5}
            label="Chapter"
            sublabel={`${currentIndex}/${targetChars.length}`}
            colorClass="stroke-blue-700 dark:stroke-blue-400"
          />
          <ProgressRing
            value={accuracy}
            size={60}
            strokeWidth={5}
            label="Accuracy"
            sublabel={`${errorCount} errors`}
            colorClass={
              accuracy >= 95
                ? 'stroke-blue-700 dark:stroke-blue-400'
                : accuracy >= 85
                  ? 'stroke-sky-600 dark:stroke-sky-400'
                  : 'stroke-red-600 dark:stroke-red-400'
            }
          />
          <ProgressRing
            value={Math.min(100, Math.round((wpm / Math.max(1, lesson.targetWpm)) * 100))}
            size={60}
            strokeWidth={5}
            displayValue={`${wpm}`}
            label="WPM"
            sublabel={`Goal ${lesson.targetWpm}`}
            colorClass="stroke-indigo-600 dark:stroke-indigo-400"
          />
          <ProgressRing
            value={Math.min(100, Math.round((kpm / 350) * 100))}
            size={60}
            strokeWidth={5}
            displayValue={`${kpm}`}
            label="KPM"
            sublabel="Keys/min"
            colorClass="stroke-cyan-700 dark:stroke-cyan-400"
          />
          <div className="text-center pl-2 border-l border-slate-200 dark:border-slate-800 shrink-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Timer</div>
            <div className="text-xl font-mono-num font-semibold text-slate-900 dark:text-white mt-0.5">
              {formattedTime}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">mm:ss</div>
          </div>
        </div>
      </div>

      {/* Main Typing Stage (clean DEFAULT mode passage + typed-input box) */}
      {!isCompleted ? (
        <div
          onClick={() => inputRef.current?.focus()}
          className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5 sm:p-7 space-y-5 cursor-text"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {startedAt
                ? 'Keep typing smoothly — plain default view active'
                : lesson.language === 'ur'
                  ? 'Click here and type using Urdu keyboard, English phonetic keys, or on-screen keys'
                  : 'Start typing anywhere on your keyboard or tap the on-screen keys'}
            </span>
            <span className="font-mono-num shrink-0">{progressPercent}%</span>
          </div>

          <TypingText text={lesson.text} typed={typed} language={lesson.language} size="lg" />

          {/* Visible typed-input box showing what user has typed */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            <label
              htmlFor="tutor-typed-input"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Your typed input
            </label>
            <div
              className="relative flex items-center bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus-within:border-blue-600 dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-xl px-4 py-3 min-h-[50px]"
            >
              <div
                dir={lesson.language === 'ur' ? 'rtl' : 'ltr'}
                className={`flex-1 truncate text-base text-slate-900 dark:text-slate-100 ${
                  lesson.language === 'ur' ? 'font-urdu text-right text-lg' : 'font-typing-default'
                }`}
              >
                {typed.length > 0 ? (
                  <>
                    <span>{typed.slice(-56)}</span>
                    <span className="inline-block w-[2px] h-4 bg-blue-700 dark:bg-blue-400 align-middle mx-0.5 caret-blink" />
                  </>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">
                    {lesson.language === 'ur'
                      ? 'یہاں ٹائپنگ شروع کریں…'
                      : 'Typed characters will appear here…'}
                  </span>
                )}
              </div>
              <input
                ref={inputRef}
                id="tutor-typed-input"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                onKeyDown={handleKeyDown}
                onChange={handleInputChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                aria-label="Typing input field"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Completion Summary Card */
        <div className="bg-white dark:bg-[#111B2E] border border-blue-200 dark:border-blue-800/80 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-semibold text-slate-900 dark:text-white">
              Lesson completed
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {wpm >= lesson.targetWpm
                ? `You exceeded the ${lesson.targetWpm} WPM chapter goal.`
                : `Great finish. Repeat to reach the ${lesson.targetWpm} WPM chapter goal.`}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className="bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Speed</div>
              <div className="text-2xl font-mono-num font-semibold text-blue-700 dark:text-blue-300">
                {wpm} <span className="text-xs font-normal text-slate-500">WPM</span>
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
              <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white">
                {accuracy}%
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">KPM</div>
              <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white">
                {kpm}
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time</div>
              <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white">
                {formattedTime}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162238] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1E2E4A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Practice again</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenCertificate({ wpm, accuracy, language: lesson.language })}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Get certificate</span>
            </button>
            {nextLesson && (
              <button
                type="button"
                onClick={() => onSelectLesson(nextLesson)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
              >
                <span>Next chapter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Hands Guide & On-Screen Keyboard */}
      {!isCompleted && showHands && <HandsGuide nextChar={nextChar} language={lesson.language} />}

      {!isCompleted && showKeyboard && (
        <VirtualKeyboard
          language={lesson.language}
          nextChar={nextChar}
          activeKeyCode={activeKeyCode}
          errorKeyCode={errorKeyCode}
          onKeyPress={handleVirtualKeyPress}
          showPhoneticHint
        />
      )}
    </div>
  );
};
