import React from 'react';
import {
  FINGER_ZONE_CLASSES,
  findKeyForChar,
  isShiftRequiredForHand,
  KEYBOARD_ROWS,
} from '../data/keyboard';
import { KeyDefinition, Language } from '../types';

interface VirtualKeyboardProps {
  language: Language;
  nextChar: string;
  activeKeyCode: string | null;
  errorKeyCode: string | null;
  onKeyPress: (char: string, keyDef: KeyDefinition) => void;
  showPhoneticHint?: boolean;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  language,
  nextChar,
  activeKeyCode,
  errorKeyCode,
  onKeyPress,
  showPhoneticHint = true,
}) => {
  const target = findKeyForChar(nextChar, language);
  const targetCode = target?.keyDef.code ?? null;
  const shiftCode = target?.needsShift ? isShiftRequiredForHand(target.keyDef) : null;

  const handleVirtualClick = (key: KeyDefinition) => {
    if (key.code === 'Backspace') {
      onKeyPress('Backspace', key);
      return;
    }
    if (key.code === 'Space') {
      onKeyPress(' ', key);
      return;
    }
    if (key.code === 'Enter') {
      onKeyPress('Enter', key);
      return;
    }
    if (key.isSpecial) return;

    const useShift = target?.keyDef.code === key.code && target.needsShift;
    const output =
      language === 'ur'
        ? useShift
          ? key.urduShiftLabel ?? key.urduLabel ?? key.label
          : key.urduLabel ?? key.label
        : useShift
          ? key.shiftLabel ?? key.label.toUpperCase()
          : key.label;
    onKeyPress(output, key);
  };

  return (
    <div
      className="w-full overflow-x-auto pb-1"
      aria-label={language === 'ur' ? 'Urdu phonetic on-screen keyboard' : 'English QWERTY on-screen keyboard'}
    >
      <div className="min-w-[640px] max-w-[920px] mx-auto bg-slate-100/90 dark:bg-[#0E1729] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-2 sm:p-3 space-y-1.5 select-none">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex gap-1 sm:gap-1.5 justify-center">
            {row.map((key) => {
              const isTarget = key.code === targetCode;
              const isShiftTarget = key.code === shiftCode;
              const isActive = key.code === activeKeyCode;
              const isError = key.code === errorKeyCode;
              const zone = FINGER_ZONE_CLASSES[key.finger];

              const showShifted = Boolean(target?.needsShift);
              const primaryLabel =
                language === 'ur' && !key.isSpecial
                  ? showShifted && key.urduShiftLabel
                    ? key.urduShiftLabel
                    : key.urduLabel ?? key.label
                  : showShifted && key.shiftLabel && !key.isSpecial
                    ? key.shiftLabel
                    : key.label;

              const secondaryLabel =
                language === 'ur' && !key.isSpecial && showPhoneticHint
                  ? key.label.toUpperCase()
                  : !key.isSpecial && key.shiftLabel && !showShifted
                    ? key.shiftLabel
                    : null;

              let stateClasses =
                `bg-white dark:bg-[#162238] text-slate-800 dark:text-slate-100 border ${zone.key} ` +
                'hover:bg-blue-50/70 dark:hover:bg-[#1E2E4D] shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(0,0,0,0.35)]';

              if (isError) {
                stateClasses =
                  'bg-red-600 text-white border border-red-700 shadow-none key-tap';
              } else if (isActive) {
                stateClasses =
                  'bg-blue-800 dark:bg-blue-500 text-white border border-blue-900 dark:border-blue-400 shadow-none key-tap';
              } else if (isTarget || isShiftTarget) {
                stateClasses =
                  'bg-blue-700 dark:bg-blue-600 text-white border border-blue-800 dark:border-blue-500 shadow-[0_2px_8px_rgba(29,78,216,0.28)]';
              } else if (key.isSpecial) {
                stateClasses =
                  'bg-slate-200/80 dark:bg-[#121D30] text-slate-600 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700/80 hover:bg-slate-300/70 dark:hover:bg-[#1B2B45]';
              }

              return (
                <button
                  key={key.code}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleVirtualClick(key);
                  }}
                  style={{ flexGrow: key.width ?? 1, flexBasis: 0 }}
                  className={`relative h-10 sm:h-11 rounded-lg flex flex-col items-center justify-center transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${stateClasses}`}
                  aria-label={`Key ${primaryLabel}`}
                >
                  {secondaryLabel && (
                    <span
                      className={`absolute top-0.5 right-1 text-[9px] font-mono-num leading-none ${
                        isTarget || isActive || isError
                          ? 'text-blue-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {secondaryLabel}
                    </span>
                  )}
                  <span
                    className={`${
                      key.isSpecial
                        ? 'text-[10px] sm:text-[11px] font-medium'
                        : language === 'ur'
                          ? 'font-urdu text-[16px] sm:text-[18px] leading-none pt-0.5'
                          : 'text-sm sm:text-[15px] font-medium leading-none'
                    }`}
                  >
                    {primaryLabel}
                  </span>
                  {key.isHomeBump && (
                    <span
                      className={`absolute bottom-1 w-2.5 h-[2px] rounded-full ${
                        isTarget || isActive || isError
                          ? 'bg-white/90'
                          : 'bg-blue-600/60 dark:bg-blue-400/70'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
