import {
  Activity,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
} from 'lucide-react';
import React from 'react';
import { useTracker } from '../context/TrackerContext';
import type { FitnessStatus } from '../types/tracker';
import {
  addDays,
  formatDisplayDate,
  formatShortDate,
  formatWeekdayShort,
} from '../utils/date';
import { getOrCreateFitnessLog } from '../utils/trackerEngine';
import { Card, StatCard } from './ui/Cards';

const WORKOUT_TYPES = [
  'Strength & Mobility',
  'Bodyweight Circuit',
  'Cardio / Running',
  'Upper Body',
  'Lower Body & Core',
  'Yoga / Stretching',
  'Brisk Walk',
  'Custom',
];

export const FitnessTrackerView: React.FC = () => {
  const { state, todayStr, selectedDate, setSelectedDate, updateFitnessLog } =
    useTracker();

  const log = getOrCreateFitnessLog(state, selectedDate);

  const weekDates: string[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    weekDates.push(addDays(selectedDate, -i));
  }

  let completedDays = 0;
  let totalMinutes = 0;
  const weekEntries = weekDates.map((d) => {
    const entry = getOrCreateFitnessLog(state, d);
    if (entry.status === 'completed') {
      completedDays += 1;
      totalMinutes += entry.durationMinutes || 0;
    }
    return entry;
  });

  const consistencyPct = Math.round((completedDays / 7) * 100);

  const recentLogs = Object.values(state.fitnessLogs)
    .filter((f) => f.status !== 'pending' || f.notes.trim() || f.bodyWeight !== null)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Exercise &amp; Fitness Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Build daily physical energy, stamina, and consistency · {formatDisplayDate(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl border border-white/[0.12] bg-[#0b0b0f] text-white text-sm font-mono-num"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="luxury-btn-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Weekly Consistency"
          value={`${consistencyPct}%`}
          subtext={`${completedDays} / 7 days completed`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label="Active Minutes (7d)"
          value={`${totalMinutes}m`}
          subtext={`${Math.round((totalMinutes / 60) * 10) / 10} hours trained`}
          icon={<Clock className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="Selected Day Status"
          value={
            log.status === 'completed'
              ? 'Completed'
              : log.status === 'missed'
              ? 'Missed'
              : log.status === 'rest'
              ? 'Rest Day'
              : 'Pending'
          }
          subtext={`${log.workoutType} · ${log.durationMinutes} min`}
          icon={<Dumbbell className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Workout Log — {formatShortDate(selectedDate)}
          </h2>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-2">
              Session Status
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'completed', label: 'Completed', style: 'border-white bg-white text-black font-semibold' },
                  { id: 'missed', label: 'Missed', style: 'border-rose-500/50 bg-rose-500/15 text-rose-300' },
                  { id: 'rest', label: 'Rest Day', style: 'border-white/30 bg-white/[0.1] text-white' },
                  { id: 'pending', label: 'Pending', style: 'border-white/25 bg-white/[0.08] text-zinc-200' },
                ] as Array<{ id: FitnessStatus; label: string; style: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateFitnessLog(selectedDate, { status: opt.id })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                    log.status === opt.id
                      ? opt.style
                      : 'border-white/[0.1] text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Workout Type
              </label>
              <select
                value={WORKOUT_TYPES.includes(log.workoutType) ? log.workoutType : 'Custom'}
                onChange={(e) =>
                  updateFitnessLog(selectedDate, { workoutType: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              >
                {WORKOUT_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={0}
                max={300}
                value={log.durationMinutes}
                onChange={(e) =>
                  updateFitnessLog(selectedDate, {
                    durationMinutes: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Sets &amp; Repetitions (optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Push-ups 3x15, Squats 3x20, Plank 3x45s"
                value={log.setsReps}
                onChange={(e) =>
                  updateFitnessLog(selectedDate, { setsReps: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Body Weight (kg, optional)
              </label>
              <input
                type="number"
                step="0.1"
                min={20}
                max={300}
                placeholder="Optional check-in"
                value={log.bodyWeight ?? ''}
                onChange={(e) =>
                  updateFitnessLog(selectedDate, {
                    bodyWeight:
                      e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Notes (energy, soreness, personal records)
            </label>
            <textarea
              rows={3}
              placeholder="How did the session feel? Any mobility wins or soreness to note?"
              value={log.notes}
              onChange={(e) => updateFitnessLog(selectedDate, { notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
            />
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>7-Day Workout Consistency</span>
            </h2>
            <div className="grid grid-cols-7 gap-2">
              {weekEntries.map((entry) => {
                const badgeClass =
                  entry.status === 'completed'
                    ? 'bg-white text-black border-white font-bold'
                    : entry.status === 'missed'
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    : entry.status === 'rest'
                    ? 'bg-white/[0.1] text-white border-white/25'
                    : 'bg-white/[0.03] text-zinc-500 border-white/[0.08]';

                return (
                  <button
                    key={entry.date}
                    type="button"
                    onClick={() => setSelectedDate(entry.date)}
                    className={`flex flex-col items-center p-2 rounded-xl border transition-all cursor-pointer ${
                      entry.date === selectedDate ? 'ring-2 ring-white/50' : ''
                    } ${badgeClass}`}
                  >
                    <span className="text-[10px] font-medium">
                      {formatWeekdayShort(entry.date)}
                    </span>
                    <span className="mt-1 text-xs font-mono-num font-bold">
                      {entry.status === 'completed'
                        ? '✓'
                        : entry.status === 'missed'
                        ? '✕'
                        : entry.status === 'rest'
                        ? 'R'
                        : '·'}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-white mb-3">
              Recent Workout History
            </h3>
            {recentLogs.length === 0 ? (
              <p className="text-xs text-zinc-400">
                No workouts logged yet. Mark today&apos;s session to begin tracking consistency.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {recentLogs.map((item) => (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => setSelectedDate(item.date)}
                    className="w-full text-left p-2.5 rounded-xl border border-white/[0.08] hover:bg-white/[0.04] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {formatShortDate(item.date)} · {item.workoutType}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {item.durationMinutes} min
                        {item.setsReps ? ` · ${item.setsReps}` : ''}
                        {item.bodyWeight !== null ? ` · ${item.bodyWeight} kg` : ''}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${
                        item.status === 'completed'
                          ? 'bg-white text-black'
                          : item.status === 'missed'
                          ? 'bg-rose-500/15 text-rose-300'
                          : 'bg-white/[0.08] text-zinc-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
