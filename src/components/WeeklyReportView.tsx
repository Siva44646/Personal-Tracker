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

  const report = useMemo(
    () => generateWeeklyReport(state, weekStart, todayStr),
    [state, weekStart, todayStr]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Weekly Report
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {mode === 'journey-week'
              ? `Week ${weekIndex + 1} of ${totalWeeks} · `
              : 'Rolling 7 Days · '}
            {formatShortDate(report.weekStart)} – {formatShortDate(report.weekEnd)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl p-1 bg-white/[0.05] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setMode('journey-week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                mode === 'journey-week'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Journey Weeks
            </button>
            <button
              type="button"
              onClick={() => setMode('rolling-7d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                mode === 'rolling-7d'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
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
                className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <select
                value={weekIndex}
                onChange={(e) => setWeekIndex(Number(e.target.value))}
                aria-label="Select journey week"
                className="px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs font-medium"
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
                className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Weekly Completion"
          value={`${report.overallWeeklyPercent}%`}
          subtext={`${report.totalTasksCompleted}/${report.totalTasksPlanned} tasks · ${report.totalFocusedHours}h study`}
          icon={<BarChart3 className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label="DSA Problems"
          value={report.dsaSolvedInWeek}
          subtext={`${report.dsaIndependentInWeek} solved independently`}
          icon={<Code2 className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="Exercise Consistency"
          value={`${report.exerciseCompletedDays}/7`}
          subtext={`${Math.round((report.exerciseCompletedDays / 7) * 100)}% of week`}
          icon={<Dumbbell className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-4"
          label="English Practice"
          value={`${report.englishConsistencyPercent}%`}
          subtext={`${report.englishCompletedDays}/7 active days`}
          icon={<MessageSquare className="w-5 h-5" />}
        />
        <StatCard
          label="Job Applications"
          value={report.jobApplicationsInWeek}
          subtext="Submitted this week"
          icon={<Briefcase className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-white" />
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
                  <span className="font-medium text-zinc-300 group-hover:text-white transition-colors">
                    {formatWeekdayShort(pt.date)} · {formatShortDate(pt.date)}
                  </span>
                  <span className="font-mono-num text-zinc-400">
                    {pt.completedCount}/{pt.totalCount} tasks ·{' '}
                    <strong className="text-white">{pt.completionPercent}%</strong>
                  </span>
                </div>
                <ProgressBar
                  percent={pt.completionPercent}
                  colorClass={
                    pt.completionPercent >= 80 ? 'bg-emerald-400' : 'bg-white'
                  }
                  heightClass="h-2"
                />
              </button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            <h2 className="text-base font-semibold text-white mb-4">
              Performance Insights
            </h2>
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Strongest Area</span>
                </div>
                <p className="mt-1 text-sm font-bold text-white">
                  {report.strongestArea.label} ({report.strongestArea.score}%)
                </p>
                <p className="text-xs text-zinc-400">{report.strongestArea.detail}</p>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Weakest Area</span>
                </div>
                <p className="mt-1 text-sm font-bold text-white">
                  {report.weakestArea.label} ({report.weakestArea.score}%)
                </p>
                <p className="text-xs text-zinc-400">{report.weakestArea.detail}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-white" />
              <span>Suggested Priorities for Next Week</span>
            </h2>
            <ul className="space-y-2">
              {report.suggestedPriorities.map((prio, idx) => (
                <li
                  key={`${prio}-${idx}`}
                  className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                  <span>{prio}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Parallel Habits Summary Strip */}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-white mb-4">
          Weekly Parallel Habits Consistency
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
            <p className="text-[11px] text-zinc-400">AI Automation / n8n (90m)</p>
            <p className="mt-1 text-lg font-bold font-mono-num text-white">
              {report.n8nDaysInWeek} / 7 days
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
            <p className="text-[11px] text-zinc-400">Aptitude (5–10 Qs)</p>
            <p className="mt-1 text-lg font-bold font-mono-num text-white">
              {report.aptitudeDaysInWeek} / 7 days
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
            <p className="text-[11px] text-zinc-400">SQL (3 queries from D16)</p>
            <p className="mt-1 text-lg font-bold font-mono-num text-white">
              {report.sqlDaysInWeek} / 7 days
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
            <p className="text-[11px] text-zinc-400">Java Revision (2x/week)</p>
            <p className="mt-1 text-lg font-bold font-mono-num text-white">
              {report.javaRevisionDaysInWeek} / 2 sessions
            </p>
          </div>
        </div>

        <h2 className="text-base font-semibold text-white mb-4">
          Subject-Wise Learning Progress
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {report.subjectProgress.map((sub) => (
            <div
              key={sub.id}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white truncate">{sub.name}</span>
                <span className="font-mono-num font-bold text-white">
                  {sub.percent}%
                </span>
              </div>
              <ProgressBar percent={sub.percent} colorHex={sub.color} heightClass="h-1.5" />
              <p className="text-[11px] text-zinc-400 font-mono-num">
                {sub.completedTopics}/{sub.totalTopics} done · {sub.inProgressTopics} active
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
