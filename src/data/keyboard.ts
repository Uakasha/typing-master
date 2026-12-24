import { FingerId, KeyDefinition, Language } from '../types';

export const FINGER_NAMES: Record<FingerId, string> = {
  'left-pinky': 'Left pinky finger',
  'left-ring': 'Left ring finger',
  'left-middle': 'Left middle finger',
  'left-index': 'Left index finger',
  thumb: 'Either thumb (Space)',
  'right-index': 'Right index finger',
  'right-middle': 'Right middle finger',
  'right-ring': 'Right ring finger',
  'right-pinky': 'Right pinky finger',
};

export const FINGER_SHORT_NAMES: Record<FingerId, string> = {
  'left-pinky': 'L Pinky',
  'left-ring': 'L Ring',
  'left-middle': 'L Middle',
  'left-index': 'L Index',
  thumb: 'Thumbs',
  'right-index': 'R Index',
  'right-middle': 'R Middle',
  'right-ring': 'R Ring',
  'right-pinky': 'R Pinky',
};

// Subtle blue-and-slate tinted finger zones (no cartoon rainbow)
export const FINGER_ZONE_CLASSES: Record<FingerId, { key: string; dot: string; badge: string }> = {
  'left-pinky': {
    key: 'border-sky-200/80 dark:border-sky-800/70',
    dot: 'bg-sky-600',
    badge: 'text-sky-700 dark:text-sky-300',
  },
  'left-ring': {
    key: 'border-blue-200/80 dark:border-blue-800/70',
    dot: 'bg-blue-600',
    badge: 'text-blue-700 dark:text-blue-300',
  },
  'left-middle': {
    key: 'border-indigo-200/80 dark:border-indigo-800/70',
    dot: 'bg-indigo-600',
    badge: 'text-indigo-700 dark:text-indigo-300',
  },
  'left-index': {
    key: 'border-cyan-200/90 dark:border-cyan-800/70',
    dot: 'bg-cyan-700',
    badge: 'text-cyan-800 dark:text-cyan-300',
  },
  thumb: {
    key: 'border-slate-300 dark:border-slate-700',
    dot: 'bg-slate-600',
    badge: 'text-slate-700 dark:text-slate-300',
  },
  'right-index': {
    key: 'border-cyan-200/90 dark:border-cyan-800/70',
    dot: 'bg-cyan-700',
    badge: 'text-cyan-800 dark:text-cyan-300',
  },
  'right-middle': {
    key: 'border-indigo-200/80 dark:border-indigo-800/70',
    dot: 'bg-indigo-600',
    badge: 'text-indigo-700 dark:text-indigo-300',
  },
  'right-ring': {
    key: 'border-blue-200/80 dark:border-blue-800/70',
    dot: 'bg-blue-600',
    badge: 'text-blue-700 dark:text-blue-300',
  },
  'right-pinky': {
    key: 'border-sky-200/80 dark:border-sky-800/70',
    dot: 'bg-sky-600',
    badge: 'text-sky-700 dark:text-sky-300',
  },
};

