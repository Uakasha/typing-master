import React, { useMemo, useState } from 'react';
import { Award, Download, Printer } from 'lucide-react';
import { Language, SessionRecord } from '../types';

interface CertificateScreenProps {
  defaultName: string;
  history: SessionRecord[];
  presetStats: { wpm: number; accuracy: number; language: Language } | null;
  onNameChange: (name: string) => void;
}

function drawVectorCertificate(
  canvas: HTMLCanvasElement,
  data: { name: string; wpm: number; accuracy: number; language: Language; dateText: string }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 1600;
  const H = 1100;
  canvas.width = W;
  canvas.height = H;

  // Crisp cotton-white background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle pale blue ambient top band
  ctx.fillStyle = '#F3F7FD';
  ctx.fillRect(0, 0, W, 175);

  // Outer navy border
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Inner refined silver-blue hairline border
  ctx.strokeStyle = '#93C5FD';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // Subtle corner ticks
  const corners = [
    [72, 72, 1, 1],
    [W - 72, 72, -1, 1],
    [72, H - 72, 1, -1],
    [W - 72, H - 72, -1, -1],
  ];
  ctx.strokeStyle = '#1D4ED8';
  ctx.lineWidth = 4;
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 42);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 42, y);
    ctx.stroke();
  });

  // Top brand header
  ctx.fillStyle = '#1E3A8A';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TYPING MASTER', W / 2, 128);

  ctx.fillStyle = '#475569';
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('OFFICIAL PROFICIENCY CERTIFICATE', W / 2, 238);

  // Title
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 66px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Certificate of Achievement', W / 2, 325);

  // Decorative blue rule
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(W / 2 - 90, 358, 180, 4);

  // Presented to
  ctx.fillStyle = '#64748B';
  ctx.font = '400 24px "DM Sans", system-ui, sans-serif';
  ctx.fillText('This certifies that', W / 2, 430);

  // Recipient name
  const displayName = data.name.trim() || 'Your Full Name';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = '700 62px "Plus Jakarta Sans", Georgia, serif';
  ctx.fillText(displayName, W / 2, 520);

  // Underline beneath name
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 360, 548);
  ctx.lineTo(W / 2 + 360, 548);
  ctx.stroke();

  // Citation text
  const trackName = data.language === 'ur' ? 'Urdu (Phonetic RTL)' : 'English (QWERTY)';
  ctx.fillStyle = '#334155';
  ctx.font = '400 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    `has demonstrated verified touch-typing proficiency in ${trackName}`,
    W / 2,
    610
  );
  ctx.fillText('with the following recorded assessment performance:', W / 2, 650);

  // Metric boxes (WPM, Accuracy, Track)
  const metrics = [
    { label: 'NET SPEED', value: `${data.wpm} WPM` },
    { label: 'ACCURACY', value: `${data.accuracy}%` },
    { label: 'TRACK', value: data.language === 'ur' ? 'Urdu' : 'English' },
  ];
  const boxW = 280;
  const gap = 36;
  const startX = (W - (boxW * 3 + gap * 2)) / 2;
  metrics.forEach((m, i) => {
    const x = startX + i * (boxW + gap);
    const y = 700;
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, boxW, 130);
    ctx.strokeRect(x, y, boxW, 130);

    ctx.fillStyle = '#64748B';
    ctx.font = '600 16px "DM Sans", system-ui, sans-serif';
    ctx.fillText(m.label, x + boxW / 2, y + 46);

    ctx.fillStyle = i === 0 ? '#1D4ED8' : '#0F172A';
    ctx.font = '700 40px "IBM Plex Mono", monospace';
    ctx.fillText(m.value, x + boxW / 2, y + 98);
  });

  // Footer left: Date
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(data.dateText, 160, 945);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(160, 960);
  ctx.lineTo(440, 960);
  ctx.stroke();
  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Date Issued', 160, 990);

  // Center Royal Blue Vector Seal
  const sx = W / 2;
  const sy = 945;
  ctx.beginPath();
  ctx.arc(sx, sy, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#1E3A8A';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sx, sy, 52, 0, Math.PI * 2);
  ctx.strokeStyle = '#BFDBFE';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(sx, sy, 42, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('VERIFIED', sx, sy - 4);
  ctx.font = '500 12px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = '#DBEAFE';
  ctx.fillText('TYPING MASTER', sx, sy + 16);

  // Footer right: Signatory
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = 'italic 600 24px Georgia, serif';
  ctx.fillText('Typing Master Academy', W - 160, 945);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W - 440, 960);
  ctx.lineTo(W - 160, 960);
  ctx.stroke();
  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Authorized Program', W - 160, 990);
}

