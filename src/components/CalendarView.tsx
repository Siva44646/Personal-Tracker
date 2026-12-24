import {
  AlertTriangle,
  ArrowRight,
  Calendar as CalendarIcon,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Flag,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { addDays, formatShortDate, getJourneyDayInfo } from '../utils/date';
import { getCombinedDayProgress } from '../utils/trackerEngine';
import { Card, StatCard } from './ui/Cards';

type StatusFilter = 'All' | 'Completed' | 'Missed' | 'In Progress' | 'Upcoming';

export const CalendarView: React.FC = () => {
  const {
    state,
    todayStr,
    setSelectedDate,
    setActiveTab,
    rescheduleDayToDate,
  } = useTracker();

  const [phaseFilter, setPhaseFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [rescheduleSourceDate, setRescheduleSourceDate] = useState<string | null>(null);
  const [rescheduleTargetDate, setRescheduleTargetDate] = useState<string>(() =>
    addDays(todayStr, 1)
  );
  const [toast, setToast] = useState<string | null>(null);

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    todayStr
  );

  const calendarDays = useMemo(() => {
    return journey.journeyDates.map((dateStr, idx) => {
      const dayNumber = idx + 1;
      const roadmapDay =
        state.roadmapDays.find((d) => d.dayNumber === dayNumber) ?? null;
      const phase =
        state.phases.find(
          (p) => dayNumber >= p.startDay && dayNumber <= p.endDay
        ) ?? null;
      const prog = getCombinedDayProgress(state, dateStr, todayStr);
      const curriculum = state.dayCurriculumLogs[dateStr];

      let statusLabel: Exclude<StatusFilter, 'All'>;
      if (prog.dayMarkedCompleted) {
        statusLabel = 'Completed';
      } else if (prog.isMissed) {
        statusLabel = 'Missed';
      } else if (prog.completedTasks > 0 || dateStr === todayStr) {
        statusLabel = 'In Progress';
      } else {
        statusLabel = 'Upcoming';
      }

      return {
        dateStr,
        dayNumber,
        roadmapDay,
        phase,
        prog,
        statusLabel,
        rescheduledToDate: curriculum?.rescheduledToDate,
      };
    });
  }, [journey.journeyDates, state, todayStr]);

  const completedCount = calendarDays.filter(
    (d) => d.statusLabel === 'Completed'
  ).length;
  const missedCount = calendarDays.filter(
    (d) => d.statusLabel === 'Missed'
  ).length;
  const inProgressCount = calendarDays.filter(
    (d) => d.statusLabel === 'In Progress'
  ).length;

  const filteredDays = calendarDays.filter((item) => {
    const matchPhase =
      phaseFilter === 'All' || item.phase?.id === phaseFilter;
    const matchStatus =
      statusFilter === 'All' || item.statusLabel === statusFilter;
    return matchPhase && matchStatus;
  });

  const openDay = (dateStr: string) => {
    setSelectedDate(dateStr);
    setActiveTab('checklist');
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleSourceDate || !rescheduleTargetDate) return;
    rescheduleDayToDate(rescheduleSourceDate, rescheduleTargetDate);
    setToast(
      `Moved unfinished tasks from ${formatShortDate(rescheduleSourceDate)} to ${formatShortDate(rescheduleTargetDate)}.`
    );
    setRescheduleSourceDate(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            90-Day Roadmap Calendar
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {formatShortDate(state.settings.startDate)} – {formatShortDate(journey.endDate)} · Inspect any day, track missed tasks, or reschedule catch-up work
          </p>
        </div>
        <button
          type="button"
          onClick={() => openDay(todayStr)}
          className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer self-start"
        >
          <span>Jump to Today (Day {journey.currentDay || 1})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs flex items-center justify-between">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-emerald-200 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Roadmap Days"
          value={calendarDays.length}
          subtext="All 90 daily modules populated"
          icon={<CalendarIcon className="w-5 h-5" />}
        />
        <StatCard
          label="Completed Days"
          value={completedCount}
          subtext="Explicitly verified complete"
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          label="Missed Days"
          value={missedCount}
          subtext="Never auto-completed; reschedule below"
          icon={<AlertTriangle className="w-5 h-5" />}
          accentClass="bg-rose-500/10 text-rose-400 border border-rose-500/20"
        />
        <StatCard
          label="Active / In Progress"
          value={inProgressCount}
          subtext={`Today is Day ${journey.currentDay || 0}`}
          icon={<Clock className="w-5 h-5" />}
        />
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            aria-label="Filter by phase"
            className="px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
          >
            <option value="All">All 7 Phases</option>
            {state.phases.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}: {p.title} (Days {p.startDay}–{p.endDay})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Missed">Missed</option>
            <option value="In Progress">In Progress</option>
            <option value="Upcoming">Upcoming</option>
          </select>
        </div>

        <span className="text-xs text-zinc-400 font-mono-num">
          Showing {filteredDays.length} of {calendarDays.length} days
        </span>
      </Card>

      {/* Reschedule Modal / Inline Panel */}
      {rescheduleSourceDate && (
        <Card className="p-5 border-white/30 luxury-enter">
          <form
            onSubmit={handleRescheduleSubmit}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
          >
            <div>
              <h2 className="text-sm font-semibold text-white">
                Reschedule Unfinished Tasks from {formatShortDate(rescheduleSourceDate)}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Creates a catch-up checklist item on the target date without falsely marking {formatShortDate(rescheduleSourceDate)} as completed.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                required
                value={rescheduleTargetDate}
                onChange={(e) => setRescheduleTargetDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-white/[0.14] bg-black text-white text-xs font-mono-num"
              />
              <button
                type="submit"
                className="luxury-btn-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Move Unfinished Tasks
              </button>
              <button
                type="button"
                onClick={() => setRescheduleSourceDate(null)}
                className="px-3 py-2 rounded-xl border border-white/[0.12] text-zinc-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* 90-Day Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredDays.map((item) => {
          const isToday = item.dateStr === todayStr;
          const borderStyle = isToday
            ? 'border-white/50 ring-1 ring-white/30 bg-white/[0.05]'
            : item.statusLabel === 'Completed'
            ? 'border-emerald-500/35 bg-emerald-500/[0.04]'
            : item.statusLabel === 'Missed'
            ? 'border-rose-500/35 bg-rose-500/[0.04]'
            : 'border-white/[0.08] bg-[#070709]';

          return (
            <Card
              key={item.dateStr}
              interactive
              className={`p-4 flex flex-col justify-between gap-3 ${borderStyle}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono-num font-bold px-2 py-0.5 rounded-md bg-white text-black">
                      Day {item.dayNumber}
                    </span>
                    <span className="text-xs font-mono-num text-zinc-400">
                      {formatShortDate(item.dateStr)}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      item.statusLabel === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : item.statusLabel === 'Missed'
                        ? 'bg-rose-500/15 text-rose-300'
                        : isToday
                        ? 'bg-white text-black'
                        : 'bg-white/[0.08] text-zinc-300'
                    }`}
                  >
                    {isToday && item.statusLabel !== 'Completed'
                      ? 'Today'
                      : item.statusLabel}
                  </span>
                </div>

                <p className="mt-2.5 text-[11px] text-zinc-400 truncate">
                  {item.phase?.name}: {item.phase?.title}
                </p>
                <h3 className="mt-0.5 text-sm font-semibold text-white line-clamp-2">
                  {item.roadmapDay?.mainTopic ?? 'Custom Day'}
                </h3>

                {item.roadmapDay?.milestone && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-md">
                    <Flag className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.roadmapDay.milestone}</span>
                  </p>
                )}

                {item.rescheduledToDate && (
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    Catch-up scheduled → {formatShortDate(item.rescheduledToDate)}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-xs font-mono-num text-zinc-300">
                  {item.prog.completionPercent}% ({item.prog.completedTasks}/{item.prog.totalTasks})
                </span>
                <div className="flex items-center gap-1.5">
                  {item.statusLabel === 'Missed' && (
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleSourceDate(item.dateStr);
                        setRescheduleTargetDate(
                          todayStr > item.dateStr ? todayStr : addDays(item.dateStr, 1)
                        );
                      }}
                      title="Reschedule unfinished tasks"
                      className="p-1.5 rounded-lg border border-white/[0.14] text-zinc-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openDay(item.dateStr)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white hover:text-black text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
