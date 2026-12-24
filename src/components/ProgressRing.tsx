import React from 'react';

interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  colorClass?: string;
  trackClass?: string;
  valueClass?: string;
  displayValue?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 64,
  strokeWidth = 5,
  label,
  sublabel,
  colorClass = 'stroke-blue-700 dark:stroke-blue-400',
  trackClass = 'stroke-slate-200 dark:stroke-slate-800',
  valueClass = 'text-slate-900 dark:text-slate-100',
  displayValue,
}) => {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className={trackClass}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`${colorClass} transition-[stroke-dashoffset] duration-200 ease-out`}
          />
        </svg>
        <span
          className={`absolute font-mono-num font-semibold tracking-tight ${valueClass}`}
          style={{ fontSize: Math.max(11, Math.round(size * 0.22)) }}
        >
          {displayValue ?? `${Math.round(clamped)}%`}
        </span>
      </div>
      {(label || sublabel) && (
        <div className="text-center leading-tight">
          {label && (
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {label}
            </div>
          )}
          {sublabel && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              {sublabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
