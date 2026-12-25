import { describe, expect, it } from 'vitest';
import { AI_ROADMAP_90_DAYS } from '../data/aiRoadmap90';
import { createInitialState } from '../data/defaults';
import {
  hasMeaningfulProgress,
  mergeStatesPreservingProgress,
} from '../services/cloudSync';
import { sanitizeAndMigrateState } from '../services/storage';
import {
  addDays,
  formatDuration,
  formatTime12h,
  getJourneyDayInfo,
} from './date';
import {
  calculateDsaStats,
  calculateJourneyProgress,
  calculatePhaseProgress,
  calculateProjectsSummary,
  calculateStreaks,
  canCompleteLearningDay,
  computeSequentialSchedule,
  createDailyLogFromTemplate,
  generateWeeklyReport,
  getDayTaskStats,
  getHabitStatsForDate,
  getOrCreateHabitLog,
  getOrCreateLearningDayProgress,
  resolveDateToLearningDay,
  syncTemplateToDailyLog,
} from './trackerEngine';

describe('90-Day AI Roadmap Data & Date Window', () => {
  it('populates all 90 days with complete actionable learning metadata', () => {
    expect(AI_ROADMAP_90_DAYS).toHaveLength(90);
    AI_ROADMAP_90_DAYS.forEach((day, idx) => {
      expect(day.dayNumber).toBe(idx + 1);
      expect(day.mainTopic.trim().length).toBeGreaterThan(3);
      expect(day.subtopics.length).toBeGreaterThanOrEqual(2);
      expect(day.learningObjectives.length).toBeGreaterThanOrEqual(1);
      expect(day.practicalTask.trim().length).toBeGreaterThan(10);
      expect(day.expectedOutput.trim().length).toBeGreaterThan(5);
      expect(day.estimatedMinutes).toBeGreaterThan(0);
      expect(day.resourceLinks.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('formats 12-hour times and durations cleanly', () => {
    expect(formatTime12h('05:30')).toBe('5:30 AM');
    expect(formatTime12h('13:30')).toBe('1:30 PM');
    expect(formatDuration(0)).toBe('—');
    expect(formatDuration(30)).toBe('30 min');
    expect(formatDuration(150)).toBe('2.5 hours');
  });

  it('maps baseline Dec 24 2026 to Mar 23 2027 cleanly', () => {
    const day90 = getJourneyDayInfo('2026-12-24', 90, '2027-03-23');
    expect(day90.currentDay).toBe(90);
    expect(day90.endDate).toBe('2027-03-23');
  });
});

describe('Sequential Date-Aware Progression & Missed Day Rules (Dec 24–28 Scenario)', () => {
  it('keeps Day 3 pending on Dec 27 when missed on Dec 26, and unlocks Day 4 on Dec 28 only after Day 3 is completed', () => {
    const state = createInitialState();

    // Complete Day 1 on Dec 24 and Day 2 on Dec 25
    const d1Prog = getOrCreateLearningDayProgress(state, 1);
    state.dayProgress[1] = {
      ...d1Prog,
      subtopicsCompleted: d1Prog.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
      completed: true,
      completedOnDate: '2026-12-24',
    };

    const d2Prog = getOrCreateLearningDayProgress(state, 2);
    state.dayProgress[2] = {
      ...d2Prog,
      subtopicsCompleted: d2Prog.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
      completed: true,
      completedOnDate: '2026-12-25',
    };

    // Partially start Day 3 on Dec 26 (1 subtopic done, NOT completed)
    const d3Prog = getOrCreateLearningDayProgress(state, 3);
    state.dayProgress[3] = {
      ...d3Prog,
      subtopicsCompleted: d3Prog.subtopicsCompleted.map((_, i) => i === 0),
      practicalCompleted: false,
      completed: false,
    };

    // Today is Dec 27, 2026
    const todayDec27 = '2026-12-27';
    const schedBefore = computeSequentialSchedule(state, todayDec27);

    // Current learning day MUST still be Day 3 (not Day 4!)
    expect(schedBefore.currentLearningDay).toBe(3);
    expect(schedBefore.completedDaysCount).toBe(2);
    expect(schedBefore.missedCalendarDates.map((m) => m.date)).toEqual(['2026-12-26']);

    // Clicking Dec 26 shows original Day 3 as missed-pending with its preserved subtopic progress
    const dec26Slot = resolveDateToLearningDay(state, '2026-12-26', todayDec27);
    expect(dec26Slot.dayNumber).toBe(3);
    expect(dec26Slot.status).toBe('missed-pending');
    expect(dec26Slot.isLocked).toBe(false);

    // Clicking Dec 27 shows Day 3 again (active today), NOT Day 4!
    const dec27Slot = resolveDateToLearningDay(state, '2026-12-27', todayDec27);
    expect(dec27Slot.dayNumber).toBe(3);
    expect(dec27Slot.status).toBe('active-today');
    expect(dec27Slot.isLocked).toBe(false);

    // Clicking Dec 28 shows Day 4 already unlocked even while Day 3 is pending
    const dec28SlotBefore = resolveDateToLearningDay(state, '2026-12-28', todayDec27);
    expect(dec28SlotBefore.dayNumber).toBe(4);
    expect(dec28SlotBefore.status).toBe('unlocked-upcoming');
    expect(dec28SlotBefore.isLocked).toBe(false);

    // Now manually complete Day 3 on Dec 27
    state.dayProgress[3] = {
      ...state.dayProgress[3],
      subtopicsCompleted: d3Prog.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
      completed: true,
      completedOnDate: '2026-12-27',
    };

    const schedAfter = computeSequentialSchedule(state, todayDec27);
    expect(schedAfter.currentLearningDay).toBe(4);
    expect(schedAfter.completedDaysCount).toBe(3);
    expect(schedAfter.daySchedules[4].plannedDate).toBe('2026-12-28');
    expect(schedAfter.projectedEndDate).toBe('2027-03-24'); // Shifted by 1 missed day!

    // Dec 26 retains missed status (completed later on Dec 27)
    const dec26After = resolveDateToLearningDay(state, '2026-12-26', todayDec27);
    expect(dec26After.dayNumber).toBe(3);
    expect(dec26After.status).toBe('missed-on-date');
    expect(dec26After.completedOnDate).toBe('2026-12-27');

    // Dec 27 shows Day 3 completed
    const dec27After = resolveDateToLearningDay(state, '2026-12-27', todayDec27);
    expect(dec27After.dayNumber).toBe(3);
    expect(dec27After.status).toBe('completed');

    // Dec 28 unlocks Day 4!
    const dec28After = resolveDateToLearningDay(state, '2026-12-28', todayDec27);
    expect(dec28After.dayNumber).toBe(4);
    expect(dec28After.status).toBe('unlocked-upcoming');
    expect(dec28After.isLocked).toBe(false);
  });

  it('never advances to Day 2 automatically when date changes from Dec 24 to Dec 30 without completing Day 1', () => {
    const state = createInitialState();
    const todayDec30 = '2026-12-30';
    const sched = computeSequentialSchedule(state, todayDec30);

    expect(sched.currentLearningDay).toBe(1);
    expect(sched.missedCalendarDates).toHaveLength(6); // Dec 24..29 missed for Day 1
    const dec30Slot = resolveDateToLearningDay(state, todayDec30, todayDec30);
    expect(dec30Slot.dayNumber).toBe(1);
    expect(dec30Slot.status).toBe('active-today');
  });
});

describe('Daily Parallel Habits, Completion Gate & V1/V2 Migration', () => {
  it('migrates v2 dayCurriculumLogs cleanly into v3 dayProgress without losing progress', () => {
    const v2Sample = {
      version: 2,
      settings: {
        startDate: '2026-12-24',
        targetDays: 90,
        theme: 'dark',
        streakThresholdPercent: 50,
        dailyPriorities: ['Finish Python'],
        userName: 'Siva',
      },
      dayCurriculumLogs: {
        '2026-12-24': {
          date: '2026-12-24',
          subtopicsCompleted: [true, true, true, true],
          practicalCompleted: true,
          notes: 'Day 1 done!',
          dayMarkedCompleted: true,
          completedAt: '2026-12-24T11:00:00Z',
          rescheduledItems: [],
        },
      },
    };

    const migrated = sanitizeAndMigrateState(v2Sample);
    expect(migrated.version).toBe(3);
    expect(migrated.dayProgress[1].completed).toBe(true);
    expect(migrated.dayProgress[1].completedOnDate).toBe('2026-12-24');
    expect(migrated.dayProgress[1].notes).toBe('Day 1 done!');
  });

  it('activates SQL daily requirement starting at Day 16 and enforces completion gate', () => {
    const state = createInitialState();
    const day1Habits = getHabitStatsForDate(state, '2026-12-24', 1);
    expect(day1Habits.requiredKeys).not.toContain('sql');
    expect(day1Habits.totalRequiredCount).toBe(5);

    const day16Date = addDays('2026-12-24', 15);
    const day16Habits = getHabitStatsForDate(state, day16Date, 16);
    expect(day16Habits.requiredKeys).toContain('sql');
    expect(day16Habits.totalRequiredCount).toBe(6);

    const gateBefore = canCompleteLearningDay(state, 1, '2026-12-24');
    expect(gateBefore.canComplete).toBe(false);

    const d1 = getOrCreateLearningDayProgress(state, 1);
    state.dayProgress[1] = {
      ...d1,
      subtopicsCompleted: d1.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
    };
    const hLog = getOrCreateHabitLog(state, '2026-12-24');
    hLog.habits.aiAutomation.completed = true;
    hLog.habits.english.completed = true;
    hLog.habits.dsa.completed = true;
    hLog.habits.aptitude.completed = true;
    hLog.habits.jobSearch.completed = true;
    state.habitLogs['2026-12-24'] = hLog;

    const gateAfter = canCompleteLearningDay(state, 1, '2026-12-24');
    expect(gateAfter.canComplete).toBe(true);
  });

  it('computes streaks, phase progress, projects, DSA stats, and weekly report accurately', () => {
    const state = createInitialState();
    const d1 = getOrCreateLearningDayProgress(state, 1);
    state.dayProgress[1] = {
      ...d1,
      subtopicsCompleted: d1.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
      completed: true,
      completedOnDate: '2026-12-24',
    };
    const d2 = getOrCreateLearningDayProgress(state, 2);
    state.dayProgress[2] = {
      ...d2,
      subtopicsCompleted: d2.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
      completed: true,
      completedOnDate: '2026-12-25',
    };

    const streaks = calculateStreaks(state, '2026-12-25');
    expect(streaks.currentStreak).toBe(2);
    expect(streaks.longestStreak).toBe(2);

    const journeyProg = calculateJourneyProgress(state, '2026-12-25');
    expect(journeyProg.completedDaysCount).toBe(2);

    const phaseProg = calculatePhaseProgress(state);
    expect(phaseProg).toHaveLength(7);
    expect(phaseProg[0].completedDays).toBe(2);

    state.projects[0].tasks = state.projects[0].tasks.map((t) => ({
      ...t,
      completed: true,
    }));
    expect(calculateProjectsSummary(state.projects).completedProjects).toBe(1);

    const tplLog = createDailyLogFromTemplate('2026-12-24', state.scheduleTemplates);
    tplLog.tasks[3] = { ...tplLog.tasks[3], status: 'completed' };
    const synced = syncTemplateToDailyLog(tplLog, state.scheduleTemplates);
    expect(getDayTaskStats(synced.tasks).completedCount).toBe(1);

    state.dsaProblems = [
      {
        id: '1',
        name: 'Two Sum',
        topic: 'Arrays',
        difficulty: 'Easy',
        link: '',
        solveMode: 'Independent',
        notes: '',
        solvedDate: '2026-12-24',
        createdAt: '2026-12-24T10:00:00Z',
      },
    ];
    expect(calculateDsaStats(state.dsaProblems).independentPercent).toBe(100);

    const report = generateWeeklyReport(state, '2026-12-24', '2026-12-25');
    expect(report.dsaSolvedInWeek).toBe(1);
  });
});

describe('Cloud Sync Non-Destructive Merge (localStorage -> Supabase)', () => {
  it('merges local and cloud progress without overwriting completed tasks, notes, or problems', () => {
    const cloud = createInitialState();
    const local = createInitialState();

    expect(hasMeaningfulProgress(local)).toBe(false);

    // Cloud has Day 1 completed
    const cDay1 = getOrCreateLearningDayProgress(cloud, 1);
    cloud.dayProgress[1] = {
      ...cDay1,
      subtopicsCompleted: cDay1.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
      notes: 'Cloud note',
      completed: true,
      completedOnDate: '2026-12-24',
    };

    // Local has Day 2 started + notes + a DSA problem not in cloud yet
    const lDay2 = getOrCreateLearningDayProgress(local, 2);
    local.dayProgress[2] = {
      ...lDay2,
      subtopicsCompleted: [true, false, false],
      notes: 'Local Day 2 note',
      completed: false,
    };
    local.dsaProblems.push({
      id: 'dsa-local-1',
      name: 'Valid Anagram',
      topic: 'Strings',
      difficulty: 'Easy',
      link: '',
      solveMode: 'Independent',
      notes: 'Counter',
      solvedDate: '2026-12-25',
      createdAt: '2026-12-25T09:00:00Z',
    });

    expect(hasMeaningfulProgress(local)).toBe(true);

    const merged = mergeStatesPreservingProgress(cloud, local);
    expect(merged.dayProgress[1].completed).toBe(true);
    expect(merged.dayProgress[1].notes).toBe('Cloud note');
    expect(merged.dayProgress[2].subtopicsCompleted[0]).toBe(true);
    expect(merged.dayProgress[2].notes).toBe('Local Day 2 note');
    expect(merged.dsaProblems).toHaveLength(1);
    expect(merged.dsaProblems[0].name).toBe('Valid Anagram');
  });
});
