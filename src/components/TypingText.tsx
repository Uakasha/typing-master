import React from 'react';
import { Language } from '../types';

interface TypingTextProps {
  text: string;
  typed: string;
  language: Language;
  className?: string;
  size?: 'md' | 'lg';
}

/**
 * Clean DEFAULT typing passage renderer.
 * Intentionally plain, high-contrast, unadorned typography with only
 * subtle color change for correct, incorrect, and current characters.
 */
export const TypingText: React.FC<TypingTextProps> = ({
  text,
  typed,
  language,
  className = '',
  size = 'lg',
}) => {
  const isUrdu = language === 'ur';
  const chars = Array.from(text);
  const typedChars = Array.from(typed);

  const sizeClass = isUrdu
    ? size === 'lg'
      ? 'text-[1.75rem] md:text-[2.1rem] leading-[2.25] tracking-normal'
      : 'text-[1.45rem] md:text-[1.7rem] leading-[2.1] tracking-normal'
    : size === 'lg'
      ? 'text-[1.35rem] md:text-[1.6rem] leading-[1.95]'
      : 'text-[1.15rem] md:text-[1.3rem] leading-[1.85]';

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`select-none break-words whitespace-pre-wrap ${
        isUrdu ? 'font-urdu text-right' : 'font-typing-default text-left'
      } ${sizeClass} ${className}`}
      aria-label="Practice typing passage"
    >
      {chars.map((char, idx) => {
        const isCurrent = idx === typedChars.length;
        const isTyped = idx < typedChars.length;
        const isCorrect = isTyped && typedChars[idx] === char;
        const isIncorrect = isTyped && typedChars[idx] !== char;

        let colorClass = 'text-slate-800 dark:text-slate-200';
        if (isCorrect) {
          colorClass = 'text-blue-700 dark:text-blue-300';
        } else if (isIncorrect) {
          colorClass =
            char === ' '
              ? 'bg-red-200/80 dark:bg-red-900/60 text-red-800 dark:text-red-200 rounded-[2px]'
              : 'text-red-600 dark:text-red-400 underline decoration-red-500 decoration-2 underline-offset-4 bg-red-50/90 dark:bg-red-950/50 rounded-[2px]';
        } else if (isCurrent) {
          colorClass =
            'text-slate-950 dark:text-white bg-blue-100/90 dark:bg-blue-900/60 rounded-[2px] border-b-2 border-blue-700 dark:border-blue-400';
        }

        // Preserve visible space width for current/incorrect spaces
        const displayChar = char === ' ' ? (isCurrent || isIncorrect ? '\u00A0' : ' ') : char;

        return (
          <span key={idx} className={`transition-colors duration-75 ${colorClass}`}>
            {displayChar}
          </span>
        );
      })}
    </div>
  );
};
