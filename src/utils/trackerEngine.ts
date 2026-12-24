import {
  createEmptyHabitLog,
  HABIT_DEFINITIONS,
  MOTIVATIONAL_MESSAGES,
} from '../data/defaults';
import type {
  AppState,
  DailyHabitKey,
  DailyHabitLog,
  DailyLog,
  DailyTaskItem,
  DayCurriculumState,
  DsaProblem,
  EnglishDailyLog,
  EnglishTemplateItem,
  FitnessDailyLog,
  JourneyPhase,
  RoadmapDay,
  RoadmapProject,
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

export function syncTemplateToDailyLog(
  log: DailyLog,
  templates: ScheduleTemplateItem[]
): DailyLog {
  const activeTemplates = templates.filter((t) => t.active);
  const activeMap = new Map(activeTemplates.map((t) => [t.id, t]));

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

export function getRoadmapDayForDate(
  state: AppState,
  date: string
): {
  rawDay: number;
  dayNumber: number | null;
  roadmapDay: RoadmapDay | null;
} {
  const rawDay = diffDays(state.settings.startDate, date) + 1;
  if (rawDay < 1 || rawDay > state.settings.targetDays) {
    return { rawDay, dayNumber: null, roadmapDay: null };
  }
  const roadmapDay =
    state.roadmapDays.find((d) => d.dayNumber === rawDay) ?? null;
  return { rawDay, dayNumber: rawDay, roadmapDay };
}

export function getOrCreateDayCurriculum(
  state: AppState,
  date: string
): DayCurriculumState {
  const existing = state.dayCurriculumLogs[date];
  const { roadmapDay } = getRoadmapDayForDate(state, date);
  const expectedSubtopics = roadmapDay ? roadmapDay.subtopics.length : 0;

  if (existing) {
    if (existing.subtopicsCompleted.length === expectedSubtopics) {
      return existing;
    }
    const normalized = Array.from(
      { length: expectedSubtopics },
      (_, idx) => existing.subtopicsCompleted[idx] ?? false
    );
    return {
      ...existing,
      subtopicsCompleted: normalized,
      rescheduledItems: existing.rescheduledItems ?? [],
    };
  }

  return {
    date,
    subtopicsCompleted: Array.from({ length: expectedSubtopics }, () => false),
    practicalCompleted: false,
    notes: '',
    dayMarkedCompleted: false,
    rescheduledItems: [],
  };
}

export function getOrCreateHabitLog(
  state: AppState,
  date: string
): DailyHabitLog {
  const existing = state.habitLogs[date];
  const base = createEmptyHabitLog(date);
  if (!existing) return base;
  return {
    date,
    habits: {
      aiAutomation: { ...base.habits.aiAutomation, ...existing.habits?.aiAutomation },
      english: { ...base.habits.english, ...existing.habits?.english },
      dsa: { ...base.habits.dsa, ...existing.habits?.dsa },
      aptitude: { ...base.habits.aptitude, ...existing.habits?.aptitude },
      sql: { ...base.habits.sql, ...existing.habits?.sql },
      javaRevision: { ...base.habits.javaRevision, ...existing.habits?.javaRevision },
      jobSearch: { ...base.habits.jobSearch, ...existing.habits?.jobSearch },
    },
  };
}

export function getJavaRevisionWeekCount(
  state: AppState,
  referenceDate: string
): number {
  let count = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = addDays(referenceDate, -i);
    if (state.habitLogs[d]?.habits?.javaRevision?.completed) {
      count += 1;
    }
  }
  return count;
}

export interface HabitDayStats {
  requiredKeys: DailyHabitKey[];
  completedRequiredCount: number;
  totalRequiredCount: number;
  totalCompletedAny: number;
  completionPercent: number;
  allRequiredDone: boolean;
  habitStudyMinutes: number;
  javaWeekCount: number;
}

export function getHabitStatsForDate(
  state: AppState,
  date: string,
  dayNumber: number | null
): HabitDayStats {
  const log = getOrCreateHabitLog(state, date);
  const effectiveDay = dayNumber ?? Math.max(1, diffDays(state.settings.startDate, date) + 1);

  const requiredKeys: DailyHabitKey[] = [];
  for (const def of HABIT_DEFINITIONS) {
    if (def.weeklyTarget) continue; // Java revision is twice-weekly, not daily required
    if (def.startsAtDay && effectiveDay < def.startsAtDay) continue;
    requiredKeys.push(def.key);
  }

  let completedRequiredCount = 0;
  for (const key of requiredKeys) {
    if (log.habits[key]?.completed) {
      completedRequiredCount += 1;
    }
  }

  let totalCompletedAny = 0;
  let habitStudyMinutes = 0;
  for (const def of HABIT_DEFINITIONS) {
    const entry = log.habits[def.key];
    if (entry?.completed) {
      totalCompletedAny += 1;
      habitStudyMinutes += entry.minutesSpent || def.defaultMinutes;
    }
  }

  const totalRequiredCount = requiredKeys.length;
  const completionPercent =
    totalRequiredCount > 0
      ? Math.round((completedRequiredCount / totalRequiredCount) * 100)
      : 0;

  return {
    requiredKeys,
    completedRequiredCount,
    totalRequiredCount,
    totalCompletedAny,
    completionPercent,
    allRequiredDone: completedRequiredCount === totalRequiredCount,
    habitStudyMinutes,
    javaWeekCount: getJavaRevisionWeekCount(state, date),
  };
}

export interface CurriculumDayStats {
  completedLearningTasks: number;
  totalLearningTasks: number;
  learningPercent: number;
  allLearningDone: boolean;
  curriculumMinutes: number;
}

export function getCurriculumDayStats(
  roadmapDay: RoadmapDay | null,
  curriculum: DayCurriculumState
): CurriculumDayStats {
  const subDone = curriculum.subtopicsCompleted.filter(Boolean).length;
  const resDone = curriculum.rescheduledItems.filter((r) => r.completed).length;

  if (!roadmapDay) {
    const resTotal = curriculum.rescheduledItems.length;
    const pct = resTotal > 0 ? Math.round((resDone / resTotal) * 100) : 0;
    const mins = curriculum.rescheduledItems
      .filter((r) => r.completed)
      .reduce((sum, r) => sum + r.estimatedMinutes, 0);
    return {
      completedLearningTasks: resDone,
      totalLearningTasks: resTotal,
      learningPercent: pct,
      allLearningDone: resTotal > 0 ? resDone === resTotal : true,
      curriculumMinutes: curriculum.actualMinutes ?? mins,
    };
  }

  const totalLearningTasks =
    roadmapDay.subtopics.length + 1 + curriculum.rescheduledItems.length;
  const completedLearningTasks =
    subDone + (curriculum.practicalCompleted ? 1 : 0) + resDone;
  const learningPercent =
    totalLearningTasks > 0
      ? Math.round((completedLearningTasks / totalLearningTasks) * 100)
      : 0;

  const proportionalMinutes =
    totalLearningTasks > 0
      ? Math.round(
          (completedLearningTasks / totalLearningTasks) * roadmapDay.estimatedMinutes
        )
      : 0;

  return {
    completedLearningTasks,
    totalLearningTasks,
    learningPercent,
    allLearningDone: completedLearningTasks === totalLearningTasks,
    curriculumMinutes:
      curriculum.actualMinutes !== undefined
        ? curriculum.actualMinutes
        : proportionalMinutes,
  };
}

export function canMarkDayCompleted(
  state: AppState,
  date: string
): { canComplete: boolean; reasons: string[] } {
  const { dayNumber, roadmapDay } = getRoadmapDayForDate(state, date);
  const curriculum = getOrCreateDayCurriculum(state, date);
  const curStats = getCurriculumDayStats(roadmapDay, curriculum);
  const habitStats = getHabitStatsForDate(state, date, dayNumber);

  const reasons: string[] = [];
  if (!curStats.allLearningDone) {
    const rem = curStats.totalLearningTasks - curStats.completedLearningTasks;
    reasons.push(`Finish ${rem} remaining learning task${rem === 1 ? '' : 's'} (subtopics & coding task)`);
  }
  if (!habitStats.allRequiredDone) {
    const remH = habitStats.totalRequiredCount - habitStats.completedRequiredCount;
    reasons.push(`Finish ${remH} remaining required daily habit${remH === 1 ? '' : 's'}`);
  }

  return {
    canComplete: reasons.length === 0,
    reasons,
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

export interface CombinedDayProgress {
  date: string;
  dayNumber: number | null;
  completionPercent: number;
  completedTasks: number;
  totalTasks: number;
  studyMinutes: number;
  dayMarkedCompleted: boolean;
  isMissed: boolean;
  curriculumStats: CurriculumDayStats;
  habitStats: HabitDayStats;
  scheduleStats: DayTaskStats;
}

export function getCombinedDayProgress(
  state: AppState,
  date: string,
  todayStr: string
): CombinedDayProgress {
  const { dayNumber, roadmapDay } = getRoadmapDayForDate(state, date);
  const curriculum = getOrCreateDayCurriculum(state, date);
  const curriculumStats = getCurriculumDayStats(roadmapDay, curriculum);
  const habitStats = getHabitStatsForDate(state, date, dayNumber);
  const scheduleLog = state.dailyLogs[date];
  const scheduleStats = scheduleLog
    ? getDayTaskStats(scheduleLog.tasks)
    : {
        totalCount: 0,
        completedCount: 0,
        partialCount: 0,
        missedCount: 0,
        pendingCount: 0,
        earnedCredits: 0,
        completionPercent: 0,
        focusedStudyMinutes: 0,
        plannedStudyMinutes: 0,
      };

  const totalTasks =
    curriculumStats.totalLearningTasks + habitStats.totalRequiredCount;
  const completedTasks =
    curriculumStats.completedLearningTasks + habitStats.completedRequiredCount;

  // If roadmap curriculum & habits have no activity yet on a historical v1 date that used dailyLogs,
  // respect the v1 schedule completion smoothly.
  const useV1Fallback =
    completedTasks === 0 &&
    scheduleStats.totalCount > 0 &&
    scheduleStats.earnedCredits > 0;

  const completionPercent = useV1Fallback
    ? scheduleStats.completionPercent
    : totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const studyMinutes = Math.max(
    scheduleStats.focusedStudyMinutes,
    curriculumStats.curriculumMinutes + habitStats.habitStudyMinutes
  );

  const isPast = date < todayStr;
  const isMissed =
    isPast &&
    dayNumber !== null &&
    !curriculum.dayMarkedCompleted &&
    completionPercent < 100;

  return {
    date,
    dayNumber,
    completionPercent,
    completedTasks: useV1Fallback ? scheduleStats.completedCount : completedTasks,
    totalTasks: useV1Fallback ? scheduleStats.totalCount : totalTasks,
    studyMinutes,
    dayMarkedCompleted: curriculum.dayMarkedCompleted,
    isMissed,
    curriculumStats,
    habitStats,
    scheduleStats,
  };
}

export interface JourneyProgressSummary {
  overallPercent: number;
  totalEarnedCredits: number;
  totalCompletedTasks: number;
  totalPlannedTasks: number;
  loggedDaysCount: number;
  completedDaysCount: number;
  missedDaysCount: number;
  missedDates: string[];
  totalFocusedMinutes: number;
}

export function calculateJourneyProgress(
  state: AppState,
  todayStr: string = state.settings.startDate
): JourneyProgressSummary {
  const { startDate, targetDays } = state.settings;
  const info = getJourneyDayInfo(startDate, targetDays, todayStr);

  let totalEarnedCredits = 0;
  let totalCompletedTasks = 0;
  let totalPlannedTasks = 0;
  let loggedDaysCount = 0;
  let completedDaysCount = 0;
  const missedDates: string[] = [];
  let totalFocusedMinutes = 0;

  for (const dateStr of info.journeyDates) {
    const dayProg = getCombinedDayProgress(state, dateStr, todayStr);
    totalPlannedTasks += dayProg.totalTasks;
    totalCompletedTasks += dayProg.completedTasks;
    totalEarnedCredits += dayProg.completedTasks;
    totalFocusedMinutes += dayProg.studyMinutes;

    if (dayProg.completedTasks > 0 || dayProg.dayMarkedCompleted) {
      loggedDaysCount += 1;
    }
    if (dayProg.dayMarkedCompleted) {
      completedDaysCount += 1;
    }
    if (dayProg.isMissed) {
      missedDates.push(dateStr);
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
    completedDaysCount,
    missedDaysCount: missedDates.length,
    missedDates,
    totalFocusedMinutes,
  };
}

export interface PhaseProgressItem {
  phase: JourneyPhase;
  completedDays: number;
  totalDays: number;
  percent: number;
}

export function calculatePhaseProgress(
  state: AppState,
  todayStr: string
): PhaseProgressItem[] {
  return state.phases.map((phase) => {
    const totalDays = Math.max(1, phase.endDay - phase.startDay + 1);
    let sumPercent = 0;
    let completedDays = 0;

    for (let d = phase.startDay; d <= phase.endDay; d += 1) {
      const dateStr = addDays(state.settings.startDate, d - 1);
      const prog = getCombinedDayProgress(state, dateStr, todayStr);
      sumPercent += prog.completionPercent;
      if (prog.dayMarkedCompleted) completedDays += 1;
    }

    return {
      phase,
      completedDays,
      totalDays,
      percent: Math.round(sumPercent / totalDays),
    };
  });
}

export interface ProjectSummary {
  totalProjects: number;
  completedProjects: number;
  overallProjectPercent: number;
}

export function calculateProjectsSummary(projects: RoadmapProject[]): ProjectSummary {
  if (projects.length === 0) {
    return { totalProjects: 0, completedProjects: 0, overallProjectPercent: 0 };
  }
  let completedProjects = 0;
  let sumPercent = 0;

  for (const proj of projects) {
    const total = proj.tasks.length;
    const done = proj.tasks.filter((t) => t.completed).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    sumPercent += pct;
    if (total > 0 && done === total) {
      completedProjects += 1;
    }
  }

  return {
    totalProjects: projects.length,
    completedProjects,
    overallProjectPercent: Math.round(sumPercent / projects.length),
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

  const candidateDates = new Set<string>([
    ...Object.keys(state.dailyLogs),
    ...Object.keys(state.dayCurriculumLogs),
    ...Object.keys(state.habitLogs),
  ]);

  for (const dateStr of candidateDates) {
    const prog = getCombinedDayProgress(state, dateStr, todayDateStr);
    if (prog.dayMarkedCompleted || prog.completionPercent >= threshold) {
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
  const points: WeeklyDayPoint[] = [];

  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const date = addDays(endDate, -i);
    const prog = getCombinedDayProgress(state, date, endDate);
    points.push({
      date,
      completionPercent: prog.completionPercent,
      completedCount: prog.completedTasks,
      totalCount: prog.totalTasks,
      focusedMinutes: prog.studyMinutes,
    });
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
  n8nDaysInWeek: number;
  aptitudeDaysInWeek: number;
  sqlDaysInWeek: number;
  javaRevisionDaysInWeek: number;
  jobApplicationsInWeek: number;
  subjectProgress: SubjectProgressItem[];
  strongestArea: { label: string; score: number; detail: string };
  weakestArea: { label: string; score: number; detail: string };
  suggestedPriorities: string[];
  dailyPoints: WeeklyDayPoint[];
}

export function generateWeeklyReport(
  state: AppState,
  weekStart: string,
  todayStr: string = addDays(weekStart, 6)
): WeeklyReportSummary {
  const weekEnd = addDays(weekStart, 6);

  let totalPctSum = 0;
  let totalTasksCompleted = 0;
  let totalTasksPlanned = 0;
  let totalFocusedMinutes = 0;
  let exerciseCompletedDays = 0;
  let englishCompletedItems = 0;
  let englishTotalItems = 0;
  let englishCompletedDays = 0;
  let n8nDaysInWeek = 0;
  let aptitudeDaysInWeek = 0;
  let sqlDaysInWeek = 0;
  let javaRevisionDaysInWeek = 0;

  const dailyPoints: WeeklyDayPoint[] = [];

  for (let i = 0; i < 7; i += 1) {
    const date = addDays(weekStart, i);
    const prog = getCombinedDayProgress(state, date, todayStr);
    totalPctSum += prog.completionPercent;
    totalTasksCompleted += prog.completedTasks;
    totalTasksPlanned += prog.totalTasks;
    totalFocusedMinutes += prog.studyMinutes;

    dailyPoints.push({
      date,
      completionPercent: prog.completionPercent,
      completedCount: prog.completedTasks,
      totalCount: prog.totalTasks,
      focusedMinutes: prog.studyMinutes,
    });

    const fit = state.fitnessLogs[date];
    if (fit && fit.status === 'completed') {
      exerciseCompletedDays += 1;
    }

    const habitLog = getOrCreateHabitLog(state, date);
    if (habitLog.habits.aiAutomation.completed) n8nDaysInWeek += 1;
    if (habitLog.habits.aptitude.completed) aptitudeDaysInWeek += 1;
    if (habitLog.habits.sql.completed) sqlDaysInWeek += 1;
    if (habitLog.habits.javaRevision.completed) javaRevisionDaysInWeek += 1;

    const eng = state.englishLogs[date];
    const tplCount = state.englishTemplate.length || 3;
    if (eng) {
      const done = eng.items.filter((x) => x.completed).length;
      englishCompletedItems += done;
      englishTotalItems += eng.items.length;
      if (done > 0 || habitLog.habits.english.completed) englishCompletedDays += 1;
    } else {
      englishTotalItems += tplCount;
      if (habitLog.habits.english.completed) {
        englishCompletedItems += tplCount;
        englishCompletedDays += 1;
      }
    }
  }

  const dsaInWeek = state.dsaProblems.filter(
    (p) => p.solvedDate >= weekStart && p.solvedDate <= weekEnd
  );
  const dsaHabitDays = dailyPoints.filter((_, idx) => {
    const d = addDays(weekStart, idx);
    return state.habitLogs[d]?.habits?.dsa?.completed;
  }).length;
  const dsaSolvedInWeek = Math.max(dsaInWeek.length, dsaHabitDays);
  const dsaIndependentInWeek = dsaInWeek.filter(
    (p) => p.solveMode === 'Independent'
  ).length;

  const jobApplicationsInWeek = state.jobApplications.filter(
    (j) => j.applicationDate >= weekStart && j.applicationDate <= weekEnd
  ).length;

  const overallWeeklyPercent = Math.round(totalPctSum / 7);
  const englishConsistencyPercent =
    englishTotalItems > 0
      ? Math.round((englishCompletedItems / englishTotalItems) * 100)
      : 0;
  const n8nPercent = Math.round((n8nDaysInWeek / 7) * 100);
  const fitnessPercent = Math.round((exerciseCompletedDays / 7) * 100);
  const dsaPercent = Math.min(100, Math.round((dsaSolvedInWeek / 7) * 100));
  const jobsPercent = Math.min(100, Math.round((jobApplicationsInWeek / 5) * 100));

  const areaScores = [
    {
      label: 'AI Roadmap & Daily Plan',
      score: overallWeeklyPercent,
      detail: `${totalTasksCompleted}/${totalTasksPlanned} learning & habit tasks`,
    },
    {
      label: 'AI Automation / n8n (90m/day)',
      score: n8nPercent,
      detail: `${n8nDaysInWeek}/7 days completed`,
    },
    {
      label: 'DSA in Python',
      score: dsaPercent,
      detail: `${dsaSolvedInWeek} problems this week`,
    },
    {
      label: 'English Communication',
      score: englishConsistencyPercent,
      detail: `${englishCompletedDays}/7 days practiced`,
    },
    {
      label: 'Fitness & Exercise',
      score: fitnessPercent,
      detail: `${exerciseCompletedDays}/7 days completed`,
    },
    {
      label: 'Job Applications',
      score: jobsPercent,
      detail: `${jobApplicationsInWeek} applications logged`,
    },
  ];

  const sortedAreas = [...areaScores].sort((a, b) => b.score - a.score);
  const strongestArea = sortedAreas[0];
  const weakestArea = sortedAreas[sortedAreas.length - 1];

  const suggestedPriorities: string[] = [];
  if (overallWeeklyPercent < 60) {
    suggestedPriorities.push(
      'Prioritize finishing today’s Python/AI practical coding task during your morning focus block.'
    );
  }
  if (n8nDaysInWeek < 5) {
    suggestedPriorities.push(
      'Protect the daily 90-minute AI Automation / n8n workflow block to build agent & webhook fluency.'
    );
  }
  if (dsaSolvedInWeek < 5) {
    suggestedPriorities.push(
      'Solve 1 Python DSA problem daily and log your approach & complexity notes.'
    );
  }
  if (englishConsistencyPercent < 50) {
    suggestedPriorities.push(
      'Complete the 30-minute English routine daily (10m listen, 10m speak, 10m record & review).'
    );
  }
  if (jobApplicationsInWeek < 3) {
    suggestedPriorities.push(
      'Apply to 3–5 targeted AI Application / Python AI roles daily and track follow-ups.'
    );
  }
  if (javaRevisionDaysInWeek < 2) {
    suggestedPriorities.push(
      'Schedule 2 short 30-minute Java revision sessions next week to keep Java knowledge sharp.'
    );
  }

  const subjectProgress = calculateSubjectProgress(state.subjects);
  if (suggestedPriorities.length === 0) {
    suggestedPriorities.push(
      'Strong momentum—focus on shipping your next portfolio project milestone and clean GitHub commits.'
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
    n8nDaysInWeek,
    aptitudeDaysInWeek,
    sqlDaysInWeek,
    javaRevisionDaysInWeek,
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
    return 'All required learning tasks and habits complete. Mark the day done and rest well.';
  }
  const dayHash = dateStr
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return MOTIVATIONAL_MESSAGES[dayHash % MOTIVATIONAL_MESSAGES.length];
}
