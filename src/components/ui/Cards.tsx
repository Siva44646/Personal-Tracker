import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/80 shadow-xs transition-colors ${className}`}
  >
    {children}
  </div>
);

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  accentClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  accentClass = 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
}) => (
  <Card className="p-4 sm:p-5 flex items-start justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight font-mono-num text-slate-900 dark:text-slate-50">
        {value}
      </p>
      {subtext && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
          {subtext}
        </p>
      )}
    </div>
    <div className={`shrink-0 p-2.5 rounded-xl ${accentClass}`}>{icon}</div>
  </Card>
);

interface ProgressBarProps {
  percent: number;
  colorClass?: string;
  colorHex?: string;
  heightClass?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percent,
  colorClass = 'bg-indigo-600 dark:bg-indigo-500',
  colorHex,
  heightClass = 'h-2',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${heightClass}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${
          colorHex ? '' : colorClass
        }`}
        style={{
          width: `${clamped}%`,
          ...(colorHex ? { backgroundColor: colorHex } : {}),
        }}
      />
    </div>
  );
};
