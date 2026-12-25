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
  DsaProblem,
  EnglishDailyLog,
  EnglishTemplateItem,
  FitnessDailyLog,
  JourneyPhase,
  LearningDayProgress,
  RoadmapDay,
  RoadmapProject,
  ScheduleTemplateItem,
  SubjectTrack,
} from '../types/tracker';
import { addDays, diffDays } from './date';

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

// =============================================================================
// SEQUENTIAL, DATE-AWARE MANUAL PROGRESSION ENGINE
// =============================================================================

export interface SequentialDaySchedule {
  dayNumber: number;
  plannedDate: string; // Originally planned date for this learning day
  activeDate: string; // Actual completion date if done, today if active/overdue, or future projected date
  completed: boolean;
  completedOnDate?: string;
  isCurrent: boolean;
  isLocked: boolean;
  missedDates: string[]; // Calendar dates < today where this day was planned/pending and not yet completed
}

export type DateSlotStatus =
  | 'before-start'
  | 'completed'
  | 'missed-on-date'
  | 'missed-pending'
  | 'active-today'
  | 'unlocked-upcoming'
  | 'locked-future'
  | 'after-end';

export interface ResolvedDateSlot {
  date: string;
  dayNumber: number | null;
  roadmapDay: RoadmapDay | null;
  status: DateSlotStatus;
  plannedDate: string | null;
  completedOnDate?: string;
  isLocked: boolean;
}

export interface SequentialScheduleResult {
  currentLearningDay: number; // 1..targetDays (first incomplete day, or targetDays when all complete)
  allDaysCompleted: boolean;
  completedDaysCount: number;
  todayCalendarSlotDay: number; // Calendar-elapsed day index (for reference vs learning progress)
  daySchedules: Record<number, SequentialDaySchedule>;
  missedCalendarDates: Array<{ date: string; dayNumber: number; topic: string }>;
  calendarDates: string[]; // All calendar dates from startDate through projected end date
  projectedEndDate: string;
}

export function getOrCreateLearningDayProgress(
  state: AppState,
  dayNumber: number
): LearningDayProgress {
  const existing = state.dayProgress[dayNumber];
  const roadmapDay = state.roadmapDays.find((d) => d.dayNumber === dayNumber);
  const expectedSubs = roadmapDay ? roadmapDay.subtopics.length : 0;

  if (existing) {
    if (existing.subtopicsCompleted.length === expectedSubs) {
      return existing;
    }
    return {
      ...existing,
      subtopicsCompleted: Array.from(
        { length: expectedSubs },
        (_, idx) => existing.subtopicsCompleted[idx] ?? false
      ),
    };
  }

  return {
    dayNumber,
    subtopicsCompleted: Array.from({ length: expectedSubs }, () => false),
    practicalCompleted: false,
    notes: '',
    completed: false,
  };
}

