import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  interactive = false,
}) => (
  <div
    className={`rounded-2xl luxury-card ${
      interactive ? 'luxury-card-interactive' : ''
    } ${className}`}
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
  staggerClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  accentClass = 'bg-white/[0.06] text-white border border-white/[0.08]',
  staggerClass = '',
}) => (
  <Card
    interactive
    className={`p-4 sm:p-5 flex items-start justify-between gap-3 ${staggerClass}`}
  >
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
        {label}
      </p>
      <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight font-mono-num text-white">
        {value}
      </p>
      {subtext && (
        <p className="mt-1.5 text-xs text-zinc-400 truncate">{subtext}</p>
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
  colorClass = 'bg-white',
  colorHex,
  heightClass = 'h-2',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-white/[0.07] border border-white/[0.05] ${heightClass}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`relative h-full rounded-full overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          clamped > 0 ? 'luxury-progress-sheen' : ''
        } ${colorHex ? '' : colorClass}`}
        style={{
          width: `${clamped}%`,
          ...(colorHex ? { backgroundColor: colorHex } : {}),
        }}
      />
    </div>
  );
};
