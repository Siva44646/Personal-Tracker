import {
  AlertTriangle,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Flag,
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
  | 'Partial'
  | 'Missed'
  | 'Active'
  | 'Upcoming';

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
      } else if (resolved.status === 'partial-done') {
        statusLabel = 'Partial';
      } else if (
        resolved.status === 'missed-on-date' ||
        resolved.status === 'missed-pending'
      ) {
        statusLabel = 'Missed';
      } else if (resolved.status === 'active-today') {
        statusLabel = 'Active';
      } else {
        statusLabel = 'Upcoming';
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
            90-Day Calendar
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Start {formatShortDate(state.settings.startDate)} → End{' '}
            {formatShortDate(schedule.projectedEndDate)} · Open any day independently and tick tasks freely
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
          label="Today's Roadmap Day"
          value={`Day ${schedule.currentLearningDay}/${state.settings.targetDays}`}
          subtext="Open & complete any day anytime"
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
          label="Missed Days (<50%)"
          value={schedule.missedCalendarDates.length}
          subtext="Past days with less than 50% done"
          icon={<AlertTriangle className="w-5 h-5" />}
          accentClass={
            schedule.missedCalendarDates.length > 0
              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              : 'bg-white/[0.06] text-zinc-300 border border-white/[0.08]'
          }
        />
        <StatCard
          label="Target Finish"
          value={formatShortDate(schedule.projectedEndDate)}
          subtext="Fixed 90-day calendar span"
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
            <option value="Partial">50%+ Done</option>
            <option value="Missed">Missed (&lt;50%)</option>
            <option value="Active">Active Today</option>
            <option value="Upcoming">Upcoming (Unlocked)</option>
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
            : item.statusLabel === 'Completed' || item.statusLabel === 'Partial'
            ? 'border-emerald-500/35 bg-emerald-500/[0.04]'
            : item.statusLabel === 'Missed'
            ? 'border-rose-500/35 bg-rose-500/[0.04]'
            : 'border-white/[0.12] bg-[#070709]';

          return (
            <Card
              key={item.dateStr}
              interactive
              className={`min-w-0 overflow-hidden p-4 flex flex-col justify-between gap-3 ${borderStyle}`}
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-mono-num font-bold px-2 py-0.5 rounded-md bg-white text-black">
                      Day {item.resolved.dayNumber}
                    </span>
                    <span className="text-xs font-mono-num text-zinc-300">
                      {formatShortDate(item.dateStr)}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[55%] ${
                      item.statusLabel === 'Completed' || item.statusLabel === 'Partial'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : item.statusLabel === 'Missed'
                        ? 'bg-rose-500/15 text-rose-300'
                        : isToday
                        ? 'bg-white text-black'
                        : 'bg-white/[0.1] text-white'
                    }`}
                  >
                    <span className="truncate">
                      {isToday && item.statusLabel === 'Active'
                        ? 'Active Today'
                        : item.statusLabel === 'Partial'
                        ? '50%+ Done'
                        : item.resolved.status === 'missed-on-date'
                        ? 'Missed (Done Later)'
                        : item.resolved.status === 'missed-pending'
                        ? 'Missed'
                        : item.statusLabel === 'Upcoming'
                        ? 'Unlocked'
                        : item.statusLabel}
                    </span>
                  </span>
                </div>

                <p className="mt-2.5 text-[11px] text-zinc-400 truncate">
                  {item.phase?.name}: {item.phase?.title}
                </p>
                <h3 className="mt-0.5 text-sm font-semibold text-white line-clamp-2 break-words">
                  {item.resolved.roadmapDay?.mainTopic ?? 'Roadmap Day'}
                </h3>

                {item.resolved.status === 'missed-on-date' &&
                  item.resolved.completedOnDate && (
                    <p className="mt-1.5 text-[11px] text-amber-300 truncate">
                      Completed on {formatShortDate(item.resolved.completedOnDate)}
                    </p>
                  )}

                {item.resolved.roadmapDay?.milestone && (
                  <div
                    title={item.resolved.roadmapDay.milestone}
                    className="mt-2 flex w-full min-w-0 max-w-full items-center gap-1.5 overflow-hidden text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md"
                  >
                    <Flag className="w-3 h-3 shrink-0" />
                    <span className="truncate min-w-0 flex-1">
                      {item.resolved.roadmapDay.milestone}
                    </span>
                  </div>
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
