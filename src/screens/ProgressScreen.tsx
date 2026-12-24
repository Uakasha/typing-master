import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Language, LessonProgress, SessionRecord } from '../types';

interface ProgressScreenProps {
  history: SessionRecord[];
  lessonProgress: Record<string, LessonProgress>;
  currentStreak: number;
  longestStreak: number;
  onClearHistory: () => void;
}

export const ProgressScreen: React.FC<ProgressScreenProps> = ({
  history,
  lessonProgress,
  currentStreak,
  longestStreak,
  onClearHistory,
}) => {
  const [filterLang, setFilterLang] = useState<'all' | Language>('all');
  const [metric, setMetric] = useState<'wpm' | 'accuracy'>('wpm');

  const filtered = useMemo(() => {
    const typingSessions = history.filter((h) => h.type !== 'arcade');
    return filterLang === 'all'
      ? typingSessions
      : typingSessions.filter((h) => h.language === filterLang);
  }, [history, filterLang]);

  const chartData = useMemo(() => {
    return [...filtered].slice(0, 14).reverse();
  }, [filtered]);

  const stats = useMemo(() => {
    if (filtered.length === 0) {
      return { avgWpm: 0, bestWpm: 0, avgAccuracy: 0, sessions: 0 };
    }
    const avgWpm = Math.round(filtered.reduce((s, r) => s + r.wpm, 0) / filtered.length);
    const bestWpm = Math.max(...filtered.map((r) => r.wpm));
    const avgAccuracy = Math.round(filtered.reduce((s, r) => s + r.accuracy, 0) / filtered.length);
    return { avgWpm, bestWpm, avgAccuracy, sessions: filtered.length };
  }, [filtered]);

  const completedChapters = Object.values(lessonProgress).filter((p) => p.completed).length;

  // Responsive SVG chart geometry
  const chartW = 760;
  const chartH = 220;
  const padL = 42;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const maxVal = useMemo(() => {
    if (metric === 'accuracy') return 100;
    const peak = Math.max(40, ...chartData.map((d) => d.wpm));
    return Math.ceil(peak / 10) * 10 + 10;
  }, [chartData, metric]);

  const points = chartData.map((d, i) => {
    const x =
      chartData.length === 1
        ? padL + innerW / 2
        : padL + (i / (chartData.length - 1)) * innerW;
    const val = metric === 'wpm' ? d.wpm : d.accuracy;
    const y = padT + innerH - (Math.min(maxVal, val) / maxVal) * innerH;
    return { x, y, val, record: d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${padT + innerH} L ${points[0].x} ${padT + innerH} Z`
      : '';

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 space-y-6 screen-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Progress Report
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Session history and performance trends saved locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-xl">
            {(['all', 'en', 'ur'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setFilterLang(lang)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  filterLang === lang
                    ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'all' ? 'All' : lang === 'en' ? 'English' : 'Urdu'}
              </button>
            ))}
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#111B2E] text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear history</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Average speed</div>
          <div className="text-2xl font-mono-num font-semibold text-blue-700 dark:text-blue-300 mt-1">
            {stats.avgWpm} <span className="text-xs font-normal text-slate-500">WPM</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Best: {stats.bestWpm} WPM
          </div>
        </div>

        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Average accuracy</div>
          <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white mt-1">
            {stats.avgAccuracy}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Across {stats.sessions} session{stats.sessions === 1 ? '' : 's'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Chapters completed</div>
          <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white mt-1">
            {completedChapters}<span className="text-sm font-normal text-slate-500">/16</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            English &amp; Urdu
          </div>
        </div>

        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Daily streak</div>
          <div className="text-2xl font-mono-num font-semibold text-slate-900 dark:text-white mt-1">
            {currentStreak} <span className="text-xs font-normal text-slate-500">day{currentStreak === 1 ? '' : 's'}</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Longest: {longestStreak} days
          </div>
        </div>
      </div>

      {/* Interactive Progress Chart */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Performance Trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last {chartData.length} recorded typing sessions
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setMetric('wpm')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                metric === 'wpm'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Speed (WPM)
            </button>
            <button
              type="button"
              onClick={() => setMetric('accuracy')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                metric === 'accuracy'
                  ? 'bg-white dark:bg-blue-700 text-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Accuracy (%)
            </button>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="h-[220px] flex flex-col items-center justify-center text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6">
            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No sessions recorded yet
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Complete any lesson, daily challenge, or speed test to plot your trend line here.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full min-w-[500px] h-[220px]"
              role="img"
              aria-label={`${metric === 'wpm' ? 'WPM' : 'Accuracy'} progress chart`}
            >
              <defs>
                <linearGradient id="tmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + innerH - frac * innerH;
                const val = Math.round(frac * maxVal);
                return (
                  <g key={frac}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray={frac === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#tmAreaGrad)" />}

              {points.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  className="stroke-blue-700 dark:stroke-blue-400"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {points.map((p, idx) => (
                <g key={p.record.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={4.5}
                    className="fill-white dark:fill-[#111B2E] stroke-blue-700 dark:stroke-blue-400"
                    strokeWidth="2.2"
                  />
                  <text
                    x={p.x}
                    y={chartH - 10}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                  >
                    #{idx + 1}
                  </text>
                  <title>{`${p.record.title}: ${p.record.wpm} WPM · ${p.record.accuracy}%`}</title>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* History Table */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-[#1E2E4A] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Recent Sessions
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {history.length} total
          </span>
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Completed sessions will be listed here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-[#0E1729] text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Activity</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Result</th>
                  <th className="px-4 py-3 text-right">Accuracy</th>
                  <th className="px-5 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {history.slice(0, 20).map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-[#152238]/60">
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 max-w-[260px] truncate">
                      {row.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {row.language === 'ur' ? 'Urdu' : 'English'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 capitalize">
                      {row.type.replace('-', ' ')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num font-semibold text-blue-700 dark:text-blue-300">
                      {row.type === 'arcade' ? `${row.score ?? 0} pts` : `${row.wpm} WPM`}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-700 dark:text-slate-200">
                      {row.type === 'arcade' ? '—' : `${row.accuracy}%`}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
