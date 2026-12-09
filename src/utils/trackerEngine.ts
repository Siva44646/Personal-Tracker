import { MOTIVATIONAL_MESSAGES } from '../data/defaults';
import type {
  AppState,
  DailyLog,
  DailyTaskItem,
  DsaProblem,
  EnglishDailyLog,
  EnglishTemplateItem,
  FitnessDailyLog,
  JourneyPhase,
  ScheduleTemplateItem,
  SubjectTrack,
} from '../types/tracker';
import { addDays, diffDays, getJourneyDayInfo } from './date';

export function createId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function sortTasksByTime<T extends { time: string }>(tasks: T[]): T[] {
  return [...tasks].sort((a, b) => a.time.localeCompare(b.time));
}

export function createDailyLogFromTemplate(
  date: string,
  templates: ScheduleTemplateItem[]
): DailyLog {
  const now = new Date().toISOString();
  const tasks: DailyTaskItem[] = sortTasksByTime(templates.filter((t) => t.active)).map(
    (tpl) => ({
      id: `${date}-${tpl.id}`,
      templateId: tpl.id,
      time: tpl.time,
      title: tpl.title,
      durationMinutes: tpl.durationMinutes,
      category: tpl.category,
      isStudyTask: tpl.isStudyTask,
      status: 'pending',
      notes: '',
    })
  );

  return {
    date,
    tasks,
    review: {
      learnedToday: '',
      biggestDifficulty: '',
      improveTomorrow: '',
      tomorrowPriorities: [],
    },
    createdAt: now,
    updatedAt: now,
  };
}

export function getOrCreateDailyLog(state: AppState, date: string): DailyLog {
  const existing = state.dailyLogs[date];
  if (existing) return existing;
  return createDailyLogFromTemplate(date, state.scheduleTemplates);
}

/**
 * Syncs schedule template changes onto a specific day's log WITHOUT deleting
 * or overwriting tasks that the user has already started, completed, or customized.
 */
export function syncTemplateToDailyLog(
  log: DailyLog,
  templates: ScheduleTemplateItem[]
): DailyLog {
  const activeTemplates = templates.filter((t) => t.active);
  const activeMap = new Map(activeTemplates.map((t) => [t.id, t]));

  // Keep all non-pending (touched/historical) tasks and custom tasks untouched;
  // update only pending template-linked tasks if their template still exists.
  const updatedTasks: DailyTaskItem[] = [];
  const seenTemplateIds = new Set<string>();

  for (const task of log.tasks) {
    if (!task.templateId) {
      updatedTasks.push(task);
      continue;
    }

    if (task.status !== 'pending') {
      updatedTasks.push(task);
      seenTemplateIds.add(task.templateId);
      continue;
    }

    const matchingTemplate = activeMap.get(task.templateId);
    if (matchingTemplate) {
      updatedTasks.push({
        ...task,
        time: matchingTemplate.time,
        title: matchingTemplate.title,
        durationMinutes: matchingTemplate.durationMinutes,
        category: matchingTemplate.category,
        isStudyTask: matchingTemplate.isStudyTask,
      });
      seenTemplateIds.add(task.templateId);
    }
    // If template was deleted/deactivated and task is still pending, omit it.
  }

  for (const tpl of activeTemplates) {
    if (!seenTemplateIds.has(tpl.id)) {
      updatedTasks.push({
        id: `${log.date}-${tpl.id}-${Math.random().toString(36).slice(2, 5)}`,
        templateId: tpl.id,
        time: tpl.time,
        title: tpl.title,
        durationMinutes: tpl.durationMinutes,
        category: tpl.category,
        isStudyTask: tpl.isStudyTask,
        status: 'pending',
        notes: '',
      });
    }
  }

  return {
    ...log,
    tasks: sortTasksByTime(updatedTasks),
    updatedAt: new Date().toISOString(),
  };
}

export interface DayTaskStats {
  totalCount: number;
  completedCount: number;
  partialCount: number;
  missedCount: number;
  pendingCount: number;
  earnedCredits: number;
  completionPercent: number;
  focusedStudyMinutes: number;
  plannedStudyMinutes: number;
}

