import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, RotateCcw, Timer } from 'lucide-react';
import { SPEED_TEST_PASSAGES } from '../data/lessons';
import { mapPhoneticEnglishToUrdu } from '../data/keyboard';
import { soundEngine } from '../utils/audio';
import { Language } from '../types';
import { TypingText } from '../components/TypingText';
import { ProgressRing } from '../components/ProgressRing';

interface SpeedTestScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onKeyAttempt: (language: Language, expectedChar: string, isCorrect: boolean) => void;
  onRecordResult: (result: {
    language: Language;
    wpm: number;
    kpm: number;
    accuracy: number;
    durationSec: number;
    errors: number;
  }) => void;
  onOpenCertificate: (stats: { wpm: number; accuracy: number; language: Language }) => void;
}

export const SpeedTestScreen: React.FC<SpeedTestScreenProps> = ({
  language,
  onChangeLanguage,
  onKeyAttempt,
  onRecordResult,
  onOpenCertificate,
}) => {
  const [duration, setDuration] = useState<30 | 60>(60);
  const [passageIndex, setPassageIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [errors, setErrors] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const recordedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  const passagePool = SPEED_TEST_PASSAGES[language];
  const passage = passagePool[passageIndex % passagePool.length];
  const targetChars = useMemo(() => Array.from(passage), [passage]);

  const resetTest = (nextDuration = duration, nextPassageIdx = passageIndex) => {
    setDuration(nextDuration);
    setPassageIndex(nextPassageIdx);
    setTyped('');
    setTimeLeft(nextDuration);
    setStarted(false);
    setFinished(false);
    setTotalKeystrokes(0);
    setErrors(0);
    recordedRef.current = false;
    startTimeRef.current = null;
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  useEffect(() => {
    resetTest(duration, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const finalize = (finalTyped: string, finalErrors: number, finalKeys: number, elapsedSec: number) => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    setFinished(true);
    setStarted(false);
    soundEngine.playSuccess();

    const safeSec = Math.max(1, elapsedSec);
    const correctChars = Array.from(finalTyped).filter((ch, i) => ch === targetChars[i]).length;
    const wpm = Math.max(0, Math.round((correctChars / 5) / (safeSec / 60)));
    const kpm = Math.max(0, Math.round(finalKeys / (safeSec / 60)));
    const accuracy =
      finalKeys > 0 ? Math.max(0, Math.round(((finalKeys - finalErrors) / finalKeys) * 100)) : 100;

    onRecordResult({
      language,
      wpm,
      kpm,
      accuracy,
      durationSec: Math.round(safeSec),
      errors: finalErrors,
    });
  };

  const liveRef = useRef({ typed: '', errors: 0, totalKeystrokes: 0 });
  liveRef.current = { typed, errors, totalKeystrokes };

  useEffect(() => {
    if (!started || finished) return;
    const id = window.setInterval(() => {
      const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
      const remain = Math.max(0, duration - Math.floor(elapsed));
      setTimeLeft(remain);
      if (remain <= 0) {
        const snap = liveRef.current;
        finalize(snap.typed, snap.errors, snap.totalKeystrokes, duration);
      }
    }, 200);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, finished, duration]);

  const commitChar = (incoming: string) => {
    if (finished) return;
    if (!started) {
      setStarted(true);
      startTimeRef.current = Date.now();
    }
    const idx = Array.from(typed).length;
    if (idx >= targetChars.length) return;

    const expected = targetChars[idx];
    const isCorrect = incoming === expected;
    const nextKeys = totalKeystrokes + 1;
    const nextErrors = isCorrect ? errors : errors + 1;
    const nextTyped = typed + incoming;

    setTotalKeystrokes(nextKeys);
    setErrors(nextErrors);
    setTyped(nextTyped);
    onKeyAttempt(language, expected, isCorrect);

    if (isCorrect) {
      soundEngine.playKeyClick(incoming === ' ');
    } else {
      soundEngine.playError();
    }

    if (Array.from(nextTyped).length >= targetChars.length) {
      const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 1;
      finalize(nextTyped, nextErrors, nextKeys, elapsed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (finished) return;
      const arr = Array.from(typed);
      if (arr.length > 0) {
        soundEngine.playKeyClick(true);
        setTyped(arr.slice(0, -1).join(''));
      }
      return;
    }
    if (e.key === 'Escape') {
      resetTest(duration, passageIndex);
      return;
    }
    if (e.key.length === 1) {
      e.preventDefault();
      let charToCommit = e.key;
      if (language === 'ur') {
        const expected = targetChars[Array.from(typed).length];
        if (/^[a-zA-Z;,.'"\[\]\\/`\-=<>?]$/.test(e.key) && expected !== e.key) {
          const mapped = mapPhoneticEnglishToUrdu(e.key);
          if (mapped) charToCommit = mapped;
        }
      }
      commitChar(charToCommit);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    for (const ch of Array.from(val)) {
      commitChar(ch);
    }
    e.target.value = '';
  };

  const elapsedSec = started && startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : duration - timeLeft;
  const effectiveSec = finished ? Math.max(1, duration - timeLeft || duration) : Math.max(1, elapsedSec);
  const correctChars = Array.from(typed).filter((ch, i) => ch === targetChars[i]).length;
  const liveWpm = started || finished ? Math.round((correctChars / 5) / (effectiveSec / 60)) : 0;
  const liveKpm = started || finished ? Math.round(totalKeystrokes / (effectiveSec / 60)) : 0;
  const liveAccuracy =
    totalKeystrokes > 0 ? Math.max(0, Math.round(((totalKeystrokes - errors) / totalKeystrokes) * 100)) : 100;

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 space-y-6 screen-enter">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Speed Test
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Measure true typing speed and accuracy against a crisp 30s or 60s countdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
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
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                language === 'ur'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              اردو
            </button>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl">
            {([30, 60] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => resetTest(sec, passageIndex)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors tabular-nums cursor-pointer ${
                  duration === sec
                    ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => resetTest(duration, passageIndex + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#192742] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New text</span>
          </button>
        </div>
      </div>

      {/* Live gauges */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/70 flex items-center justify-center text-blue-700 dark:text-blue-300 shrink-0">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Time left</div>
            <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white">
              {timeLeft}s
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Live speed</div>
          <div className="text-2xl font-mono-num font-semibold text-blue-700 dark:text-blue-300">
            {liveWpm} <span className="text-xs font-normal text-slate-500">WPM</span>
          </div>
        </div>

        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Keystrokes/min</div>
          <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white">
            {liveKpm}
          </div>
        </div>

        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
          <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white">
            {liveAccuracy}%
          </div>
        </div>
      </div>

      {/* Passage / Results */}
      {!finished ? (
        <div
          onClick={() => inputRef.current?.focus()}
          className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-6 sm:p-8 space-y-5 cursor-text"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {started
                ? 'Timer running — focus on clean, even typing'
                : 'Timer begins automatically on your first keystroke'}
            </span>
            <span className="font-mono-num">
              {Array.from(typed).length}/{targetChars.length} chars
            </span>
          </div>

          <TypingText text={passage} typed={typed} language={language} size="lg" />

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="relative bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-xl px-4 py-3 min-h-[48px] flex items-center">
              <div
                dir={language === 'ur' ? 'rtl' : 'ltr'}
                className={`flex-1 truncate text-base text-slate-900 dark:text-slate-100 ${
                  language === 'ur' ? 'font-urdu text-right text-lg' : 'font-typing-default'
                }`}
              >
                {typed ? (
                  <span>{typed.slice(-60)}</span>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">
                    {language === 'ur' ? 'یہاں ٹائپنگ شروع کریں…' : 'Click here and start typing…'}
                  </span>
                )}
              </div>
              <input
                ref={inputRef}
                type="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                onKeyDown={handleKeyDown}
                onChange={handleInputChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                aria-label="Speed test input"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#111B2E] border border-blue-200 dark:border-blue-800 rounded-2xl p-8 text-center space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-semibold text-slate-900 dark:text-white">
              Speed test complete
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Result saved to your local progress history.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8">
            <ProgressRing
              value={Math.min(100, Math.round((liveWpm / 80) * 100))}
              size={92}
              strokeWidth={7}
              displayValue={`${liveWpm}`}
              label="Net WPM"
              sublabel="Words / min"
            />
            <ProgressRing
              value={liveAccuracy}
              size={92}
              strokeWidth={7}
              label="Accuracy"
              sublabel={`${errors} errors`}
              colorClass={liveAccuracy >= 95 ? 'stroke-blue-700 dark:stroke-blue-400' : 'stroke-sky-600'}
            />
            <ProgressRing
              value={Math.min(100, Math.round((liveKpm / 400) * 100))}
              size={92}
              strokeWidth={7}
              displayValue={`${liveKpm}`}
              label="KPM"
              sublabel="Keys / min"
              colorClass="stroke-indigo-600 dark:stroke-indigo-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => resetTest(duration, passageIndex + 1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Take another test</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenCertificate({ wpm: liveWpm, accuracy: liveAccuracy, language })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Download certificate</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