export const CertificateScreen: React.FC<CertificateScreenProps> = ({
  defaultName,
  history,
  presetStats,
  onNameChange,
}) => {
  const [name, setName] = useState(defaultName);

  const bestSession = useMemo(() => {
    const scored = history.filter((h) => h.type !== 'arcade');
    if (scored.length === 0) return null;
    return scored.reduce((best, curr) => (curr.wpm > best.wpm ? curr : best), scored[0]);
  }, [history]);

  const initialWpm = presetStats?.wpm ?? bestSession?.wpm ?? 0;
  const initialAcc = presetStats?.accuracy ?? bestSession?.accuracy ?? 100;
  const initialLang: Language = presetStats?.language ?? bestSession?.language ?? 'en';

  const [selectedLang, setSelectedLang] = useState<Language>(initialLang);
  const [wpm, setWpm] = useState<number>(initialWpm);
  const [accuracy, setAccuracy] = useState<number>(initialAcc);

  const dateText = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  const handleNameInput = (value: string) => {
    setName(value);
    onNameChange(value);
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    drawVectorCertificate(canvas, {
      name,
      wpm,
      accuracy,
      language: selectedLang,
      dateText,
    });
    const link = document.createElement('a');
    const safeName = (name.trim() || 'typing-master').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `typing-master-certificate-${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const recentRecords = history.filter((h) => h.type !== 'arcade').slice(0, 6);

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 space-y-6 screen-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Certificate of Achievement
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Enter your name and download a high-resolution PNG or save as PDF via print.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#192742] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Save PDF / Print</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 print:hidden">
        <div className="md:col-span-5 space-y-1.5">
          <label htmlFor="cert-name" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Recipient full name
          </label>
          <input
            id="cert-name"
            type="text"
            value={name}
            onChange={(e) => handleNameInput(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="cert-wpm" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            WPM
          </label>
          <input
            id="cert-wpm"
            type="number"
            min={0}
            max={250}
            value={wpm}
            onChange={(e) => setWpm(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus:border-blue-600 focus:outline-none text-sm font-mono-num text-slate-900 dark:text-white"
          />
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="cert-acc" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Accuracy (%)
          </label>
          <input
            id="cert-acc"
            type="number"
            min={0}
            max={100}
            value={accuracy}
            onChange={(e) => setAccuracy(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus:border-blue-600 focus:outline-none text-sm font-mono-num text-slate-900 dark:text-white"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label htmlFor="cert-lang" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Language track
          </label>
          <select
            id="cert-lang"
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value as Language)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-[#243656] focus:border-blue-600 focus:outline-none text-sm text-slate-900 dark:text-white"
          >
            <option value="en">English (QWERTY)</option>
            <option value="ur">Urdu (Phonetic RTL)</option>
          </select>
        </div>

        {recentRecords.length > 0 && (
          <div className="md:col-span-12 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Load from history:</span>
            {recentRecords.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => {
                  setWpm(rec.wpm);
                  setAccuracy(rec.accuracy);
                  setSelectedLang(rec.language);
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-[#162238] text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950/60 dark:hover:text-blue-300 transition-colors tabular-nums cursor-pointer"
              >
                {rec.language.toUpperCase()} · {rec.wpm} WPM / {rec.accuracy}%
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Live Printable Certificate Preview */}
      <div
        id="certificate-print-area"
        className="bg-white text-slate-900 border-4 border-[#1E3A8A] rounded-2xl p-6 sm:p-10 md:p-14 shadow-sm max-w-[960px] mx-auto relative overflow-hidden"
      >
        <div className="border border-blue-200 rounded-xl p-6 sm:p-10 space-y-7 text-center relative bg-gradient-to-b from-[#F4F8FE] via-white to-white">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#1E3A8A]">
              <Award className="w-4 h-4" />
              <span>TYPING MASTER</span>
            </div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-slate-500">
              OFFICIAL PROFICIENCY CERTIFICATE
            </p>
            <h2 className="text-2xl sm:text-4xl font-display font-bold text-slate-900 pt-1">
              Certificate of Achievement
            </h2>
            <div className="w-24 h-1 bg-blue-700 mx-auto rounded-full" />
          </div>

          <div className="space-y-3 py-2">
            <p className="text-sm text-slate-500">This certifies that</p>
            <div className="text-3xl sm:text-5xl font-serif font-bold text-[#1E3A8A] pb-2 border-b border-slate-200 max-w-lg mx-auto break-words">
              {name.trim() || 'Your Full Name'}
            </div>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed pt-1">
              has demonstrated verified touch-typing proficiency in{' '}
              <strong className="text-slate-900">
                {selectedLang === 'ur' ? 'Urdu (Phonetic RTL)' : 'English (QWERTY)'}
              </strong>{' '}
              with the following assessment results:
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-5 max-w-xl mx-auto">
            <div className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-2">
              <div className="text-[10px] sm:text-xs font-medium text-slate-500">Net speed</div>
              <div className="text-xl sm:text-2xl font-mono-num font-bold text-blue-700 mt-0.5">
                {wpm} <span className="text-xs font-medium text-slate-500">WPM</span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-2">
              <div className="text-[10px] sm:text-xs font-medium text-slate-500">Accuracy</div>
              <div className="text-xl sm:text-2xl font-mono-num font-bold text-slate-900 mt-0.5">
                {accuracy}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-2">
              <div className="text-[10px] sm:text-xs font-medium text-slate-500">Track</div>
              <div className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-0.5">
                {selectedLang === 'ur' ? 'Urdu' : 'English'}
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-6 max-w-2xl mx-auto">
            <div className="text-center sm:text-left min-w-[160px]">
              <div className="text-sm font-semibold text-slate-900 pb-1 border-b border-slate-300">
                {dateText}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Date issued</div>
            </div>

            {/* Clean crisp vector academic seal */}
            <div
              className="w-24 h-24 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center shrink-0 shadow-sm"
              aria-hidden="true"
            >
              <div className="w-[82px] h-[82px] rounded-full border border-dashed border-blue-200 flex items-center justify-center">
                <div className="w-[68px] h-[68px] rounded-full border border-white/80 flex flex-col items-center justify-center leading-tight">
                  <span className="text-[9px] font-bold tracking-[0.14em]">VERIFIED</span>
                  <span className="text-[7px] text-blue-100 tracking-wider mt-0.5">TYPING</span>
                  <span className="text-[7px] text-blue-100 tracking-wider">MASTER</span>
                </div>
              </div>
            </div>

            <div className="text-center sm:text-right min-w-[160px]">
              <div className="text-sm font-serif italic font-semibold text-slate-900 pb-1 border-b border-slate-300">
                Typing Master Academy
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Authorized program</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