export function getDayTaskStats(tasks: DailyTaskItem[]): DayTaskStats {
  const totalCount = tasks.length;
  let completedCount = 0;
  let partialCount = 0;
  let missedCount = 0;
  let pendingCount = 0;
  let focusedStudyMinutes = 0;
  let plannedStudyMinutes = 0;

  for (const task of tasks) {
    if (task.isStudyTask) {
      plannedStudyMinutes += task.durationMinutes;
    }

    if (task.status === 'completed') {
      completedCount += 1;
      if (task.isStudyTask) {
        focusedStudyMinutes += task.actualMinutes ?? task.durationMinutes;
      }
    } else if (task.status === 'partial') {
      partialCount += 1;
      if (task.isStudyTask) {
        focusedStudyMinutes +=
          task.actualMinutes ?? Math.round(task.durationMinutes * 0.5);
      }
    } else if (task.status === 'missed') {
      missedCount += 1;
    } else {
      pendingCount += 1;
    }
  }

  const earnedCredits = completedCount + partialCount * 0.5;
  const completionPercent =
    totalCount > 0 ? Math.round((earnedCredits / totalCount) * 100) : 0;

  return {
    totalCount,
    completedCount,
    partialCount,
    missedCount,
    pendingCount,
    earnedCredits,
    completionPercent,
    focusedStudyMinutes,
    plannedStudyMinutes,
  };
}

export interface JourneyProgressSummary {
  overallPercent: number;
  totalEarnedCredits: number;
  totalCompletedTasks: number;
  totalPlannedTasks: number;
  loggedDaysCount: number;
  totalFocusedMinutes: number;
}

export function calculateJourneyProgress(state: AppState): JourneyProgressSummary {
  const { startDate, targetDays } = state.settings;
  const info = getJourneyDayInfo(startDate, targetDays, startDate);
  const activeTemplateCount = state.scheduleTemplates.filter((t) => t.active).length;

  let totalEarnedCredits = 0;
  let totalCompletedTasks = 0;
  let totalPlannedTasks = 0;
  let loggedDaysCount = 0;
  let totalFocusedMinutes = 0;

  for (const dateStr of info.journeyDates) {
    const log = state.dailyLogs[dateStr];
    if (log) {
      loggedDaysCount += 1;
      const stats = getDayTaskStats(log.tasks);
      totalEarnedCredits += stats.earnedCredits;
      totalCompletedTasks += stats.completedCount;
      totalPlannedTasks += stats.totalCount;
      totalFocusedMinutes += stats.focusedStudyMinutes;
    } else {
      totalPlannedTasks += activeTemplateCount;
    }
  }

  const overallPercent =
    totalPlannedTasks > 0
      ? Math.round((totalEarnedCredits / totalPlannedTasks) * 100)
      : 0;

  return {
    overallPercent,
    totalEarnedCredits,
    totalCompletedTasks,
    totalPlannedTasks,
    loggedDaysCount,
    totalFocusedMinutes,
  };
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  qualifyingDatesCount: number;
}

export function calculateStreaks(state: AppState, todayDateStr: string): StreakStats {
  const threshold = state.settings.streakThresholdPercent;
  const qualifyingDates = new Set<string>();

  for (const [dateStr, log] of Object.entries(state.dailyLogs)) {
    const stats = getDayTaskStats(log.tasks);
    if (stats.totalCount > 0 && stats.completionPercent >= threshold) {
      qualifyingDates.add(dateStr);
    }
  }

  if (qualifyingDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0, qualifyingDatesCount: 0 };
  }

  const sortedDates = Array.from(qualifyingDates).sort();
  let longestStreak = 0;
  let run = 0;
  let prevDate: string | null = null;

  for (const d of sortedDates) {
    if (prevDate && diffDays(prevDate, d) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = d;
  }

  // Anchor current streak to today (or yesterday if today isn't finished yet,
  // or startDate if user is actively logging on Day 1 right before startDate).
  let anchor: string | null = null;
  if (qualifyingDates.has(todayDateStr)) {
    anchor = todayDateStr;
  } else {
    const yesterday = addDays(todayDateStr, -1);
    if (qualifyingDates.has(yesterday)) {
      anchor = yesterday;
    } else if (
      todayDateStr < state.settings.startDate &&
      qualifyingDates.has(state.settings.startDate)
    ) {
      anchor = state.settings.startDate;
    }
  }

  let currentStreak = 0;
  if (anchor) {
    let cursor = anchor;
    while (qualifyingDates.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }
  }

  return {
    currentStreak,
    longestStreak,
    qualifyingDatesCount: qualifyingDates.size,
  };
}

