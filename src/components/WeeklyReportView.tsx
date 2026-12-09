import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Dumbbell,
  MessageSquare,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import {
  addDays,
  formatShortDate,
  formatWeekdayShort,
  getJourneyDayInfo,
} from '../utils/date';
import { generateWeeklyReport } from '../utils/trackerEngine';
import { Card, ProgressBar, StatCard } from './ui/Cards';

export const WeeklyReportView: React.FC = () => {
  const { state, todayStr, setSelectedDate, setActiveTab } = useTracker();

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    todayStr
  );

  const totalWeeks = Math.max(1, Math.ceil(journey.targetDays / 7));
  const initialWeekIndex = journey.isBeforeStart
    ? 0
    : Math.min(totalWeeks - 1, Math.floor((journey.currentDay - 1) / 7));

  const [mode, setMode] = useState<'journey-week' | 'rolling-7d'>('journey-week');
  const [weekIndex, setWeekIndex] = useState<number>(initialWeekIndex);

  const weekStart = useMemo(() => {
    if (mode === 'rolling-7d') {
      return addDays(todayStr, -6);
    }
    return addDays(state.settings.startDate, weekIndex * 7);
  }, [mode, todayStr, state.settings.startDate, weekIndex]);

  const report = useMemo(() => generateWeeklyReport(state, weekStart), [state, weekStart]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Weekly Report
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {mode === 'journey-week'
              ? `Week ${weekIndex + 1} of ${totalWeeks} · `
              : 'Rolling 7 Days · '}
            {formatShortDate(report.weekStart)} – {formatShortDate(report.weekEnd)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setMode('journey-week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                mode === 'journey-week'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Journey Weeks
            </button>
            <button
              type="button"
              onClick={() => setMode('rolling-7d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                mode === 'rolling-7d'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Last 7 Days
            </button>
          </div>

          {mode === 'journey-week' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={weekIndex <= 0}
                onClick={() => setWeekIndex((w) => Math.max(0, w - 1))}
                aria-label="Previous week"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <select
                value={weekIndex}
                onChange={(e) => setWeekIndex(Number(e.target.value))}
                aria-label="Select journey week"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
              >
                {Array.from({ length: totalWeeks }, (_, idx) => {
                  const startDay = idx * 7 + 1;
                  const endDay = Math.min((idx + 1) * 7, journey.targetDays);
                  return (
                    <option key={idx} value={idx}>
                      Week {idx + 1} (Days {startDay}–{endDay})
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                disabled={weekIndex >= totalWeeks - 1}
                onClick={() => setWeekIndex((w) => Math.min(totalWeeks - 1, w + 1))}
                aria-label="Next week"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Primary Weekly KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Weekly Completion"
          value={`${report.overallWeeklyPercent}%`}
          subtext={`${report.totalTasksCompleted}/${report.totalTasksPlanned} tasks · ${report.totalFocusedHours}h study`}
          icon={<BarChart3 className="w-5 h-5" />}
          accentClass="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          label="DSA Problems"
          value={report.dsaSolvedInWeek}
          subtext={`${report.dsaIndependentInWeek} solved independently`}
          icon={<Code2 className="w-5 h-5" />}
          accentClass="bg-violet-500/10 text-violet-600 dark:text-violet-400"
        />
        <StatCard
          label="Exercise Consistency"
          value={`${report.exerciseCompletedDays}/7`}
          subtext={`${Math.round((report.exerciseCompletedDays / 7) * 100)}% of week`}
          icon={<Dumbbell className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="English Practice"
          value={`${report.englishConsistencyPercent}%`}
          subtext={`${report.englishCompletedDays}/7 active days`}
          icon={<MessageSquare className="w-5 h-5" />}
          accentClass="bg-sky-500/10 text-sky-600 dark:text-sky-400"
        />
        <StatCard
          label="Job Applications"
          value={report.jobApplicationsInWeek}
          subtext="Submitted this week"
          icon={<Briefcase className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
      </div>

      {/* Strongest / Weakest & Daily Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            <span>Daily Completion Breakdown</span>
          </h2>
          <div className="space-y-3">
            {report.dailyPoints.map((pt) => (
              <button
                key={pt.date}
                type="button"
                onClick={() => {
                  setSelectedDate(pt.date);
                  setActiveTab('checklist');
                }}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-500">
                    {formatWeekdayShort(pt.date)} · {formatShortDate(pt.date)}
                  </span>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {pt.completedCount}/{pt.totalCount} tasks ·{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {pt.completionPercent}%
                    </strong>
                  </span>
                </div>
                <ProgressBar
                  percent={pt.completionPercent}
                  colorClass={
                    pt.completionPercent >= 80
                      ? 'bg-emerald-500'
                      : pt.completionPercent >= 40
                      ? 'bg-indigo-500'
                      : 'bg-amber-500'
                  }
                  heightClass="h-2"
                />
              </button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
              Performance Insights
            </h2>
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Strongest Area</span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {report.strongestArea.label} ({report.strongestArea.score}%)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {report.strongestArea.detail}
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Weakest Area</span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {report.weakestArea.label} ({report.weakestArea.score}%)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {report.weakestArea.detail}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>Suggested Priorities for Next Week</span>
            </h2>
            <ul className="space-y-2">
              {report.suggestedPriorities.map((prio, idx) => (
                <li
                  key={`${prio}-${idx}`}
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                  <span>{prio}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Subject-wise Learning Progress Snapshot */}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Subject-Wise Learning Progress
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {report.subjectProgress.map((sub) => (
            <div
              key={sub.id}
              className="rounded-xl border border-slate-200/70 dark:border-slate-800/70 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {sub.name}
                </span>
                <span className="font-mono-num font-bold">{sub.percent}%</span>
              </div>
              <ProgressBar percent={sub.percent} colorHex={sub.color} heightClass="h-1.5" />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                {sub.completedTopics}/{sub.totalTopics} done · {sub.inProgressTopics} active
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
