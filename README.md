# Typing Master

A blue-and-white English and Urdu touch-typing tutor built with React, TypeScript, Vite, and Tailwind CSS. All progress, streaks, weak-key telemetry, settings, and session history are stored locally in `localStorage`. No backend or API keys are required, and the Vite production build (`dist/`) deploys cleanly to AWS Amplify, Cloudflare Pages, or any static host.

---

## Architecture & Workflow Plan

1. **Design Direction**: Calm, realistic blue-and-white editorial interface (`#FFFFFF` / `#F6F8FC` light, `#0B1220` / `#111B2E` dark, royal cobalt `#1D4ED8` accent). Zero 3D gimmicks, zero cartoon visuals.
2. **Clean Default Typing Mode**: Practice passages render in plain, high-contrast system typography (`Noto Naskh Arabic` for crisp non-overlapping RTL Urdu spans), with only subtle color changes for correct, incorrect, and current characters.
3. **Separate Tabbed Screens**: Every major capability opens as its own focused screen (Dashboard, Lessons, Tutor, Weak Keys, Speed Test, Arcade, Progress, Certificate) with a responsive mobile bottom tab bar.
4. **Full Offline Persistence**: Versioned `localStorage` layer backing lessons progress, daily challenge + streak, per-key accuracy/mistakes, session history, sound/theme settings, and arcade high scores.

---

## Implementation Tickets

- [x] **T01 — Theme, Typography & Static Assets**: Configure Tailwind v4 `@custom-variant dark`, clean typography tokens, generated studio desk/word photography, and print stylesheet for PDF certificates.
- [x] **T02 — Types, Audio Engine & Storage Layer**: Define shared TypeScript contracts, Web Audio API feedback synthesizer (key click, error, word chime, completion), and `localStorage` persistence with streak calculation.
- [x] **T03 — Keyboard Layouts & Curriculum Data**: Implement full English QWERTY and Urdu Phonetic layouts (base + shift layers, finger zones, names) and 16 progressive chapters (8 English + 8 Urdu: home row, top row, bottom row, words, sentences, numbers, punctuation, speed drills), plus daily challenge generator and arcade word banks.
- [x] **T04 — Reusable Tutor Primitives**: Build `ProgressRing`, `TypingText` (strictly default clean mode with RTL support), `WordVisual` (generated photos + minimal geometric line visuals), `VirtualKeyboard` (physical + click/touch support), and `HandsGuide` (highlights active finger and displays finger name).
- [x] **T05 — Home Dashboard & Lessons Catalog**: Build Dashboard (hero, streak counter, daily challenge card, quick stats, navigation cards) and Chapter List (English/Urdu switcher, 16 progress circles, key previews).
- [x] **T06 — Interactive Tutor Screen**: Connect word visual, clean typing text, real typed-input box (works with hardware keyboards, Urdu IME, and mobile keyboards), timer, live WPM/KPM/Accuracy gauges, chapter/key progress rings, keyboard, and hands guide.
- [x] **T07 — Weak-Key Personal Practice**: Track per-key errors and hits across sessions, rank weakest keys, and generate tailored practice drills directly in the Tutor screen.
- [x] **T08 — Speed Test Screen**: Timed 30s/60s test for English and Urdu with live WPM/accuracy, results panel, and direct shortcut to certificate generation.
- [x] **T09 — Typing Arcade Screen**: Smooth falling-words arcade game supporting English & Urdu, speed selection, combo multiplier, lives, pause/resume, and saved high score.
- [x] **T10 — Progress Report & Certificate Export**: Interactive SVG progress chart (WPM & Accuracy over time), history table, and high-resolution Canvas PNG + Print-to-PDF certificate generator with customizable name.
- [x] **T11 — App Shell, Settings & Mobile Polish**: Wire tabbed desktop top bar, compact mobile bottom bar, global Sound toggle, Dark/Light mode toggle, keyboard shortcuts, and full responsive layout.

---

## Testing & Verification Checklist

- [x] **English Lesson Flow**: Start Chapter 1 (Home Row), type via physical keyboard and on-screen keys, verify live WPM/KPM/Accuracy, finger highlight updates, completion summary saves to `localStorage`.
- [x] **Urdu Lesson Flow (RTL)**: Switch to Urdu tab, open Chapter 1, verify `dir="rtl"` clean text alignment, Urdu phonetic keyboard layout renders properly, clicking on-screen Urdu keys or typing mapped keys advances cursor accurately.
- [x] **Tutor Screen Controls**: Confirm current word visual updates with each word, typed-input box mirrors input cleanly, timer begins on first keystroke, restart resets cleanly, back returns to lessons.
- [x] **Weak-Key Drills**: Trigger intentional key errors during typing, open Weak Keys screen, verify mistakes appear ranked with error counts, launch custom drill.
- [x] **Speed Test**: Run 30s and 60s tests in both English and Urdu, verify timer countdown stops cleanly at 0 and records result in history.
- [x] **Arcade Game**: Start falling words game, verify words spawn smoothly, typing clears matching words, lives decrement when missed, high score persists.
- [x] **Certificate Export**: Enter recipient name, verify WPM/accuracy/date populate from selected session or personal best, verify PNG download via Canvas and print layout styling.
- [x] **Progress Report & Daily Streak**: Confirm chart plots completed sessions, streak updates once per day, daily challenge opens and marks complete.
- [x] **Sound & Dark/Light Mode**: Toggle sound on/off and theme light/dark; verify clean contrast across all screens and persistence on reload.
- [x] **Mobile Layout**: Check compact header, horizontal scroll safety, touch targets on mobile keyboard and bottom nav bar.

---

## Final Review Pass Notes

- **Clean Default Text Verified**: Typing passages intentionally avoid decorative shadows, italics, or flashy borders — plain readable typography with subtle color feedback only.
- **Urdu Dual Input Verified**: Urdu lessons accept both direct Urdu Unicode characters (via OS Urdu keyboard/on-screen keys) AND phonetic QWERTY mapping when the user types on a standard English hardware keyboard, so anyone can immediately practice Urdu!
- **Static Deployment**: Run `npm run build` to emit static assets in `dist/` (includes copied `src/assets` images). Ready for AWS Amplify or Cloudflare Pages with SPA fallback to `index.html`.
- **Lint & Build Verification**: Verified cleanly with `compile_applet` and `lint_applet`.