export interface SubjectProgressItem {
  id: string;
  name: string;
  color: string;
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  notStartedTopics: number;
  percent: number;
}

export function calculateSubjectProgress(subjects: SubjectTrack[]): SubjectProgressItem[] {
  return subjects.map((subject) => {
    const totalTopics = subject.topics.length;
    let completedTopics = 0;
    let inProgressTopics = 0;
    let notStartedTopics = 0;

    for (const topic of subject.topics) {
      if (topic.status === 'Completed') completedTopics += 1;
      else if (topic.status === 'In Progress') inProgressTopics += 1;
      else notStartedTopics += 1;
    }

    const score = completedTopics + inProgressTopics * 0.5;
    const percent = totalTopics > 0 ? Math.round((score / totalTopics) * 100) : 0;

    return {
      id: subject.id,
      name: subject.name,
      color: subject.color,
      totalTopics,
      completedTopics,
      inProgressTopics,
      notStartedTopics,
      percent,
    };
  });
}

export function getActivePhaseForDay(
  phases: JourneyPhase[],
  dayNumber: number
): JourneyPhase | null {
  if (phases.length === 0) return null;
  const sorted = [...phases].sort((a, b) => a.startDay - b.startDay);
  if (dayNumber <= 0) return sorted[0];
  const matched = sorted.find(
    (p) => dayNumber >= p.startDay && dayNumber <= p.endDay
  );
  if (matched) return matched;
  return dayNumber < sorted[0].startDay ? sorted[0] : sorted[sorted.length - 1];
}

export function getOrCreateEnglishLog(
  state: AppState,
  date: string,
  template: EnglishTemplateItem[] = state.englishTemplate
): EnglishDailyLog {
  if (state.englishLogs[date]) return state.englishLogs[date];
  return {
    date,
    items: template.map((t) => ({ ...t, completed: false })),
    notes: '',
  };
}

export function getOrCreateFitnessLog(state: AppState, date: string): FitnessDailyLog {
  if (state.fitnessLogs[date]) return state.fitnessLogs[date];
  return {
    date,
    status: 'pending',
    workoutType: 'Strength & Mobility',
    durationMinutes: 45,
    setsReps: '',
    bodyWeight: null,
    notes: '',
  };
}

export interface WeeklyDayPoint {
  date: string;
  completionPercent: number;
  completedCount: number;
  totalCount: number;
  focusedMinutes: number;
}

export function getWeeklyChartSeries(
  state: AppState,
  endDate: string,
  daysCount = 7
): WeeklyDayPoint[] {
  const activeTemplateCount = state.scheduleTemplates.filter((t) => t.active).length;
  const points: WeeklyDayPoint[] = [];

  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const date = addDays(endDate, -i);
    const log = state.dailyLogs[date];
    if (log) {
      const stats = getDayTaskStats(log.tasks);
      points.push({
        date,
        completionPercent: stats.completionPercent,
        completedCount: stats.completedCount,
        totalCount: stats.totalCount,
        focusedMinutes: stats.focusedStudyMinutes,
      });
    } else {
      points.push({
        date,
        completionPercent: 0,
        completedCount: 0,
        totalCount: activeTemplateCount,
        focusedMinutes: 0,
      });
    }
  }

  return points;
}

export interface DsaStats {
  totalSolved: number;
  independentCount: number;
  hintsCount: number;
  independentPercent: number;
  byDifficulty: Record<'Easy' | 'Medium' | 'Hard', number>;
  byTopic: Array<{
    topic: string;
    total: number;
    independent: number;
    easy: number;
    medium: number;
    hard: number;
  }>;
}

