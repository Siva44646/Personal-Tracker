import { describe, expect, it } from 'vitest';
import { AI_ROADMAP_90_DAYS } from '../data/aiRoadmap90';
import { createInitialState } from '../data/defaults';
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
  calculateSubjectProgress,
  canMarkDayCompleted,
  createDailyLogFromTemplate,
  generateWeeklyReport,
  getCombinedDayProgress,
  getDayTaskStats,
  getHabitStatsForDate,
  getOrCreateDayCurriculum,
  getOrCreateHabitLog,
  syncTemplateToDailyLog,
} from './trackerEngine';

describe('90-Day AI Roadmap Data & Date Window (24 Dec 2026 – 23 Mar 2027)', () => {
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

  it('maps 2026-12-24 as Day 1 and 2027-03-23 as Day 90', () => {
    const day1 = getJourneyDayInfo('2026-12-24', 90, '2026-12-24');
    expect(day1.currentDay).toBe(1);
    expect(day1.daysRemaining).toBe(89);

    const day90 = getJourneyDayInfo('2026-12-24', 90, '2027-03-23');
    expect(day90.currentDay).toBe(90);
    expect(day90.daysRemaining).toBe(0);
    expect(day90.endDate).toBe('2027-03-23');
  });

  it('formats 12-hour times and durations cleanly', () => {
    expect(formatTime12h('05:30')).toBe('5:30 AM');
    expect(formatTime12h('13:30')).toBe('1:30 PM');
    expect(formatDuration(0)).toBe('—');
    expect(formatDuration(30)).toBe('30 min');
    expect(formatDuration(150)).toBe('2.5 hours');
  });
});

describe('V1 -> V2 Migration & Historical Data Preservation', () => {
  it('migrates v1 state to v2 without losing existing logs, DSA, jobs, or custom topics', () => {
    const v1Sample = {
      version: 1,
      settings: {
        startDate: '2026-12-10',
        targetDays: 90,
        theme: 'dark',
        streakThresholdPercent: 60,
        dailyPriorities: ['My custom priority'],
        userName: 'Siva',
      },
      dailyLogs: {
        '2026-12-15': {
          date: '2026-12-15',
          tasks: [],
          review: {
            learnedToday: 'Learned Java OOP',
            biggestDifficulty: '',
            improveTomorrow: '',
            tomorrowPriorities: [],
          },
          createdAt: '2026-12-15T10:00:00Z',
          updatedAt: '2026-12-15T10:00:00Z',
        },
      },
      dsaProblems: [
        {
          id: 'p1',
          name: 'Two Sum',
          topic: 'Arrays',
          difficulty: 'Easy',
          link: '',
          solveMode: 'Independent',
          notes: '',
          solvedDate: '2026-12-15',
          createdAt: '2026-12-15T10:00:00Z',
        },
      ],
      jobApplications: [
        {
          id: 'j1',
          company: 'Acme AI',
          role: 'Junior AI Engineer',
          jobLink: '',
          packageStipend: '8 LPA',
          applicationDate: '2026-12-20',
          status: 'Applied',
          followUpDate: '',
          notes: '',
          updatedAt: '2026-12-20T10:00:00Z',
        },
      ],
      subjects: [
        {
          id: 'dsa',
          name: 'DSA',
          color: '#6366f1',
          description: 'DSA',
          topics: [
            { id: 'dsa-2', title: 'Arrays', status: 'Completed', notes: 'Done' },
            { id: 'dsa-custom', title: 'Trie', status: 'In Progress', notes: '', isCustom: true },
          ],
        },
      ],
    };

    const migrated = sanitizeAndMigrateState(v1Sample);
    expect(migrated.version).toBe(2);
    expect(migrated.settings.userName).toBe('Siva');
    expect(migrated.settings.startDate).toBe('2026-12-24');
    expect(migrated.settings.streakThresholdPercent).toBe(60);
    expect(migrated.dailyLogs['2026-12-15'].review.learnedToday).toBe('Learned Java OOP');
    expect(migrated.dsaProblems).toHaveLength(1);
    expect(migrated.jobApplications).toHaveLength(1);
    expect(migrated.phases).toHaveLength(7);
    expect(migrated.projects).toHaveLength(5);
    expect(migrated.roadmapDays).toHaveLength(90);

    const dsaSub = migrated.subjects.find((s) => s.id === 'dsa');
    expect(dsaSub?.topics.find((t) => t.title === 'Arrays')?.status).toBe('Completed');
    expect(dsaSub?.topics.find((t) => t.title === 'Trie')?.status).toBe('In Progress');
  });
});

