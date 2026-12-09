import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import React from 'react';
import { useTracker } from '../context/TrackerContext';
import {
  formatDisplayDate,
  formatDuration,
  formatShortDate,
  formatTime12h,
  formatWeekdayShort,
  getJourneyDayInfo,
} from '../utils/date';
import {
  calculateDsaStats,
  calculateJourneyProgress,
  calculateStreaks,
  calculateSubjectProgress,
  getActivePhaseForDay,
  getDailyMotivation,
  getDayTaskStats,
  getOrCreateDailyLog,
  getWeeklyChartSeries,
} from '../utils/trackerEngine';
import { Card, ProgressBar, StatCard } from './ui/Cards';

export const DashboardView: React.FC = () => {
  const { state, todayStr, setSelectedDate, setActiveTab, toggleTaskQuick } =
    useTracker();

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    todayStr
  );

  const todayLog = getOrCreateDailyLog(state, todayStr);
  const todayStats = getDayTaskStats(todayLog.tasks);
  const overall = calculateJourneyProgress(state);
  const streaks = calculateStreaks(state, todayStr);
  const subjectProgress = calculateSubjectProgress(state.subjects);
  const weeklySeries = getWeeklyChartSeries(state, todayStr, 7);
  const dsaStats = calculateDsaStats(state.dsaProblems);
  const activePhase = getActivePhaseForDay(state.phases, journey.currentDay || 1);
  const motivation = getDailyMotivation(todayStr, todayStats.completionPercent);

  const nextPendingTasks = todayLog.tasks
    .filter((t) => t.status === 'pending')
    .slice(0, 4);

  const journeyDayHeadline = journey.isBeforeStart
    ? `Starts in ${journey.daysUntilStart} day${journey.daysUntilStart === 1 ? '' : 's'} · Day 0 of ${journey.targetDays}`
    : journey.isAfterEnd
    ? `Journey Completed · Day ${journey.targetDays} of ${journey.targetDays}`
    : `Day ${journey.currentDay} of ${journey.targetDays}`;

  const openDateInChecklist = (dateStr: string) => {
    setSelectedDate(dateStr);
    setActiveTab('checklist');
  };

  return (
    <div className="space-y-6">
      {/* Header / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.06] text-white border border-white/[0.12]">
            <Calendar className="w-3.5 h-3.5 text-white" />
            <span>{journeyDayHeadline}</span>
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Welcome back, {state.settings.userName || 'Developer'}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {formatDisplayDate(todayStr)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {journey.isBeforeStart && (
            <button
              type="button"
              onClick={() => openDateInChecklist(state.settings.startDate)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-white/[0.14] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09] hover:text-white transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Preview Day 1 ({formatShortDate(state.settings.startDate)})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => openDateInChecklist(todayStr)}
            className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
          >
            <span>Open Today&apos;s Checklist</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Minimal Motivational Banner */}
      <Card className="p-4 sm:px-5 border-white/[0.1]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-sm text-zinc-200">
            <Sparkles className="w-4 h-4 text-white shrink-0" />
            <span className="font-medium">{motivation}</span>
          </div>
          {activePhase && (
            <span className="text-xs font-medium text-zinc-400 shrink-0">
              {activePhase.name}: {activePhase.title} (Days {activePhase.startDay}–{activePhase.endDay})
            </span>
          )}
        </div>
      </Card>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Today's Completion"
          value={`${todayStats.completionPercent}%`}
          subtext={`${todayStats.completedCount} / ${todayStats.totalCount} tasks · ${formatDuration(todayStats.focusedStudyMinutes)} studied`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label={`Overall ${journey.targetDays}-Day Progress`}
          value={`${overall.overallPercent}%`}
          subtext={`${overall.totalCompletedTasks} / ${overall.totalPlannedTasks} journey tasks`}
          icon={<Target className="w-5 h-5" />}
          accentClass="bg-white/[0.08] text-white border border-white/[0.12]"
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="Current Streak"
          value={`${streaks.currentStreak}d`}
          subtext={`Longest: ${streaks.longestStreak} day${streaks.longestStreak === 1 ? '' : 's'} (≥${state.settings.streakThresholdPercent}%)`}
          icon={<Flame className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-4"
          label="Days Remaining"
          value={journey.daysRemaining}
          subtext={
            journey.isBeforeStart
              ? `Starts ${formatShortDate(state.settings.startDate)}`
              : `Ends ${formatShortDate(journey.endDate)}`
          }
          icon={<Clock className="w-5 h-5" />}
          accentClass="bg-white/[0.08] text-zinc-200 border border-white/[0.12]"
        />
      </div>

      {/* Charts Row: Weekly Progress + Subject-Wise Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-white" />
                <span>7-Day Execution Trend</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Daily checklist completion % across the past 7 days
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="text-xs font-medium text-white/90 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Weekly Report →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 pt-4">
            {weeklySeries.map((point) => {
              const isToday = point.date === todayStr;
              const barHeight = Math.max(point.completionPercent, 4);
              return (
                <button
                  key={point.date}
                  type="button"
                  onClick={() => openDateInChecklist(point.date)}
                  title={`${formatShortDate(point.date)}: ${point.completionPercent}% (${point.completedCount}/${point.totalCount} tasks)`}
                  className="group flex flex-col items-center h-full justify-end gap-1.5 cursor-pointer"
                >
                  <span className="text-[11px] font-mono-num font-medium text-zinc-400 group-hover:text-white transition-colors">
                    {point.completionPercent}%
                  </span>
                  <div className="w-full max-w-[38px] flex-1 bg-white/[0.05] border border-white/[0.06] rounded-lg overflow-hidden flex items-end p-0.5">
                    <div
                      className={`w-full rounded-md transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        point.completionPercent >= 80
                          ? 'bg-emerald-400'
                          : point.completionPercent >= 40
                          ? 'bg-white'
                          : point.completionPercent > 0
                          ? 'bg-zinc-400'
                          : 'bg-white/[0.08]'
                      }`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <p
                      className={`text-[11px] font-medium ${
                        isToday ? 'text-white font-semibold' : 'text-zinc-500'
                      }`}
                    >
                      {formatWeekdayShort(point.date)}
                    </p>
                    <p className="text-[10px] text-zinc-500 font-mono-num">
                      {formatShortDate(point.date)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Subject-Wise Progress
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Calculated from Learning Tracker topics
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('learning')}
              className="text-xs font-medium text-white/90 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Update Topics →
            </button>
          </div>

          <div className="space-y-3.5">
            {subjectProgress.map((sub) => (
              <div key={sub.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-200">{sub.name}</span>
                  <span className="font-mono-num text-zinc-400">
                    {sub.completedTopics}/{sub.totalTopics} ·{' '}
                    <strong className="text-white">{sub.percent}%</strong>
                  </span>
                </div>
                <ProgressBar percent={sub.percent} colorHex={sub.color} heightClass="h-2" />
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.08] grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
              <p className="text-[11px] text-zinc-400">DSA Solved</p>
              <p className="text-base font-semibold font-mono-num text-white mt-0.5">
                {dsaStats.totalSolved}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
              <p className="text-[11px] text-zinc-400">Applications</p>
              <p className="text-base font-semibold font-mono-num text-white mt-0.5">
                {state.jobApplications.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
              <p className="text-[11px] text-zinc-400">Study Hours</p>
              <p className="text-base font-semibold font-mono-num text-white mt-0.5">
                {Math.round((overall.totalFocusedMinutes / 60) * 10) / 10}h
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* 90-Day Roadmap Visual Phase Timeline */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-white" />
              <span>{journey.targetDays}-Day Roadmap Phases</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Visual timeline with current journey position highlighted · Editable in Learning Tracker
            </p>
          </div>
          <span className="text-xs font-mono-num text-zinc-400">
            {journey.isBeforeStart
              ? `Day 0 / ${journey.targetDays}`
              : `Day ${journey.currentDay} / ${journey.targetDays}`}
          </span>
        </div>

        <div className="mb-5">
          <ProgressBar
            percent={
              journey.targetDays > 0
                ? Math.min(100, Math.round((journey.currentDay / journey.targetDays) * 100))
                : 0
            }
            colorClass="bg-white"
            heightClass="h-2.5"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {state.phases.map((phase) => {
            const isCurrent =
              !journey.isBeforeStart &&
              journey.currentDay >= phase.startDay &&
              journey.currentDay <= phase.endDay;
            const isPast = !journey.isBeforeStart && journey.currentDay > phase.endDay;
            return (
              <div
                key={phase.id}
                className={`rounded-xl border p-4 transition-all duration-300 ${
                  isCurrent
                    ? 'border-white/35 bg-white/[0.05] luxury-active-ring'
                    : isPast
                    ? 'border-emerald-500/35 bg-emerald-500/[0.04]'
                    : 'border-white/[0.08] bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white">
                    {phase.name}
                  </span>
                  <span className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-full bg-white text-black font-semibold">
                    Days {phase.startDay}–{phase.endDay}
                  </span>
                </div>
                <h3 className="mt-2 font-semibold text-sm text-white">
                  {phase.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                  {phase.description}
                </p>
                {isCurrent && (
                  <p className="mt-2.5 text-[11px] font-semibold text-white">
                    ● Active Phase (Day {journey.currentDay})
                  </p>
                )}
                {isPast && (
                  <p className="mt-2.5 text-[11px] font-semibold text-emerald-400">
                    ✓ Phase Window Passed
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Bottom Row: Next Tasks Today + Daily Priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold text-white">Up Next Today</h2>
            <button
              type="button"
              onClick={() => openDateInChecklist(todayStr)}
              className="text-xs font-medium text-white/90 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Full Schedule ({todayStats.totalCount}) →
            </button>
          </div>

          {nextPendingTasks.length === 0 ? (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-sm text-emerald-300">
              All scheduled tasks for today have been addressed! Complete your Daily Review to wrap up.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {nextPendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => toggleTaskQuick(todayStr, task.id)}
                      aria-label={`Mark ${task.title} complete`}
                      className="h-4 w-4 rounded border-white/30 bg-black accent-white cursor-pointer"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-zinc-400 font-mono-num">
                        {formatTime12h(task.time)} · {formatDuration(task.durationMinutes)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.08] text-zinc-200">
                    {task.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold text-white">
              Daily Non-Negotiables
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="text-xs font-medium text-white/90 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Edit in Settings
            </button>
          </div>
          {state.settings.dailyPriorities.length === 0 ? (
            <p className="text-xs text-zinc-400">
              No daily priorities configured. Add them in Settings.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {state.settings.dailyPriorities.map((prio, idx) => (
                <li
                  key={`${prio}-${idx}`}
                  className="flex items-start gap-2.5 text-sm text-zinc-200"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                  <span>{prio}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};
