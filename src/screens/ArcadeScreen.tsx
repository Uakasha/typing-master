import React, { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { ARCADE_WORDS } from '../data/lessons';
import { mapPhoneticEnglishToUrdu } from '../data/keyboard';
import { soundEngine } from '../utils/audio';
import { ArcadeHighScores, Language } from '../types';

interface FallingWord {
  id: number;
  text: string;
  x: number; // percentage 8..82
  y: number; // percentage 0..95
  speed: number; // pct per second
}

interface ArcadeScreenProps {
  language: Language;
  highScores: ArcadeHighScores;
  onChangeLanguage: (lang: Language) => void;
  onFinishGame: (language: Language, score: number, wordsCleared: number) => void;
}

type SpeedPreset = 'calm' | 'brisk' | 'fast';

const SPEED_CONFIG: Record<SpeedPreset, { label: string; spawnMs: number; baseSpeed: number }> = {
  calm: { label: 'Relaxed', spawnMs: 2200, baseSpeed: 8.5 },
  brisk: { label: 'Standard', spawnMs: 1700, baseSpeed: 12 },
  fast: { label: 'Rapid', spawnMs: 1250, baseSpeed: 16.5 },
};

export const ArcadeScreen: React.FC<ArcadeScreenProps> = ({
  language,
  highScores,
  onChangeLanguage,
  onFinishGame,
}) => {
  const [preset, setPreset] = useState<SpeedPreset>('brisk');
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'over'>('idle');
  const [words, setWords] = useState<FallingWord[]>([]);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(4);
  const [cleared, setCleared] = useState(0);

  const nextIdRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFrameRef = useRef<number | null>(null);
  const spawnAccumRef = useRef(0);
  const wordsClearedRef = useRef(0);
  const scoreRef = useRef(0);

  const wordsRef = useRef<FallingWord[]>([]);
  const livesRef = useRef(4);
  const statusRef = useRef<'idle' | 'playing' | 'paused' | 'over'>('idle');
  const spawnWordRef = useRef<() => void>(() => {});

  useEffect(() => {
    wordsRef.current = words;
  }, [words]);

  useEffect(() => {
    livesRef.current = lives;
  }, [lives]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const spawnWord = () => {
    const bank = ARCADE_WORDS[language];
    const word = bank[Math.floor(Math.random() * bank.length)];
    const cfg = SPEED_CONFIG[preset];
    const ramp = Math.min(8, wordsClearedRef.current * 0.25);
    const x = 8 + Math.random() * 72;
    const newWord: FallingWord = {
      id: nextIdRef.current++,
      text: word,
      x,
      y: 4,
      speed: cfg.baseSpeed + ramp + Math.random() * 2.5,
    };
    const next = [...wordsRef.current.slice(-9), newWord];
    wordsRef.current = next;
    setWords(next);
  };
  spawnWordRef.current = spawnWord;

  const startGame = () => {
    wordsRef.current = [];
    livesRef.current = 4;
    scoreRef.current = 0;
    wordsClearedRef.current = 0;
    spawnAccumRef.current = 0;
    lastFrameRef.current = null;
    setWords([]);
    setInput('');
    setScore(0);
    setCombo(0);
    setLives(4);
    setCleared(0);
    setStatus('playing');
    statusRef.current = 'playing';
    window.setTimeout(() => {
      spawnWordRef.current();
      inputRef.current?.focus();
    }, 50);
  };

  useEffect(() => {
    wordsRef.current = [];
    setStatus('idle');
    statusRef.current = 'idle';
    setWords([]);
    setInput('');
  }, [language]);

  useEffect(() => {
    if (status !== 'playing') return;

    let rafId = 0;
    const cfg = SPEED_CONFIG[preset];

    const loop = (now: number) => {
      if (statusRef.current !== 'playing') return;
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.08, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      spawnAccumRef.current += dt * 1000;

      if (spawnAccumRef.current >= Math.max(850, cfg.spawnMs - wordsClearedRef.current * 25)) {
        spawnAccumRef.current = 0;
        spawnWordRef.current();
      }

      let missed = 0;
      const surviving: FallingWord[] = [];
      for (const w of wordsRef.current) {
        const nextY = w.y + w.speed * dt;
        if (nextY >= 92) {
          missed++;
        } else {
          surviving.push({ ...w, y: nextY });
        }
      }
      wordsRef.current = surviving;
      setWords(surviving);

      if (missed > 0) {
        soundEngine.playError();
        setCombo(0);
        const updatedLives = Math.max(0, livesRef.current - missed);
        livesRef.current = updatedLives;
        setLives(updatedLives);
        if (updatedLives === 0) {
          statusRef.current = 'over';
          setStatus('over');
          onFinishGame(language, scoreRef.current, wordsClearedRef.current);
          return;
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, preset, language]);

  const evaluateMatch = (candidate: string) => {
    const trimmed = candidate.trim();
    if (!trimmed) return;
    const match = words.find((w) =>
      language === 'en' ? w.text.toLowerCase() === trimmed.toLowerCase() : w.text === trimmed
    );
    if (match) {
      soundEngine.playWordComplete();
      const remaining = wordsRef.current.filter((w) => w.id !== match.id);
      wordsRef.current = remaining;
      setWords(remaining);
      setInput('');
      setCombo((c) => {
        const nextCombo = c + 1;
        const gained = match.text.length * 10 + Math.min(50, nextCombo * 5);
        setScore((s) => {
          const nextScore = s + gained;
          scoreRef.current = nextScore;
          return nextScore;
        });
        return nextCombo;
      });
      setCleared((cnt) => {
        const next = cnt + 1;
        wordsClearedRef.current = next;
        return next;
      });
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status !== 'playing') return;
    if (language === 'ur' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const mapped = mapPhoneticEnglishToUrdu(e.key);
      if (mapped && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        soundEngine.playKeyClick(false);
        const next = input + mapped;
        setInput(next);
        evaluateMatch(next);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);
    if (status === 'playing') {
      soundEngine.playKeyClick(false);
      evaluateMatch(val);
    }
  };

  const bestScore = highScores[language];

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 space-y-5 screen-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Typing Arcade
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Clear descending words before they reach the baseline to build your streak.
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
            {(['calm', 'brisk', 'fast'] as SpeedPreset[]).map((key) => (
              <button
                key={key}
                type="button"
                disabled={status === 'playing'}
                onClick={() => setPreset(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-60 ${
                  preset === key
                    ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {SPEED_CONFIG[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* HUD */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6 tabular-nums">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Score</div>
            <div className="text-xl font-mono-num font-semibold text-blue-700 dark:text-blue-300">
              {score}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Cleared</div>
            <div className="text-xl font-mono-num font-semibold text-slate-900 dark:text-white">
              {cleared}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Combo</div>
            <div className="text-xl font-mono-num font-semibold text-slate-900 dark:text-white">
              {combo}x
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Best</div>
              <div className="text-sm font-mono-num font-semibold text-slate-900 dark:text-white">
                {bestScore}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" aria-label={`${lives} lives remaining`}>
            {[0, 1, 2, 3].map((i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${
                  i < lives
                    ? 'fill-blue-700 text-blue-700 dark:fill-blue-400 dark:text-blue-400'
                    : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>

          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162238] text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          )}
          {status === 'paused' && (
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                lastFrameRef.current = null;
                inputRef.current?.focus();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume</span>
            </button>
          )}
          {(status === 'playing' || status === 'paused') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162238] text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
          )}
        </div>
      </div>

      {/* Playfield */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="relative h-[360px] sm:h-[410px] rounded-2xl overflow-hidden bg-gradient-to-b from-white via-[#F3F7FD] to-[#E6EEF9] dark:from-[#0E1729] dark:via-[#111D33] dark:to-[#162542] border border-slate-200 dark:border-[#1E2E4A] select-none"
      >
        {/* Subtle horizontal cadence guide lines */}
        <div className="absolute inset-x-0 top-1/4 border-t border-dashed border-slate-200/70 dark:border-slate-700/40" />
        <div className="absolute inset-x-0 top-2/4 border-t border-dashed border-slate-200/70 dark:border-slate-700/40" />
        <div className="absolute inset-x-0 bottom-[32px] border-t-2 border-blue-600/35 dark:border-blue-400/40" />

        {words.map((w) => {
          const isPrefixMatch =
            input.length > 0 &&
            (language === 'en'
              ? w.text.toLowerCase().startsWith(input.trim().toLowerCase())
              : w.text.startsWith(input.trim()));

          return (
            <div
              key={w.id}
              style={{
                left: `${w.x}%`,
                top: `${w.y}%`,
                transform: 'translate(-15%, -50%)',
              }}
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className={`absolute px-3.5 py-1.5 rounded-lg border text-sm sm:text-base font-medium transition-colors ${
                language === 'ur' ? 'font-urdu text-lg leading-snug' : 'font-typing-default'
              } ${
                isPrefixMatch
                  ? 'bg-blue-700 text-white border-blue-800 shadow-sm'
                  : 'bg-white dark:bg-[#162238] text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 shadow-sm'
              }`}
            >
              {w.text}
            </div>
          );
        })}

        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/75 dark:bg-[#0B1220]/75 backdrop-blur-[2px] space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-semibold text-slate-900 dark:text-white">
              Ready to race the clock?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
              {language === 'ur'
                ? 'نیچے آنے والے الفاظ غائب کرنے کے لیے انہیں ٹائپ کریں۔ انگریزی فونیٹک کی بورڈ بھی کام کرتا ہے۔'
                : 'Type any falling word to clear it instantly. Matching prefixes highlight in royal blue.'}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Start game</span>
            </button>
          </div>
        )}

        {status === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 dark:bg-[#0B1220]/70 backdrop-blur-[2px] space-y-3">
            <div className="text-xl font-display font-semibold text-slate-900 dark:text-white">Paused</div>
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                lastFrameRef.current = null;
                inputRef.current?.focus();
              }}
              className="px-5 py-2.5 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              Resume game
            </button>
          </div>
        )}

        {status === 'over' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/85 dark:bg-[#0B1220]/85 backdrop-blur-[2px] space-y-4">
            <div className="text-2xl font-display font-semibold text-slate-900 dark:text-white">
              Game over
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              <span>
                Score: <strong className="text-blue-700 dark:text-blue-300">{score}</strong>
              </span>
              <span>
                Words cleared: <strong className="text-slate-900 dark:text-white">{cleared}</strong>
              </span>
              <span>
                Best: <strong className="text-slate-900 dark:text-white">{Math.max(bestScore, score)}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play again</span>
            </button>
          </div>
        )}
      </div>

      {/* Game Input Bar */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-3 flex items-center gap-3">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          disabled={status !== 'playing'}
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={
            status === 'playing'
              ? language === 'ur'
                ? 'لفظ ٹائپ کریں…'
                : 'Type matching falling word…'
              : 'Press Start game to begin typing'
          }
          className={`flex-1 bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none rounded-xl px-4 py-3 text-base text-slate-900 dark:text-white placeholder:text-slate-400 disabled:opacity-60 ${
            language === 'ur' ? 'font-urdu text-right text-lg' : 'font-typing-default'
          }`}
        />
        {input && (
          <button
            type="button"
            onClick={() => {
              setInput('');
              inputRef.current?.focus();
            }}
            className="px-3.5 py-3 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#192742] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};