export function computeSequentialSchedule(
  state: AppState,
  todayStr: string
): SequentialScheduleResult {
  const { startDate, targetDays } = state.settings;
  const safeTarget = Math.max(1, Math.floor(targetDays));

  // First incomplete day is the current unlocked learning day
  let currentLearningDay = safeTarget;
  let allDaysCompleted = true;
  let completedDaysCount = 0;

  for (let d = 1; d <= safeTarget; d += 1) {
    if (state.dayProgress[d]?.completed) {
      completedDaysCount += 1;
    } else if (allDaysCompleted) {
      currentLearningDay = d;
      allDaysCompleted = false;
    }
  }

  const daySchedules: Record<number, SequentialDaySchedule> = {};
  const missedCalendarDates: Array<{ date: string; dayNumber: number; topic: string }> =
    [];

  let prevAnchorDate: string = startDate;

  for (let d = 1; d <= safeTarget; d += 1) {
    const prog = state.dayProgress[d];
    const isCompleted = Boolean(prog?.completed);
    const plannedDate: string = d === 1 ? startDate : addDays(prevAnchorDate, 1);
    const roadmapDay = state.roadmapDays.find((r) => r.dayNumber === d);
    const topicTitle = roadmapDay?.mainTopic ?? `Day ${d}`;

    if (isCompleted) {
      const completedOnDate: string = prog?.completedOnDate || plannedDate;
      const missedDates: string[] = [];
      if (completedOnDate > plannedDate) {
        let cursor = plannedDate;
        while (cursor < completedOnDate && cursor < todayStr) {
          missedDates.push(cursor);
          missedCalendarDates.push({
            date: cursor,
            dayNumber: d,
            topic: topicTitle,
          });
          cursor = addDays(cursor, 1);
        }
      }
      daySchedules[d] = {
        dayNumber: d,
        plannedDate,
        activeDate: completedOnDate,
        completed: true,
        completedOnDate,
        isCurrent: false,
        isLocked: false,
        missedDates,
      };
      prevAnchorDate = completedOnDate;
    } else if (d === currentLearningDay) {
      const activeDate = todayStr >= plannedDate ? todayStr : plannedDate;
      const missedDates: string[] = [];
      if (todayStr > plannedDate) {
        let cursor = plannedDate;
        while (cursor < todayStr) {
          missedDates.push(cursor);
          missedCalendarDates.push({
            date: cursor,
            dayNumber: d,
            topic: topicTitle,
          });
          cursor = addDays(cursor, 1);
        }
      }
      daySchedules[d] = {
        dayNumber: d,
        plannedDate,
        activeDate,
        completed: false,
        isCurrent: true,
        isLocked: false,
        missedDates,
      };
      prevAnchorDate = activeDate;
    } else {
      daySchedules[d] = {
        dayNumber: d,
        plannedDate,
        activeDate: plannedDate,
        completed: false,
        isCurrent: false,
        isLocked: false,
        missedDates: [],
      };
      prevAnchorDate = plannedDate;
    }
  }

  const projectedEndDate = prevAnchorDate ?? addDays(startDate, safeTarget - 1);
  const calendarDates: string[] = [];
  let cursor = startDate;
  while (cursor <= projectedEndDate) {
    calendarDates.push(cursor);
    cursor = addDays(cursor, 1);
  }

  const rawElapsed = diffDays(startDate, todayStr) + 1;
  const todayCalendarSlotDay = Math.max(0, Math.min(safeTarget, rawElapsed));

  return {
    currentLearningDay,
    allDaysCompleted,
    completedDaysCount,
    todayCalendarSlotDay,
    daySchedules,
    missedCalendarDates,
    calendarDates,
    projectedEndDate,
  };
}