export function calculateDsaStats(problems: DsaProblem[]): DsaStats {
  let independentCount = 0;
  let hintsCount = 0;
  const byDifficulty = { Easy: 0, Medium: 0, Hard: 0 };
  const topicMap = new Map<
    string,
    { topic: string; total: number; independent: number; easy: number; medium: number; hard: number }
  >();

  for (const p of problems) {
    if (p.solveMode === 'Independent') independentCount += 1;
    else hintsCount += 1;

    byDifficulty[p.difficulty] += 1;

    const current = topicMap.get(p.topic) ?? {
      topic: p.topic,
      total: 0,
      independent: 0,
      easy: 0,
      medium: 0,
      hard: 0,
    };
    current.total += 1;
    if (p.solveMode === 'Independent') current.independent += 1;
    if (p.difficulty === 'Easy') current.easy += 1;
    else if (p.difficulty === 'Medium') current.medium += 1;
    else current.hard += 1;
    topicMap.set(p.topic, current);
  }

  const totalSolved = problems.length;
  const independentPercent =
    totalSolved > 0 ? Math.round((independentCount / totalSolved) * 100) : 0;

  return {
    totalSolved,
    independentCount,
    hintsCount,
    independentPercent,
    byDifficulty,
    byTopic: Array.from(topicMap.values()).sort((a, b) => b.total - a.total),
  };
}

export interface WeeklyReportSummary {
  weekStart: string;
  weekEnd: string;
  overallWeeklyPercent: number;
  totalFocusedHours: number;
  totalTasksCompleted: number;
  totalTasksPlanned: number;
  dsaSolvedInWeek: number;
  dsaIndependentInWeek: number;
  exerciseCompletedDays: number;
  englishConsistencyPercent: number;
  englishCompletedDays: number;
  jobApplicationsInWeek: number;
  subjectProgress: SubjectProgressItem[];
  strongestArea: { label: string; score: number; detail: string };
  weakestArea: { label: string; score: number; detail: string };
  suggestedPriorities: string[];
  dailyPoints: WeeklyDayPoint[];
}

