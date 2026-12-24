import React from 'react';
import { FINGER_NAMES, isShiftRequiredForHand, findKeyForChar } from '../data/keyboard';
import { FingerId, Language } from '../types';

interface HandsGuideProps {
  nextChar: string;
  language: Language;
}

interface FingerShape {
  id: FingerId;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  label: string;
}

const LEFT_FINGERS: FingerShape[] = [
  { id: 'left-pinky', x: 24, y: 34, w: 18, h: 48, rotate: -10, label: 'P' },
  { id: 'left-ring', x: 46, y: 16, w: 20, h: 62, rotate: -4, label: 'R' },
  { id: 'left-middle', x: 70, y: 8, w: 21, h: 70, rotate: 0, label: 'M' },
  { id: 'left-index', x: 95, y: 18, w: 20, h: 60, rotate: 4, label: 'I' },
  { id: 'thumb', x: 120, y: 58, w: 24, h: 42, rotate: 24, label: 'T' },
];

const RIGHT_FINGERS: FingerShape[] = [
  { id: 'thumb', x: 16, y: 58, w: 24, h: 42, rotate: -24, label: 'T' },
  { id: 'right-index', x: 45, y: 18, w: 20, h: 60, rotate: -4, label: 'I' },
  { id: 'right-middle', x: 69, y: 8, w: 21, h: 70, rotate: 0, label: 'M' },
  { id: 'right-ring', x: 94, y: 16, w: 20, h: 62, rotate: 4, label: 'R' },
  { id: 'right-pinky', x: 118, y: 34, w: 18, h: 48, rotate: 10, label: 'P' },
];

function renderHand(
  side: 'left' | 'right',
  fingers: FingerShape[],
  activeFinger: FingerId | null,
  shiftFinger: FingerId | null
) {
  return (
    <svg
      viewBox="0 0 160 120"
      className="w-28 sm:w-36 h-[84px] sm:h-[96px] select-none"
      role="img"
      aria-label={`${side === 'left' ? 'Left' : 'Right'} hand finger guide`}
    >
      {/* Palm base — refined minimalist line geometry */}
      <path
        d={
          side === 'left'
            ? 'M 28 74 C 24 98, 42 114, 72 114 L 96 114 C 118 114, 128 96, 124 74 L 116 64 L 38 64 Z'
            : 'M 36 74 C 32 96, 42 114, 64 114 L 88 114 C 118 114, 136 98, 132 74 L 122 64 L 44 64 Z'
        }
        className="fill-slate-50 dark:fill-[#142036] stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="1.5"
      />
      {fingers.map((f) => {
        const isPrimary = f.id === activeFinger;
        const isShift =
          shiftFinger === f.id &&
          ((side === 'left' && f.id === 'left-pinky') ||
            (side === 'right' && f.id === 'right-pinky'));
        const isHighlighted = isPrimary || isShift;
        const cx = f.x + f.w / 2;
        const cy = f.y + f.h / 2;

        return (
          <g
            key={`${side}-${f.id}`}
            transform={f.rotate ? `rotate(${f.rotate} ${cx} ${cy})` : undefined}
          >
            <rect
              x={f.x}
              y={f.y}
              width={f.w}
              height={f.h}
              rx={f.w / 2}
              className={`transition-colors duration-150 ${
                isPrimary
                  ? 'fill-blue-700 dark:fill-blue-500 stroke-blue-800 dark:stroke-blue-300'
                  : isShift
                    ? 'fill-sky-600 dark:fill-sky-500 stroke-sky-700 dark:stroke-sky-300'
                    : 'fill-white dark:fill-[#1A2942] stroke-slate-300 dark:stroke-slate-600'
              }`}
              strokeWidth={isHighlighted ? 1.8 : 1.3}
            />
            {/* Fingernail subtle accent */}
            <rect
              x={f.x + f.w * 0.24}
              y={f.y + 4}
              width={f.w * 0.52}
              height={Math.min(10, f.h * 0.2)}
              rx={3}
              className={
                isHighlighted
                  ? 'fill-blue-200/75 dark:fill-blue-200/60'
                  : 'fill-slate-100 dark:fill-slate-700/70'
              }
            />
          </g>
        );
      })}
    </svg>
  );
}

export const HandsGuide: React.FC<HandsGuideProps> = ({ nextChar, language }) => {
  const target = findKeyForChar(nextChar, language);
  const activeFinger = target?.keyDef.finger ?? null;
  const shiftSide = target?.needsShift ? isShiftRequiredForHand(target.keyDef) : null;
  const shiftFinger: FingerId | null =
    shiftSide === 'ShiftLeft' ? 'left-pinky' : shiftSide === 'ShiftRight' ? 'right-pinky' : null;

  const fingerLabel = activeFinger ? FINGER_NAMES[activeFinger] : 'Home row rest';
  const shiftText =
    shiftFinger && target
      ? ` + hold ${FINGER_NAMES[shiftFinger]} (Shift)`
      : '';

  const keyDisplay = nextChar === ' ' ? 'Space' : nextChar || '—';

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl px-4 py-2.5">
      <div className="hidden sm:flex items-center">
        {renderHand('left', LEFT_FINGERS, activeFinger, shiftFinger)}
      </div>

      <div className="text-center space-y-1 min-w-0">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Next finger guidance
        </div>
        <div className="text-sm sm:text-base font-semibold text-blue-700 dark:text-blue-300">
          {fingerLabel}
          {shiftText && (
            <span className="font-normal text-slate-600 dark:text-slate-300">{shiftText}</span>
          )}
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center gap-2">
          <span>
            Press:{' '}
            <strong
              className={`font-semibold text-slate-900 dark:text-white ${
                language === 'ur' && keyDisplay !== 'Space' ? 'font-urdu text-sm' : 'font-mono-num'
              }`}
            >
              {keyDisplay}
            </strong>
          </span>
          {language === 'ur' && target && keyDisplay !== 'Space' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">QWERTY: {target.physicalKeyLabel}</span>
            </>
          )}
        </div>
      </div>

      {/* Compact dual hands on mobile */}
      <div className="flex sm:hidden items-center justify-center gap-2">
        {renderHand('left', LEFT_FINGERS, activeFinger, shiftFinger)}
        {renderHand('right', RIGHT_FINGERS, activeFinger, shiftFinger)}
      </div>

      <div className="hidden sm:flex items-center">
        {renderHand('right', RIGHT_FINGERS, activeFinger, shiftFinger)}
      </div>
    </div>
  );
};
