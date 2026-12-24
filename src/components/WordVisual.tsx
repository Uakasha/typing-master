import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Clock,
  Coffee,
  Compass,
  Droplets,
  Feather,
  Globe,
  Hash,
  Home,
  Keyboard,
  Mountain,
  Sun,
} from 'lucide-react';
import { Language } from '../types';
import { resolveWordVisual, WordIconKind } from '../utils/wordMedia';

interface WordVisualProps {
  word: string;
  language: Language;
  meaning?: string;
}

function renderIcon(kind: WordIconKind) {
  const cls = 'w-6 h-6 text-blue-700 dark:text-blue-300 stroke-[1.6]';
  switch (kind) {
    case 'book':
      return <BookOpen className={cls} />;
    case 'time':
      return <Clock className={cls} />;
    case 'tea':
      return <Coffee className={cls} />;
    case 'mountain':
      return <Mountain className={cls} />;
    case 'keyboard':
      return <Keyboard className={cls} />;
    case 'feather':
      return <Feather className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
    case 'sun':
      return <Sun className={cls} />;
    case 'droplet':
      return <Droplets className={cls} />;
    case 'home':
      return <Home className={cls} />;
    case 'hash':
      return <Hash className={cls} />;
    default:
      return <Globe className={cls} />;
  }
}

export const WordVisual: React.FC<WordVisualProps> = ({ word, language, meaning }) => {
  const visual = resolveWordVisual(word, meaning);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [visual.image]);

  const cleanWord = word.trim() || (language === 'ur' ? 'تیار' : 'ready');
  const showPhoto = Boolean(visual.image) && !imgFailed;

  return (
    <div className="flex items-center gap-3.5 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl p-2.5 pr-4">
      <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-blue-50 to-slate-100 dark:from-[#162540] dark:to-[#0F172A] border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center">
        {showPhoto ? (
          <img
            src={visual.image}
            alt={cleanWord}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full">
            {renderIcon(visual.icon)}
          </div>
        )}
      </div>

      <div className="min-w-0">
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Current word
        </div>
        <div
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className={`text-lg font-semibold text-slate-900 dark:text-white truncate ${
            language === 'ur' ? 'font-urdu leading-snug' : 'font-display'
          }`}
        >
          {cleanWord}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {visual.caption}
        </div>
      </div>
    </div>
  );
};