export function resolveDateToLearningDay(
  state: AppState,
  dateStr: string,
  todayStr: string
): ResolvedDateSlot {
  const { startDate } = state.settings;
  if (dateStr < startDate) {
    return {
      date: dateStr,
      dayNumber: null,
      roadmapDay: null,
      status: 'before-start',
      plannedDate: null,
      isLocked: false,
    };
  }

  const schedule = computeSequentialSchedule(state, todayStr);
  const entries = Object.values(schedule.daySchedules);

  // 1. Did a day actually complete on this exact date? (Prefer latest if multiple on same day)
  const completedTodayMatches = entries.filter(
    (s) => s.completed && s.completedOnDate === dateStr
  );
  if (completedTodayMatches.length > 0) {
    const match = completedTodayMatches[completedTodayMatches.length - 1];
    const roadmapDay =
      state.roadmapDays.find((d) => d.dayNumber === match.dayNumber) ?? null;
    return {
      date: dateStr,
      dayNumber: match.dayNumber,
      roadmapDay,
      status: 'completed',
      plannedDate: match.plannedDate,
      completedOnDate: match.completedOnDate,
      isLocked: false,
    };
  }

  // 2. Was this date a missed planned date for an earlier completed day?
  const missedHistorical = entries.find(
    (s) => s.completed && s.missedDates.includes(dateStr)
  );
  if (missedHistorical) {
    const roadmapDay =
      state.roadmapDays.find((d) => d.dayNumber === missedHistorical.dayNumber) ??
      null;
    return {
      date: dateStr,
      dayNumber: missedHistorical.dayNumber,
      roadmapDay,
      status: 'missed-on-date',
      plannedDate: missedHistorical.plannedDate,
      completedOnDate: missedHistorical.completedOnDate,
      isLocked: false,
    };
  }

  // 3. Does this date map to the current active learning day?
  const currentSched = schedule.daySchedules[schedule.currentLearningDay];
  if (currentSched && !currentSched.completed) {
    if (
      dateStr >= currentSched.plannedDate &&
      dateStr <= currentSched.activeDate
    ) {
      const roadmapDay =
        state.roadmapDays.find((d) => d.dayNumber === currentSched.dayNumber) ??
        null;
      const isPast = dateStr < todayStr;
      const status: DateSlotStatus = isPast
        ? 'missed-pending'
        : dateStr === todayStr
        ? 'active-today'
        : 'unlocked-upcoming';

      return {
        date: dateStr,
        dayNumber: currentSched.dayNumber,
        roadmapDay,
        status,
        plannedDate: currentSched.plannedDate,
        isLocked: false,
      };
    }
  }

  // 4. Future unlocked learning days
  const futureMatch = entries.find(
    (s) =>
      !s.completed &&
      s.dayNumber !== schedule.currentLearningDay &&
      s.plannedDate === dateStr
  );
  if (futureMatch) {
    const roadmapDay =
      state.roadmapDays.find((d) => d.dayNumber === futureMatch.dayNumber) ?? null;
    return {
      date: dateStr,
      dayNumber: futureMatch.dayNumber,
      roadmapDay,
      status: 'unlocked-upcoming',
      plannedDate: futureMatch.plannedDate,
      isLocked: false,
    };
  }

  return {
    date: dateStr,
    dayNumber: null,
    roadmapDay: null,
    status: 'after-end',
    plannedDate: null,
    isLocked: false,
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
  const effectiveDay =
    dayNumber ?? Math.max(1, diffDays(state.settings.startDate, date) + 1);

  const requiredKeys: DailyHabitKey[] = [];
  for (const def of HABIT_DEFINITIONS) {
    if (def.weeklyTarget) continue;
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

export function getLearningDayStats(
  roadmapDay: RoadmapDay | null,
  progress: LearningDayProgress | null
): CurriculumDayStats {
  if (!roadmapDay || !progress) {
    return {
      completedLearningTasks: 0,
      totalLearningTasks: 0,
      learningPercent: 0,
      allLearningDone: false,
      curriculumMinutes: 0,
    };
  }

  const subDone = progress.subtopicsCompleted.filter(Boolean).length;
  const totalLearningTasks = roadmapDay.subtopics.length + 1; // subtopics + practical coding task
  const completedLearningTasks = subDone + (progress.practicalCompleted ? 1 : 0);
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
      progress.actualMinutes !== undefined
        ? progress.actualMinutes
        : proportionalMinutes,
  };
}

export function canCompleteLearningDay(
  state: AppState,
  dayNumber: number,
  activeDate: string
): { canComplete: boolean; reasons: string[] } {
  const roadmapDay =
    state.roadmapDays.find((d) => d.dayNumber === dayNumber) ?? null;
  const progress = getOrCreateLearningDayProgress(state, dayNumber);
  const curStats = getLearningDayStats(roadmapDay, progress);
  const habitStats = getHabitStatsForDate(state, activeDate, dayNumber);

  const reasons: string[] = [];
  if (!curStats.allLearningDone) {
    const rem = curStats.totalLearningTasks - curStats.completedLearningTasks;
    reasons.push(
      `Finish ${rem} remaining Day ${dayNumber} learning task${rem === 1 ? '' : 's'} (subtopics & coding task)`
    );
  }
  if (!habitStats.allRequiredDone) {
    const remH = habitStats.totalRequiredCount - habitStats.completedRequiredCount;
    reasons.push(
      `Finish ${remH} remaining required daily habit${remH === 1 ? '' : 's'} for ${activeDate}`
    );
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
  slotStatus: DateSlotStatus;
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
  const resolved = resolveDateToLearningDay(state, date, todayStr);
  const dayProg = resolved.dayNumber
    ? getOrCreateLearningDayProgress(state, resolved.dayNumber)
    : null;
  const curriculumStats = getLearningDayStats(resolved.roadmapDay, dayProg);
  const habitStats = getHabitStatsForDate(state, date, resolved.dayNumber);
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

  const isMissedSlot =
    resolved.status === 'missed-on-date' || resolved.status === 'missed-pending';

  const completionPercent =
    resolved.status === 'completed'
      ? 100
      : resolved.status === 'missed-on-date'
      ? 0
      : totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const studyMinutes =
    resolved.status === 'missed-on-date' || resolved.status === 'locked-future'
      ? scheduleStats.focusedStudyMinutes
      : Math.max(
          scheduleStats.focusedStudyMinutes,
          curriculumStats.curriculumMinutes + habitStats.habitStudyMinutes
        );

  return {
    date,
    dayNumber: resolved.dayNumber,
    slotStatus: resolved.status,
    completionPercent,
    completedTasks,
    totalTasks,
    studyMinutes,
    dayMarkedCompleted: Boolean(dayProg?.completed && resolved.status === 'completed'),
    isMissed: isMissedSlot,
    curriculumStats,
    habitStats,
    scheduleStats,
  };
}

export interface JourneyProgressSummary {
  overallPercent: number;
  completedDaysCount: number;
  targetDays: number;
  currentLearningDay: number;
  allDaysCompleted: boolean;
  missedDaysCount: number;
  missedCalendarDates: Array<{ date: string; dayNumber: number; topic: string }>;
  totalFocusedMinutes: number;
}

export function calculateJourneyProgress(
  state: AppState,
  todayStr: string = state.settings.startDate
): JourneyProgressSummary {
  const schedule = computeSequentialSchedule(state, todayStr);
  const safeTarget = Math.max(1, Math.floor(state.settings.targetDays));

  let totalLearningPercent = 0;
  let totalFocusedMinutes = 0;

  for (let d = 1; d <= safeTarget; d += 1) {
    const roadmapDay = state.roadmapDays.find((r) => r.dayNumber === d) ?? null;
    const prog = getOrCreateLearningDayProgress(state, d);
    const stats = getLearningDayStats(roadmapDay, prog);
    totalLearningPercent += prog.completed ? 100 : stats.learningPercent;
    totalFocusedMinutes += stats.curriculumMinutes;
  }

  // Include habit/timetable study minutes logged across active dates
  const habitAndScheduleDates = new Set<string>([
    ...Object.keys(state.habitLogs),
    ...Object.keys(state.dailyLogs),
  ]);
  for (const dateStr of habitAndScheduleDates) {
    const habitStats = getHabitStatsForDate(state, dateStr, null);
    const sched = state.dailyLogs[dateStr]
      ? getDayTaskStats(state.dailyLogs[dateStr].tasks).focusedStudyMinutes
      : 0;
    totalFocusedMinutes += Math.max(habitStats.habitStudyMinutes, sched);
  }

  const overallPercent = Math.round(totalLearningPercent / safeTarget);

  return {
    overallPercent,
    completedDaysCount: schedule.completedDaysCount,
    targetDays: safeTarget,
    currentLearningDay: schedule.currentLearningDay,
    allDaysCompleted: schedule.allDaysCompleted,
    missedDaysCount: schedule.missedCalendarDates.length,
    missedCalendarDates: schedule.missedCalendarDates,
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
  state: AppState
): PhaseProgressItem[] {
  return state.phases.map((phase) => {
    const totalDays = Math.max(1, phase.endDay - phase.startDay + 1);
    let sumPercent = 0;
    let completedDays = 0;

    for (let d = phase.startDay; d <= phase.endDay; d += 1) {
      const roadmapDay = state.roadmapDays.find((r) => r.dayNumber === d) ?? null;
      const prog = getOrCreateLearningDayProgress(state, d);
      const stats = getLearningDayStats(roadmapDay, prog);
      sumPercent += prog.completed ? 100 : stats.learningPercent;
      if (prog.completed) completedDays += 1;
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
  const qualifyingDates = new Set<string>();

  for (const prog of Object.values(state.dayProgress)) {
    if (prog.completed && prog.completedOnDate) {
      qualifyingDates.add(prog.completedOnDate);
    }
  }

  // Also credit dates where habits met threshold
  const threshold = state.settings.streakThresholdPercent;
  for (const dateStr of Object.keys(state.habitLogs)) {
    const resolved = resolveDateToLearningDay(state, dateStr, todayDateStr);
    const hStats = getHabitStatsForDate(state, dateStr, resolved.dayNumber);
    if (hStats.completionPercent >= threshold && hStats.completedRequiredCount > 0) {
      // Only count habit-only date if not a missed unrecovered past date without any activity
      if (resolved.status !== 'missed-on-date') {
        qualifyingDates.add(dateStr);
      }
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
