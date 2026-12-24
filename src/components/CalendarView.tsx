import {
  AlertTriangle,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatShortDate } from '../utils/date';
import {
  computeSequentialSchedule,
  getCombinedDayProgress,
  resolveDateToLearningDay,
} from '../utils/trackerEngine';
import { Card, StatCard } from './ui/Cards';

type StatusFilter =
  | 'All'
  | 'Completed'
  | 'Missed'
  | 'Active'
  | 'Locked';

export const CalendarView: React.FC = () => {
  const { state, todayStr, setSelectedDate, setActiveTab } = useTracker();

  const [phaseFilter, setPhaseFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const schedule = useMemo(
    () => computeSequentialSchedule(state, todayStr),
    [state, todayStr]
  );

  const calendarSlots = useMemo(() => {
    return schedule.calendarDates.map((dateStr) => {
      const resolved = resolveDateToLearningDay(state, dateStr, todayStr);
      const dayNumber = resolved.dayNumber ?? 1;
      const phase =
        state.phases.find(
          (p) => dayNumber >= p.startDay && dayNumber <= p.endDay
        ) ?? null;
      const prog = getCombinedDayProgress(state, dateStr, todayStr);

      let statusLabel: Exclude<StatusFilter, 'All'>;
      if (resolved.status === 'completed') {
        statusLabel = 'Completed';
      } else if (
        resolved.status === 'missed-on-date' ||
        resolved.status === 'missed-pending'
      ) {
        statusLabel = 'Missed';
      } else if (
        resolved.status === 'active-today' ||
        resolved.status === 'unlocked-upcoming'
      ) {
        statusLabel = 'Active';
      } else {
        statusLabel = 'Locked';
      }

      return {
        dateStr,
        resolved,
        phase,
        prog,
        statusLabel,
      };
    });
  }, [schedule.calendarDates, state, todayStr]);

  const filteredSlots = calendarSlots.filter((item) => {
    const matchPhase =
      phaseFilter === 'All' || item.phase?.id === phaseFilter;
    const matchStatus =
      statusFilter === 'All' || item.statusLabel === statusFilter;
    return matchPhase && matchStatus;
  });

  const openDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setActiveTab('checklist');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Sequential 90-Day Calendar
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Start {formatShortDate(state.settings.startDate)} → Projected End{' '}
            {formatShortDate(schedule.projectedEndDate)} · Next day unlocks only after manual completion
          </p>
        </div>
        <button
          type="button"
          onClick={() => openDate(todayStr)}
          className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer self-start"
        >
          <span>Open Today (Day {schedule.currentLearningDay})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current Learning Day"
          value={`Day ${schedule.currentLearningDay}/${state.settings.targetDays}`}
          subtext="Sequential progress (never skips)"
          icon={<CalendarIcon className="w-5 h-5" />}
        />
        <StatCard
          label="Completed Days"
          value={schedule.completedDaysCount}
          subtext={`Out of ${state.settings.targetDays} learning days`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          label="Missed Calendar Dates"
          value={schedule.missedCalendarDates.length}
          subtext="Original tasks preserved; never auto-moved"
          icon={<AlertTriangle className="w-5 h-5" />}
          accentClass={
            schedule.missedCalendarDates.length > 0
              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              : 'bg-white/[0.06] text-zinc-300 border border-white/[0.08]'
          }
        />
        <StatCard
          label="Projected Finish"
          value={formatShortDate(schedule.projectedEndDate)}
          subtext="Recalculates from actual completions"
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
            <option value="Missed">Missed / Pending</option>
            <option value="Active">Active / Unlocked</option>
            <option value="Locked">Locked Future</option>
          </select>
        </div>

        <span className="text-xs text-zinc-400 font-mono-num">
          Showing {filteredSlots.length} of {calendarSlots.length} calendar dates
        </span>
      </Card>

      {/* Calendar Date Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredSlots.map((item) => {
          const isToday = item.dateStr === todayStr;
          const borderStyle = isToday
            ? 'border-white/50 ring-1 ring-white/30 bg-white/[0.05]'
            : item.statusLabel === 'Completed'
            ? 'border-emerald-500/35 bg-emerald-500/[0.04]'
            : item.statusLabel === 'Missed'
            ? 'border-rose-500/35 bg-rose-500/[0.04]'
            : item.statusLabel === 'Locked'
            ? 'border-white/[0.06] bg-[#060608] opacity-80'
            : 'border-white/[0.12] bg-[#070709]';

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
                      Day {item.resolved.dayNumber}
                    </span>
                    <span className="text-xs font-mono-num text-zinc-300">
                      {formatShortDate(item.dateStr)}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      item.statusLabel === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : item.statusLabel === 'Missed'
                        ? 'bg-rose-500/15 text-rose-300'
                        : isToday
                        ? 'bg-white text-black'
                        : item.statusLabel === 'Locked'
                        ? 'bg-white/[0.06] text-zinc-400'
                        : 'bg-white/[0.1] text-white'
                    }`}
                  >
                    {item.statusLabel === 'Locked' && <Lock className="w-2.5 h-2.5" />}
                    <span>
                      {isToday && item.statusLabel === 'Active'
                        ? 'Active Today'
                        : item.resolved.status === 'missed-on-date'
                        ? 'Missed (Done Later)'
                        : item.resolved.status === 'missed-pending'
                        ? 'Missed · Pending'
                        : item.statusLabel}
                    </span>
                  </span>
                </div>

                <p className="mt-2.5 text-[11px] text-zinc-400 truncate">
                  {item.phase?.name}: {item.phase?.title}
                </p>
                <h3 className="mt-0.5 text-sm font-semibold text-white line-clamp-2">
                  {item.resolved.roadmapDay?.mainTopic ?? 'Roadmap Day'}
                </h3>

                {item.resolved.status === 'missed-on-date' &&
                  item.resolved.completedOnDate && (
                    <p className="mt-1.5 text-[11px] text-amber-300">
                      Completed on {formatShortDate(item.resolved.completedOnDate)}
                    </p>
                  )}

                {item.resolved.roadmapDay?.milestone && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-md">
                    <Flag className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.resolved.roadmapDay.milestone}</span>
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-xs font-mono-num text-zinc-300">
                  {item.prog.completionPercent}% ({item.prog.completedTasks}/{item.prog.totalTasks})
                </span>
                <button
                  type="button"
                  onClick={() => openDate(item.dateStr)}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white hover:text-black text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Open
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
