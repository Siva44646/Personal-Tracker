import React, { useEffect, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { computeSequentialSchedule } from '../utils/trackerEngine';

export const WelcomeSplash: React.FC<{ onFinish: () => void }> = ({
  onFinish,
}) => {
  const { state, todayStr, displayUsername } = useTracker();
  const [exiting, setExiting] = useState(false);

  const sequential = computeSequentialSchedule(state, todayStr);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1350);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 1900);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const dismissNow = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onFinish, 450);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={dismissNow}
      className={`luxury-welcome-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center select-none cursor-pointer ${
        exiting
          ? 'opacity-0 scale-[1.018] blur-[4px] pointer-events-none'
          : 'opacity-100 scale-100 blur-0'
      }`}
    >
      <div
        aria-hidden="true"
        className="luxury-welcome-glow pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 42% at 50% 45%, rgba(255,255,255,0.11), transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-lg space-y-5">
        <div className="luxury-welcome-title inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black text-sm font-bold tracking-tight shadow-[0_0_40px_rgba(255,255,255,0.28)]">
          A90
        </div>

        <div className="space-y-2">
          <p className="luxury-welcome-sub text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400">
            AI Dev 90 · Day {sequential.currentLearningDay} of{' '}
            {state.settings.targetDays}
          </p>
          <h1 className="luxury-welcome-title text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Welcome, <span className="text-zinc-200">{displayUsername}</span>
          </h1>
        </div>

        <div
          aria-hidden="true"
          className="luxury-welcome-line mx-auto h-px w-40 bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />

        <p className="luxury-welcome-sub text-xs sm:text-sm text-zinc-400">
          Stay consistent. One focused day at a time.
        </p>
      </div>
    </div>
  );
};