// Standard US QWERTY + CRULP Phonetic Urdu layout mapping
export const KEYBOARD_ROWS: KeyDefinition[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', urduLabel: 'ٍ', urduShiftLabel: 'ً', finger: 'left-pinky' },
    { code: 'Digit1', label: '1', shiftLabel: '!', urduLabel: '1', urduShiftLabel: '!', finger: 'left-pinky' },
    { code: 'Digit2', label: '2', shiftLabel: '@', urduLabel: '2', urduShiftLabel: '@', finger: 'left-ring' },
    { code: 'Digit3', label: '3', shiftLabel: '#', urduLabel: '3', urduShiftLabel: '#', finger: 'left-middle' },
    { code: 'Digit4', label: '4', shiftLabel: '$', urduLabel: '4', urduShiftLabel: '₨', finger: 'left-index' },
    { code: 'Digit5', label: '5', shiftLabel: '%', urduLabel: '5', urduShiftLabel: '%', finger: 'left-index' },
    { code: 'Digit6', label: '6', shiftLabel: '^', urduLabel: '6', urduShiftLabel: 'ٰ', finger: 'right-index' },
    { code: 'Digit7', label: '7', shiftLabel: '&', urduLabel: '7', urduShiftLabel: 'ئ', finger: 'right-index' },
    { code: 'Digit8', label: '8', shiftLabel: '*', urduLabel: '8', urduShiftLabel: '*', finger: 'right-middle' },
    { code: 'Digit9', label: '9', shiftLabel: '(', urduLabel: '9', urduShiftLabel: ')', finger: 'right-ring' },
    { code: 'Digit0', label: '0', shiftLabel: ')', urduLabel: '0', urduShiftLabel: '(', finger: 'right-pinky' },
    { code: 'Minus', label: '-', shiftLabel: '_', urduLabel: '-', urduShiftLabel: '_', finger: 'right-pinky' },
    { code: 'Equal', label: '=', shiftLabel: '+', urduLabel: '=', urduShiftLabel: '+', finger: 'right-pinky' },
    { code: 'Backspace', label: '⌫', finger: 'right-pinky', width: 1.7, isSpecial: true },
  ],
  [
    { code: 'Tab', label: 'Tab', finger: 'left-pinky', width: 1.4, isSpecial: true },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q', urduLabel: 'ق', urduShiftLabel: 'ؐ', finger: 'left-pinky' },
    { code: 'KeyW', label: 'w', shiftLabel: 'W', urduLabel: 'و', urduShiftLabel: 'ؤ', finger: 'left-ring' },
    { code: 'KeyE', label: 'e', shiftLabel: 'E', urduLabel: 'ع', urduShiftLabel: 'ؑ', finger: 'left-middle' },
    { code: 'KeyR', label: 'r', shiftLabel: 'R', urduLabel: 'ر', urduShiftLabel: 'ڑ', finger: 'left-index' },
    { code: 'KeyT', label: 't', shiftLabel: 'T', urduLabel: 'ت', urduShiftLabel: 'ٹ', finger: 'left-index' },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y', urduLabel: 'ے', urduShiftLabel: 'ۓ', finger: 'right-index' },
    { code: 'KeyU', label: 'u', shiftLabel: 'U', urduLabel: 'ء', urduShiftLabel: 'ئ', finger: 'right-index' },
    { code: 'KeyI', label: 'i', shiftLabel: 'I', urduLabel: 'ی', urduShiftLabel: 'ٰ', finger: 'right-middle' },
    { code: 'KeyO', label: 'o', shiftLabel: 'O', urduLabel: 'ہ', urduShiftLabel: 'ۃ', finger: 'right-ring' },
    { code: 'KeyP', label: 'p', shiftLabel: 'P', urduLabel: 'پ', urduShiftLabel: 'ُ', finger: 'right-pinky' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', urduLabel: ']', urduShiftLabel: '}', finger: 'right-pinky' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', urduLabel: '[', urduShiftLabel: '{', finger: 'right-pinky' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', urduLabel: '\\', urduShiftLabel: '؎', finger: 'right-pinky', width: 1.3 },
  ],
  [
    { code: 'CapsLock', label: 'Caps', finger: 'left-pinky', width: 1.65, isSpecial: true },
    { code: 'KeyA', label: 'a', shiftLabel: 'A', urduLabel: 'ا', urduShiftLabel: 'آ', finger: 'left-pinky' },
    { code: 'KeyS', label: 's', shiftLabel: 'S', urduLabel: 'س', urduShiftLabel: 'ص', finger: 'left-ring' },
    { code: 'KeyD', label: 'd', shiftLabel: 'D', urduLabel: 'د', urduShiftLabel: 'ڈ', finger: 'left-middle' },
    { code: 'KeyF', label: 'f', shiftLabel: 'F', urduLabel: 'ف', urduShiftLabel: 'ِ', finger: 'left-index', isHomeBump: true },
    { code: 'KeyG', label: 'g', shiftLabel: 'G', urduLabel: 'گ', urduShiftLabel: 'غ', finger: 'left-index' },
    { code: 'KeyH', label: 'h', shiftLabel: 'H', urduLabel: 'ھ', urduShiftLabel: 'ح', finger: 'right-index' },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J', urduLabel: 'ج', urduShiftLabel: 'ض', finger: 'right-index', isHomeBump: true },
    { code: 'KeyK', label: 'k', shiftLabel: 'K', urduLabel: 'ک', urduShiftLabel: 'خ', finger: 'right-middle' },
    { code: 'KeyL', label: 'l', shiftLabel: 'L', urduLabel: 'ل', urduShiftLabel: 'ؓ', finger: 'right-ring' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', urduLabel: '؛', urduShiftLabel: ':', finger: 'right-pinky' },
    { code: 'Quote', label: "'", shiftLabel: '"', urduLabel: '’', urduShiftLabel: '”', finger: 'right-pinky' },
    { code: 'Enter', label: 'Enter', finger: 'right-pinky', width: 1.85, isSpecial: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', finger: 'left-pinky', width: 2.1, isSpecial: true },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z', urduLabel: 'ز', urduShiftLabel: 'ذ', finger: 'left-pinky' },
    { code: 'KeyX', label: 'x', shiftLabel: 'X', urduLabel: 'ش', urduShiftLabel: 'ژ', finger: 'left-ring' },
    { code: 'KeyC', label: 'c', shiftLabel: 'C', urduLabel: 'چ', urduShiftLabel: 'ث', finger: 'left-middle' },
    { code: 'KeyV', label: 'v', shiftLabel: 'V', urduLabel: 'ط', urduShiftLabel: 'ظ', finger: 'left-index' },
    { code: 'KeyB', label: 'b', shiftLabel: 'B', urduLabel: 'ب', urduShiftLabel: 'ّ', finger: 'left-index' },
    { code: 'KeyN', label: 'n', shiftLabel: 'N', urduLabel: 'ن', urduShiftLabel: 'ں', finger: 'right-index' },
    { code: 'KeyM', label: 'm', shiftLabel: 'M', urduLabel: 'م', urduShiftLabel: 'َ', finger: 'right-index' },
    { code: 'Comma', label: ',', shiftLabel: '<', urduLabel: '،', urduShiftLabel: '>', finger: 'right-middle' },
    { code: 'Period', label: '.', shiftLabel: '>', urduLabel: '۔', urduShiftLabel: '<', finger: 'right-ring' },
    { code: 'Slash', label: '/', shiftLabel: '?', urduLabel: '/', urduShiftLabel: '؟', finger: 'right-pinky' },
    { code: 'ShiftRight', label: 'Shift', finger: 'right-pinky', width: 2.1, isSpecial: true },
  ],
  [
    { code: 'Space', label: 'Space', finger: 'thumb', width: 6.2, isSpecial: true },
  ],
];

