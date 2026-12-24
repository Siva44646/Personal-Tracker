import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Flame,
  FolderGit2,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import React from 'react';
import { useTracker } from '../context/TrackerContext';
import { HABIT_DEFINITIONS, TARGET_ROLES } from '../data/defaults';
import {
  formatDisplayDate,
  formatDuration,
  formatShortDate,
  formatWeekdayShort,
  getJourneyDayInfo,
} from '../utils/date';
import {
  calculateJourneyProgress,
  calculatePhaseProgress,
  calculateProjectsSummary,
  calculateStreaks,
  computeSequentialSchedule,
  getActivePhaseForDay,
  getCombinedDayProgress,
  getDailyMotivation,
  getLearningDayStats,
  getOrCreateHabitLog,
  getOrCreateLearningDayProgress,
  getWeeklyChartSeries,
  resolveDateToLearningDay,
} from '../utils/trackerEngine';
import { Card, ProgressBar, StatCard } from './ui/Cards';

export const DashboardView: React.FC = () => {
  const {
    state,
    todayStr,
    displayUsername,
    setSelectedDate,
    setActiveTab,
    toggleSubtopic,
    togglePracticalTask,
    toggleHabit,
  } = useTracker();

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    todayStr
  );

  const schedule = computeSequentialSchedule(state, todayStr);
  const currentDayNum = schedule.currentLearningDay;
  const currentSchedule = schedule.daySchedules[currentDayNum];
  const currentRoadmapDay =
    state.roadmapDays.find((d) => d.dayNumber === currentDayNum) ?? null;
  const currentDayProg = getOrCreateLearningDayProgress(state, currentDayNum);
  const currentLearningStats = getLearningDayStats(
    currentRoadmapDay,
    currentDayProg
  );

  const todayResolved = resolveDateToLearningDay(state, todayStr, todayStr);
  const todayCombined = getCombinedDayProgress(state, todayStr, todayStr);
  const todayHabits = getOrCreateHabitLog(state, todayStr);

  const overall = calculateJourneyProgress(state, todayStr);
  const phaseProgress = calculatePhaseProgress(state);
  const projectsSummary = calculateProjectsSummary(state.projects);
  const streaks = calculateStreaks(state, todayStr);
  const weeklySeries = getWeeklyChartSeries(state, todayStr, 7);
  const activePhase = getActivePhaseForDay(state.phases, currentDayNum);
  const motivation = getDailyMotivation(todayStr, todayCombined.completionPercent);

  const pendingPreviousDays = currentSchedule?.missedDates ?? [];
  const hasPendingPrevious = pendingPreviousDays.length > 0;

  const upcomingMilestones = state.roadmapDays
    .filter((d) => d.milestone && d.dayNumber >= currentDayNum)
    .slice(0, 4);

  const journeyDayHeadline = journey.isBeforeStart
    ? `Starts in ${journey.daysUntilStart} day${journey.daysUntilStart === 1 ? '' : 's'} · Day 0 of ${journey.targetDays}`
    : schedule.allDaysCompleted
    ? `Journey Completed · ${journey.targetDays} / ${journey.targetDays} Days`
    : `Current Learning Day: Day ${currentDayNum} of ${journey.targetDays}`;

  const scheduledTodayText = journey.isBeforeStart
    ? `Day 1 starts ${formatShortDate(state.settings.startDate)}`
    : todayResolved.dayNumber
    ? `Today (${formatShortDate(todayStr)}): Day ${todayResolved.dayNumber}${
        todayResolved.status === 'completed' ? ' (Completed)' : ''
      }`
    : `Today (${formatShortDate(todayStr)})`;

  const openDateInExecution = (dateStr: string) => {
    setSelectedDate(dateStr);
    setActiveTab('checklist');
  };

  return (
    <div className="space-y-6">
      {/* Header / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.06] text-white border border-white/[0.12]">
              <Calendar className="w-3.5 h-3.5 text-white" />
              <span>{journeyDayHeadline}</span>
            </span>
            {activePhase && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white text-black">
                {activePhase.name}: {activePhase.title}
              </span>
            )}
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono-num bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              {scheduledTodayText}
            </span>
          </div>
          <div className="mt-3 luxury-welcome-title">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-400">
              Welcome, <span className="text-white font-semibold">{displayUsername}</span>
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              AI Application Developer Command Center
            </h1>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Today: {formatDisplayDate(todayStr)} · Target Roles: {TARGET_ROLES.slice(0, 3).join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {journey.isBeforeStart && (
            <button
              type="button"
              onClick={() => openDateInExecution(state.settings.startDate)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-white/[0.14] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09] hover:text-white transition-all cursor-pointer"
            >
              <span>Preview Day 1 ({formatShortDate(state.settings.startDate)})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => openDateInExecution(todayStr)}
            className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
          >
            <span>Open Today&apos;s Execution</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pending Previous Days Notification (never forces tasks into future days) */}
      {hasPendingPrevious && (
        <Card className="p-4 sm:px-5 border-amber-500/40 bg-amber-500/[0.06]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold text-amber-200">
                  Pending Previous Day: Day {currentDayNum} was originally scheduled for{' '}
                  {formatShortDate(currentSchedule.plannedDate)}
                </p>
                <p className="text-zinc-300 mt-0.5">
                  Day {currentDayNum + 1} stays locked until you manually complete Day {currentDayNum}. Complete Day {currentDayNum} today ({formatShortDate(todayStr)}) or revisit {formatShortDate(pendingPreviousDays[0])}.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openDateInExecution(pendingPreviousDays[0])}
                className="px-3 py-1.5 rounded-xl border border-amber-400/40 text-amber-200 hover:bg-amber-500/15 text-xs font-medium cursor-pointer"
              >
                Open {formatShortDate(pendingPreviousDays[0])}
              </button>
              <button
                type="button"
                onClick={() => openDateInExecution(todayStr)}
                className="luxury-btn-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Complete Today
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Minimal Motivational Banner */}
      <Card className="p-4 sm:px-5 border-white/[0.1]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-sm text-zinc-200">
            <Sparkles className="w-4 h-4 text-white shrink-0" />
            <span className="font-medium">{motivation}</span>
          </div>
          <span className="text-xs font-mono-num text-zinc-400 shrink-0">
            Start {formatShortDate(state.settings.startDate)} → Est. End {formatShortDate(schedule.projectedEndDate)}
          </span>
        </div>
      </Card>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Current Learning Day"
          value={`Day ${currentDayNum}/${journey.targetDays}`}
          subtext={
            currentDayProg.completed
              ? `All ${journey.targetDays} days completed!`
              : `${currentLearningStats.completedLearningTasks}/${currentLearningStats.totalLearningTasks} tasks · Planned ${formatShortDate(currentSchedule?.plannedDate ?? todayStr)}`
          }
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label="Completed Days"
          value={`${overall.completedDaysCount} / ${journey.targetDays}`}
          subtext={`Overall curriculum mastery: ${overall.overallPercent}%`}
          icon={<Target className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="Study Hours Completed"
          value={`${Math.round((overall.totalFocusedMinutes / 60) * 10) / 10}h`}
          subtext={`Today: ${formatDuration(todayCombined.studyMinutes)}`}
          icon={<Clock className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-4"
          label="Daily Streak"
          value={`${streaks.currentStreak}d`}
          subtext={`Longest: ${streaks.longestStreak}d`}
          icon={<Flame className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        />
      </div>

      {/* Secondary KPI Strip: Missed Days, Jobs, Projects */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className="text-left cursor-pointer"
        >
          <StatCard
            label="Missed Days"
            value={overall.missedDaysCount}
            subtext={
              overall.missedDaysCount === 0
                ? 'On schedule — zero missed dates'
                : 'Click to inspect missed dates in Calendar'
            }
            icon={<AlertTriangle className="w-5 h-5" />}
            accentClass={
              overall.missedDaysCount > 0
                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                : 'bg-white/[0.06] text-zinc-300 border border-white/[0.08]'
            }
          />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          className="text-left cursor-pointer"
        >
          <StatCard
            label="Job Applications"
            value={state.jobApplications.length}
            subtext={`${
              state.jobApplications.filter((j) => j.status === 'Interview').length
            } interviews · Target 3–5/day`}
            icon={<Briefcase className="w-5 h-5" />}
          />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('projects')}
          className="text-left cursor-pointer"
        >
          <StatCard
            label="Projects Completed"
            value={`${projectsSummary.completedProjects} / ${projectsSummary.totalProjects}`}
            subtext={`${projectsSummary.overallProjectPercent}% overall milestone progress`}
            icon={<FolderGit2 className="w-5 h-5" />}
            accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          />
        </button>
      </div>

      {/* Current Learning Day's Tasks + Daily Parallel Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Current Learning Day (Day {currentDayNum} · Planned {formatShortDate(currentSchedule?.plannedDate ?? todayStr)})
              </span>
              <h2 className="mt-1 text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-white shrink-0" />
                <span>
                  {currentRoadmapDay
                    ? `Day ${currentRoadmapDay.dayNumber}: ${currentRoadmapDay.mainTopic}`
                    : 'Roadmap Complete'}
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openDateInExecution(todayStr)}
              className="text-xs font-medium text-white underline underline-offset-4 shrink-0 cursor-pointer"
            >
              Full Workspace →
            </button>
          </div>

          {currentRoadmapDay && (
            <>
              <ProgressBar
                percent={currentLearningStats.learningPercent}
                colorClass="bg-white"
                heightClass="h-2"
              />

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Subtopics Checklist
                </p>
                <div className="space-y-1.5">
                  {currentRoadmapDay.subtopics.map((sub, idx) => {
                    const checked = Boolean(currentDayProg.subtopicsCompleted[idx]);
                    return (
                      <button
                        key={`${sub}-${idx}`}
                        type="button"
                        onClick={() => toggleSubtopic(currentDayNum, idx)}
                        className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] transition-colors cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                            checked
                              ? 'bg-white border-white text-black luxury-check-active'
                              : 'border-white/25'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <span
                          className={`text-xs sm:text-sm ${
                            checked ? 'line-through text-zinc-500' : 'text-zinc-100'
                          }`}
                        >
                          {sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.12] bg-white/[0.03] p-3.5 space-y-2">
                <button
                  type="button"
                  onClick={() => togglePracticalTask(currentDayNum)}
                  className="w-full text-left flex items-start gap-2.5 cursor-pointer"
                >
                  <span
                    className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                      currentDayProg.practicalCompleted
                        ? 'bg-emerald-400 border-emerald-400 text-black luxury-check-active'
                        : 'border-white/30'
                    }`}
                  >
                    {currentDayProg.practicalCompleted && (
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    )}
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Practical Coding Task · {formatDuration(currentRoadmapDay.estimatedMinutes)}
                    </p>
                    <p
                      className={`mt-1 text-xs sm:text-sm font-medium ${
                        currentDayProg.practicalCompleted
                          ? 'line-through text-zinc-500'
                          : 'text-white'
                      }`}
                    >
                      {currentRoadmapDay.practicalTask}
                    </p>
                  </div>
                </button>
                <p className="text-xs text-zinc-400 pl-6">
                  <strong className="text-zinc-300">Expected output:</strong>{' '}
                  {currentRoadmapDay.expectedOutput}
                </p>
                {currentRoadmapDay.resourceLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-6 pt-1">
                    {currentRoadmapDay.resourceLinks.map((res) => (
                      <a
                        key={res.url}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-zinc-200 hover:text-white hover:border-white/30"
                      >
                        <span>{res.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </Card>

        {/* Daily Parallel Habits */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">
                Today&apos;s Parallel Habits ({formatShortDate(todayStr)})
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {todayCombined.habitStats.completedRequiredCount}/{todayCombined.habitStats.totalRequiredCount} daily targets complete
              </p>
            </div>
            <span className="text-xs font-mono-num px-2.5 py-0.5 rounded-full bg-white text-black font-semibold">
              {todayCombined.habitStats.completionPercent}%
            </span>
          </div>

          <ProgressBar
            percent={todayCombined.habitStats.completionPercent}
            colorClass="bg-emerald-400"
            heightClass="h-2"
          />

          <div className="space-y-2">
            {HABIT_DEFINITIONS.map((def) => {
              const entry = todayHabits.habits[def.key];
              const isLockedByDay =
                def.startsAtDay !== undefined && currentDayNum < def.startsAtDay;

              return (
                <div
                  key={def.key}
                  className={`p-3 rounded-xl border transition-colors ${
                    entry.completed
                      ? 'border-white/25 bg-white/[0.05]'
                      : 'border-white/[0.08] bg-white/[0.02]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleHabit(todayStr, def.key)}
                    className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                          entry.completed
                            ? 'bg-white border-white text-black luxury-check-active'
                            : 'border-white/25'
                        }`}
                      >
                        {entry.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs sm:text-sm font-medium ${
                            entry.completed ? 'line-through text-zinc-400' : 'text-white'
                          }`}
                        >
                          {def.title}
                        </p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {def.targetSummary}
                        </p>
                      </div>
                    </div>

                    {isLockedByDay ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-400 shrink-0">
                        Starts Day {def.startsAtDay}
                      </span>
                    ) : def.weeklyTarget ? (
                      <span className="text-[10px] font-mono-num px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300 shrink-0">
                        {todayCombined.habitStats.javaWeekCount}/{def.weeklyTarget} wk
                      </span>
                    ) : null}
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Phase-Wise Progress (7 Phases) + Upcoming Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-white" />
                <span>7-Phase AI Roadmap Progress</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Sequential day completion across all 7 phases
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              className="text-xs font-medium text-white underline underline-offset-4 cursor-pointer"
            >
              90-Day Calendar →
            </button>
          </div>

          <div className="space-y-3">
            {phaseProgress.map(({ phase, completedDays, totalDays, percent }) => {
              const isCurrent =
                currentDayNum >= phase.startDay && currentDayNum <= phase.endDay;
              return (
                <div key={phase.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-semibold truncate ${
                          isCurrent ? 'text-white' : 'text-zinc-300'
                        }`}
                      >
                        {phase.name}: {phase.title}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-black shrink-0">
                          Current
                        </span>
                      )}
                    </div>
                    <span className="font-mono-num text-zinc-400 shrink-0">
                      Days {phase.startDay}–{phase.endDay} · {completedDays}/{totalDays}d ·{' '}
                      <strong className="text-white">{percent}%</strong>
                    </span>
                  </div>
                  <ProgressBar
                    percent={percent}
                    colorClass={isCurrent ? 'bg-white' : 'bg-zinc-400'}
                    heightClass="h-2"
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Flag className="w-4 h-4 text-amber-400" />
              <span>Upcoming Milestones</span>
            </h2>
            {upcomingMilestones.length === 0 ? (
              <p className="text-xs text-zinc-400">All 90-day milestones reached!</p>
            ) : (
              <div className="space-y-2.5">
                {upcomingMilestones.map((m) => {
                  const schedDate =
                    schedule.daySchedules[m.dayNumber]?.activeDate ?? todayStr;
                  return (
                    <button
                      key={m.dayNumber}
                      type="button"
                      onClick={() => openDateInExecution(schedDate)}
                      className="w-full text-left p-3 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num text-zinc-400">
                        <span className="text-white font-semibold">Day {m.dayNumber}</span>
                        <span>Est. {formatShortDate(schedDate)}</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-zinc-100">
                        {m.milestone}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-white" />
                <span>7-Day Execution Trend</span>
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('reports')}
                className="text-xs text-white underline underline-offset-4 cursor-pointer"
              >
                Report →
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-32 pt-2">
              {weeklySeries.map((pt) => {
                const isToday = pt.date === todayStr;
                const barH = Math.max(pt.completionPercent, 5);
                return (
                  <button
                    key={pt.date}
                    type="button"
                    onClick={() => openDateInExecution(pt.date)}
                    className="group flex flex-col items-center h-full justify-end gap-1 cursor-pointer"
                  >
                    <span className="text-[10px] font-mono-num text-zinc-400 group-hover:text-white">
                      {pt.completionPercent}%
                    </span>
                    <div className="w-full flex-1 bg-white/[0.05] rounded-md overflow-hidden flex items-end p-0.5">
                      <div
                        className={`w-full rounded-sm transition-all duration-500 ${
                          pt.completionPercent >= 80
                            ? 'bg-emerald-400'
                            : pt.completionPercent > 0
                            ? 'bg-white'
                            : 'bg-white/[0.08]'
                        }`}
                        style={{ height: `${barH}%` }}
                      />
                    </div>
                    <span
                      className={`text-[10px] ${
                        isToday ? 'text-white font-semibold' : 'text-zinc-500'
                      }`}
                    >
                      {formatWeekdayShort(pt.date)}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