describe('Daily Parallel Habits, Completion Gate, Missed Days & Streaks', () => {
  it('activates SQL daily requirement starting at Day 16', () => {
    const state = createInitialState();
    const day1Habits = getHabitStatsForDate(state, '2026-12-24', 1);
    expect(day1Habits.requiredKeys).not.toContain('sql');
    expect(day1Habits.totalRequiredCount).toBe(5); // aiAutomation, english, dsa, aptitude, jobSearch

    const day16Date = addDays('2026-12-24', 15);
    const day16Habits = getHabitStatsForDate(state, day16Date, 16);
    expect(day16Habits.requiredKeys).toContain('sql');
    expect(day16Habits.totalRequiredCount).toBe(6);
  });

  it('blocks marking a day completed until required learning tasks and habits are finished', () => {
    const state = createInitialState();
    const d1 = '2026-12-24';

    const initialGate = canMarkDayCompleted(state, d1);
    expect(initialGate.canComplete).toBe(false);
    expect(initialGate.reasons.length).toBe(2);

    // Complete all Day 1 subtopics + practical task
    const cur = getOrCreateDayCurriculum(state, d1);
    state.dayCurriculumLogs[d1] = {
      ...cur,
      subtopicsCompleted: cur.subtopicsCompleted.map(() => true),
      practicalCompleted: true,
    };

    // Still blocked because habits aren't done
    const midGate = canMarkDayCompleted(state, d1);
    expect(midGate.canComplete).toBe(false);
    expect(midGate.reasons).toHaveLength(1);

    // Complete all 5 Day 1 required habits
    const hLog = getOrCreateHabitLog(state, d1);
    hLog.habits.aiAutomation.completed = true;
    hLog.habits.english.completed = true;
    hLog.habits.dsa.completed = true;
    hLog.habits.aptitude.completed = true;
    hLog.habits.jobSearch.completed = true;
    state.habitLogs[d1] = hLog;

    const finalGate = canMarkDayCompleted(state, d1);
    expect(finalGate.canComplete).toBe(true);
    expect(finalGate.reasons).toHaveLength(0);
  });

  it('never auto-completes missed past days and calculates streaks accurately', () => {
    const state = createInitialState();
    const d1 = '2026-12-24';
    const d2 = '2026-12-25';
    const d3 = '2026-12-26';

    // Complete Day 1 & Day 3, leave Day 2 missed
    for (const d of [d1, d3]) {
      const cur = getOrCreateDayCurriculum(state, d);
      state.dayCurriculumLogs[d] = {
        ...cur,
        subtopicsCompleted: cur.subtopicsCompleted.map(() => true),
        practicalCompleted: true,
        dayMarkedCompleted: true,
      };
      const hLog = getOrCreateHabitLog(state, d);
      hLog.habits.aiAutomation.completed = true;
      hLog.habits.english.completed = true;
      hLog.habits.dsa.completed = true;
      hLog.habits.aptitude.completed = true;
      hLog.habits.jobSearch.completed = true;
      state.habitLogs[d] = hLog;
    }

    const d2Progress = getCombinedDayProgress(state, d2, d3);
    expect(d2Progress.isMissed).toBe(true);
    expect(d2Progress.dayMarkedCompleted).toBe(false);

    const journeyProg = calculateJourneyProgress(state, d3);
    expect(journeyProg.missedDates).toEqual([d2]);
    expect(journeyProg.completedDaysCount).toBe(2);

    const streaks = calculateStreaks(state, d3);
    expect(streaks.longestStreak).toBe(1);
    expect(streaks.currentStreak).toBe(1);
  });

  it('preserves historical timetable logs when template changes and calculates phase/project stats', () => {
    const state = createInitialState();
    const day1 = createDailyLogFromTemplate('2026-12-24', state.scheduleTemplates);
    day1.tasks[3] = { ...day1.tasks[3], status: 'completed', notes: 'Done Python setup' };

    const synced = syncTemplateToDailyLog(day1, state.scheduleTemplates);
    expect(synced.tasks.find((t) => t.id === day1.tasks[3].id)?.status).toBe('completed');

    const stats = getDayTaskStats(synced.tasks);
    expect(stats.completedCount).toBe(1);

    const phaseProg = calculatePhaseProgress(state, '2026-12-24');
    expect(phaseProg).toHaveLength(7);

    // Mark all tasks of Project 1 complete
    state.projects[0].tasks = state.projects[0].tasks.map((t) => ({
      ...t,
      completed: true,
    }));
    const projSummary = calculateProjectsSummary(state.projects);
    expect(projSummary.totalProjects).toBe(5);
    expect(projSummary.completedProjects).toBe(1);
  });
});

describe('Subject Progress, DSA Stats & Weekly Report', () => {
  it('computes subject progress, DSA topic metrics, and weekly report', () => {
    const state = createInitialState();
    state.subjects[0].topics[0].status = 'Completed';
    state.subjects[0].topics[1].status = 'In Progress';
    const subProg = calculateSubjectProgress(state.subjects);
    expect(subProg[0].completedTopics).toBe(1);
    expect(subProg[0].inProgressTopics).toBe(1);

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

    const dsa = calculateDsaStats(state.dsaProblems);
    expect(dsa.totalSolved).toBe(1);
    expect(dsa.independentPercent).toBe(100);

    const hLog = getOrCreateHabitLog(state, '2026-12-24');
    hLog.habits.aiAutomation.completed = true;
    hLog.habits.javaRevision.completed = true;
    state.habitLogs['2026-12-24'] = hLog;

    const report = generateWeeklyReport(state, '2026-12-24', '2026-12-24');
    expect(report.dsaSolvedInWeek).toBe(1);
    expect(report.n8nDaysInWeek).toBe(1);
    expect(report.javaRevisionDaysInWeek).toBe(1);
  });
});