export interface KeyTargetInfo {
  keyDef: KeyDefinition;
  needsShift: boolean;
  physicalKeyLabel: string;
}

export function findKeyForChar(char: string, language: Language): KeyTargetInfo | null {
  if (!char) return null;
  if (char === ' ') {
    return {
      keyDef: KEYBOARD_ROWS[4][0],
      needsShift: false,
      physicalKeyLabel: 'Space',
    };
  }

  for (const row of KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.isSpecial) continue;
      if (language === 'ur') {
        if (key.urduLabel === char) {
          return { keyDef: key, needsShift: false, physicalKeyLabel: key.label.toUpperCase() };
        }
        if (key.urduShiftLabel === char) {
          return {
            keyDef: key,
            needsShift: true,
            physicalKeyLabel: `Shift + ${key.label.toUpperCase()}`,
          };
        }
        // Fallback match for ASCII punctuation/digits in Urdu lessons
        if (key.label === char) {
          return { keyDef: key, needsShift: false, physicalKeyLabel: key.label };
        }
        if (key.shiftLabel === char) {
          return {
            keyDef: key,
            needsShift: true,
            physicalKeyLabel: `Shift + ${key.label}`,
          };
        }
      } else {
        if (key.label === char) {
          return { keyDef: key, needsShift: false, physicalKeyLabel: key.label.toUpperCase() };
        }
        if (key.shiftLabel === char) {
          return {
            keyDef: key,
            needsShift: true,
            physicalKeyLabel: `Shift + ${key.label.toUpperCase()}`,
          };
        }
      }
    }
  }

  return null;
}

// Convert a hardware keyboard event key (e.g. 'a', 'A', 's', ';') to its phonetic Urdu character
const ENGLISH_TO_URDU_BASE: Record<string, string> = {};
const ENGLISH_TO_URDU_SHIFT: Record<string, string> = {};

for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    if (key.isSpecial) continue;
    if (key.urduLabel) {
      ENGLISH_TO_URDU_BASE[key.label] = key.urduLabel;
    }
    if (key.urduShiftLabel && key.shiftLabel) {
      ENGLISH_TO_URDU_SHIFT[key.shiftLabel] = key.urduShiftLabel;
    }
  }
}

export function mapPhoneticEnglishToUrdu(inputKey: string): string | null {
  if (inputKey in ENGLISH_TO_URDU_SHIFT) return ENGLISH_TO_URDU_SHIFT[inputKey];
  if (inputKey in ENGLISH_TO_URDU_BASE) return ENGLISH_TO_URDU_BASE[inputKey];
  return null;
}

export function isShiftRequiredForHand(keyDef: KeyDefinition): 'ShiftLeft' | 'ShiftRight' {
  const leftHandFingers: FingerId[] = ['left-pinky', 'left-ring', 'left-middle', 'left-index'];
  return leftHandFingers.includes(keyDef.finger) ? 'ShiftRight' : 'ShiftLeft';
}