export function generateWeeklyReport(
  state: AppState,
  weekStart: string
): WeeklyReportSummary {
  const weekEnd = addDays(weekStart, 6);
  const activeTemplateCount = state.scheduleTemplates.filter((t) => t.active).length;

  let earnedCredits = 0;
  let totalTasksCompleted = 0;
  let totalTasksPlanned = 0;
  let totalFocusedMinutes = 0;
  let exerciseCompletedDays = 0;
  let englishCompletedItems = 0;
  let englishTotalItems = 0;
  let englishCompletedDays = 0;

  const dailyPoints: WeeklyDayPoint[] = [];

  for (let i = 0; i < 7; i += 1) {
    const date = addDays(weekStart, i);
    const log = state.dailyLogs[date];
    if (log) {
      const stats = getDayTaskStats(log.tasks);
      earnedCredits += stats.earnedCredits;
      totalTasksCompleted += stats.completedCount;
      totalTasksPlanned += stats.totalCount;
      totalFocusedMinutes += stats.focusedStudyMinutes;
      dailyPoints.push({
        date,
        completionPercent: stats.completionPercent,
        completedCount: stats.completedCount,
        totalCount: stats.totalCount,
        focusedMinutes: stats.focusedStudyMinutes,
      });
    } else {
      totalTasksPlanned += activeTemplateCount;
      dailyPoints.push({
        date,
        completionPercent: 0,
        completedCount: 0,
        totalCount: activeTemplateCount,
        focusedMinutes: 0,
      });
    }

    const fit = state.fitnessLogs[date];
    if (fit && fit.status === 'completed') {
      exerciseCompletedDays += 1;
    }

    const eng = state.englishLogs[date];
    const tplCount = state.englishTemplate.length || 4;
    if (eng) {
      const done = eng.items.filter((x) => x.completed).length;
      englishCompletedItems += done;
      englishTotalItems += eng.items.length;
      if (done > 0) englishCompletedDays += 1;
    } else {
      englishTotalItems += tplCount;
    }
  }

  const dsaInWeek = state.dsaProblems.filter(
    (p) => p.solvedDate >= weekStart && p.solvedDate <= weekEnd
  );
  const dsaSolvedInWeek = dsaInWeek.length;
  const dsaIndependentInWeek = dsaInWeek.filter(
    (p) => p.solveMode === 'Independent'
  ).length;

  const jobApplicationsInWeek = state.jobApplications.filter(
    (j) => j.applicationDate >= weekStart && j.applicationDate <= weekEnd
  ).length;

  const overallWeeklyPercent =
    totalTasksPlanned > 0 ? Math.round((earnedCredits / totalTasksPlanned) * 100) : 0;
  const englishConsistencyPercent =
    englishTotalItems > 0
      ? Math.round((englishCompletedItems / englishTotalItems) * 100)
      : 0;
  const fitnessPercent = Math.round((exerciseCompletedDays / 7) * 100);
  const dsaPercent = Math.min(100, Math.round((dsaSolvedInWeek / 7) * 100));
  const jobsPercent = Math.min(100, Math.round((jobApplicationsInWeek / 5) * 100));

  const areaScores = [
    {
      label: 'Daily Schedule Discipline',
      score: overallWeeklyPercent,
      detail: `${totalTasksCompleted}/${totalTasksPlanned} tasks completed`,
    },
    {
      label: 'DSA Problem Solving',
      score: dsaPercent,
      detail: `${dsaSolvedInWeek} problems solved this week`,
    },
    {
      label: 'Fitness & Exercise',
      score: fitnessPercent,
      detail: `${exerciseCompletedDays}/7 days completed`,
    },
    {
      label: 'English Communication',
      score: englishConsistencyPercent,
      detail: `${englishCompletedDays}/7 days practiced`,
    },
    {
      label: 'Job Applications',
      score: jobsPercent,
      detail: `${jobApplicationsInWeek} applications submitted`,
    },
  ];

  const sortedAreas = [...areaScores].sort((a, b) => b.score - a.score);
  const strongestArea = sortedAreas[0];
  const weakestArea = sortedAreas[sortedAreas.length - 1];

  const suggestedPriorities: string[] = [];
  if (overallWeeklyPercent < 60) {
    suggestedPriorities.push(
      'Focus on completing the morning Core Java & DSA blocks before checking messages.'
    );
  }
  if (dsaSolvedInWeek < 5) {
    suggestedPriorities.push(
      'Aim for at least 1 DSA problem per day with written complexity notes.'
    );
  }
  if (exerciseCompletedDays < 4) {
    suggestedPriorities.push(
      'Protect the 5:15–6:15 AM warm-up & exercise slot to build energy consistency.'
    );
  }
  if (englishConsistencyPercent < 50) {
    suggestedPriorities.push(
      'Complete at least Listening + Shadowing daily in the 4:00 PM English slot.'
    );
  }
  if (jobApplicationsInWeek < 3) {
    suggestedPriorities.push(
      'Use the 5:15 PM slot to submit 3–5 targeted applications and follow up on pending ones.'
    );
  }

  const subjectProgress = calculateSubjectProgress(state.subjects);
  const lowestSubject = [...subjectProgress].sort((a, b) => a.percent - b.percent)[0];
  if (lowestSubject && lowestSubject.percent < 40) {
    suggestedPriorities.push(
      `Advance ${lowestSubject.name} (${lowestSubject.percent}% complete) by finishing 2–3 topics next week.`
    );
  }

  if (suggestedPriorities.length === 0) {
    suggestedPriorities.push(
      'Maintain your current momentum and push independent DSA Medium problems + project polish.'
    );
  }

  return {
    weekStart,
    weekEnd,
    overallWeeklyPercent,
    totalFocusedHours: Math.round((totalFocusedMinutes / 60) * 10) / 10,
    totalTasksCompleted,
    totalTasksPlanned,
    dsaSolvedInWeek,
    dsaIndependentInWeek,
    exerciseCompletedDays,
    englishConsistencyPercent,
    englishCompletedDays,
    jobApplicationsInWeek,
    subjectProgress,
    strongestArea,
    weakestArea,
    suggestedPriorities,
    dailyPoints,
  };
}

export function getDailyMotivation(dateStr: string, completionPercent: number): string {
  if (completionPercent === 100) {
    return 'Full execution today. Rest well and keep the chain unbroken tomorrow.';
  }
  const dayHash = dateStr
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return MOTIVATIONAL_MESSAGES[dayHash % MOTIVATIONAL_MESSAGES.length];
}
