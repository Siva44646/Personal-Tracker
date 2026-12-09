import { describe, expect, it } from 'vitest';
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
  calculateStreaks,
  calculateSubjectProgress,
  createDailyLogFromTemplate,
  generateWeeklyReport,
  getDayTaskStats,
  syncTemplateToDailyLog,
} from './trackerEngine';

describe('Date & Journey Day Calculations', () => {
  it('handles pre-start, active journey, and post-journey dates accurately', () => {
    const pre = getJourneyDayInfo('2026-12-10', 90, '2026-12-09');
    expect(pre.isBeforeStart).toBe(true);
    expect(pre.daysUntilStart).toBe(1);
    expect(pre.currentDay).toBe(0);
    expect(pre.daysRemaining).toBe(90);

    const day1 = getJourneyDayInfo('2026-12-10', 90, '2026-12-10');
    expect(day1.isBeforeStart).toBe(false);
    expect(day1.currentDay).toBe(1);
    expect(day1.daysRemaining).toBe(89);

    const day90 = getJourneyDayInfo('2026-12-10', 90, addDays('2026-12-10', 89));
    expect(day90.currentDay).toBe(90);
    expect(day90.daysRemaining).toBe(0);
    expect(day90.isAfterEnd).toBe(false);

    const post = getJourneyDayInfo('2026-12-10', 90, addDays('2026-12-10', 95));
    expect(post.isAfterEnd).toBe(true);
    expect(post.currentDay).toBe(90);
    expect(post.daysRemaining).toBe(0);
  });

  it('formats 12-hour times and durations cleanly', () => {
    expect(formatTime12h('05:00')).toBe('5:00 AM');
    expect(formatTime12h('13:15')).toBe('1:15 PM');
    expect(formatDuration(0)).toBe('—');
    expect(formatDuration(15)).toBe('15 min');
    expect(formatDuration(150)).toBe('2.5 hours');
  });
});

describe('Task Completion, Streaks, and Dynamic Roadmap Preservation', () => {
  it('computes day completion percentage and focused study time from actual tasks', () => {
    const state = createInitialState();
    const log = createDailyLogFromTemplate('2026-12-10', state.scheduleTemplates);
    expect(log.tasks).toHaveLength(17);

    // Mark Core Java (150m study) completed and DSA (90m study) partial
    const updatedTasks = log.tasks.map((t) => {
      if (t.title === 'Core Java') return { ...t, status: 'completed' as const };
      if (t.title === 'DSA with Java') return { ...t, status: 'partial' as const };
      if (t.title === 'Wake up') return { ...t, status: 'missed' as const };
      return t;
    });

    const stats = getDayTaskStats(updatedTasks);
    expect(stats.completedCount).toBe(1);
    expect(stats.partialCount).toBe(1);
    expect(stats.missedCount).toBe(1);
    expect(stats.earnedCredits).toBe(1.5);
    expect(stats.completionPercent).toBe(Math.round((1.5 / 17) * 100));
    expect(stats.focusedStudyMinutes).toBe(150 + 45);
  });

  it('preserves historical logs when future schedule template changes', () => {
    const state = createInitialState();
    const day1 = createDailyLogFromTemplate('2026-12-10', state.scheduleTemplates);
    day1.tasks[4] = { ...day1.tasks[4], status: 'completed', notes: 'Done OOP' };

    const modifiedTemplates = [
      ...state.scheduleTemplates.filter((t) => t.id !== 'tpl-aptitude'),
      {
        id: 'tpl-custom',
        time: '19:00',
        title: 'System Design Reading',
        durationMinutes: 45,
        category: 'Backend + APIs' as const,
        isStudyTask: true,
        active: true,
      },
    ];

    const syncedDay1 = syncTemplateToDailyLog(day1, modifiedTemplates);
    // Completed task remains untouched even if template changed, and new pending task is added
    const javaTask = syncedDay1.tasks.find((t) => t.id === day1.tasks[4].id);
    expect(javaTask?.status).toBe('completed');
    expect(javaTask?.notes).toBe('Done OOP');
    expect(syncedDay1.tasks.some((t) => t.title === 'System Design Reading')).toBe(true);
    // Deleted pending template is removed from pending tasks
    expect(syncedDay1.tasks.some((t) => t.templateId === 'tpl-aptitude')).toBe(false);
  });

  it('recalculates overall progress dynamically when targetDays changes without deleting past logs', () => {
    const state = createInitialState();
    const day1 = createDailyLogFromTemplate('2026-12-10', state.scheduleTemplates);
    // Complete all 17 tasks on Day 1
    day1.tasks = day1.tasks.map((t) => ({ ...t, status: 'completed' as const }));
    const day80 = createDailyLogFromTemplate(
      addDays('2026-12-10', 79),
      state.scheduleTemplates
    );
    day80.tasks = day80.tasks.map((t) => ({ ...t, status: 'completed' as const }));

    state.dailyLogs[day1.date] = day1;
    state.dailyLogs[day80.date] = day80;

    // For 90 days: 2 full days out of 90 -> ~2%
    const p90 = calculateJourneyProgress(state);
    expect(p90.overallPercent).toBe(Math.round((34 / (90 * 17)) * 100));

    // Shorten to 60 days: day 80 is outside 60-day window, yet remains stored in dailyLogs!
    state.settings.targetDays = 60;
    const p60 = calculateJourneyProgress(state);
    expect(p60.overallPercent).toBe(Math.round((17 / (60 * 17)) * 100));
    expect(state.dailyLogs[day80.date]).toBeDefined();

    // Extend back to 100 days: day 80 automatically counts again!
    state.settings.targetDays = 100;
    const p100 = calculateJourneyProgress(state);
    expect(p100.overallPercent).toBe(Math.round((34 / (100 * 17)) * 100));
  });

  it('calculates current and longest streaks accurately', () => {
    const state = createInitialState();
    const d1 = '2026-12-10';
    const d2 = '2026-12-11';
    const d3 = '2026-12-12';
    const d5 = '2026-12-14';
    const d6 = '2026-12-15';

    for (const d of [d1, d2, d3, d5, d6]) {
      const log = createDailyLogFromTemplate(d, state.scheduleTemplates);
      log.tasks = log.tasks.map((t, idx) =>
        idx < 10 ? { ...t, status: 'completed' as const } : t
      ); // 10/17 = 59% >= 50%
      state.dailyLogs[d] = log;
    }

    const streaks = calculateStreaks(state, d6);
    expect(streaks.longestStreak).toBe(3);
    expect(streaks.currentStreak).toBe(2);
  });
});

describe('Subject Progress, DSA Stats, Weekly Report & Backup Sanitization', () => {
  it('computes subject progress, DSA topic metrics, and weekly report', () => {
    const state = createInitialState();
    state.subjects[0].topics[0].status = 'Completed';
    state.subjects[0].topics[1].status = 'In Progress';
    const subProg = calculateSubjectProgress(state.subjects);
    expect(subProg[0].completedTopics).toBe(1);
    expect(subProg[0].inProgressTopics).toBe(1);
    expect(subProg[0].percent).toBe(Math.round((1.5 / 14) * 100));

    state.dsaProblems = [
      {
        id: '1',
        name: 'Two Sum',
        topic: 'Arrays',
        difficulty: 'Easy',
        link: '',
        solveMode: 'Independent',
        notes: '',
        solvedDate: '2026-12-10',
        createdAt: '2026-12-10T10:00:00Z',
      },
      {
        id: '2',
        name: '3Sum',
        topic: 'Two pointers',
        difficulty: 'Medium',
        link: '',
        solveMode: 'Needed Hints',
        notes: '',
        solvedDate: '2026-12-11',
        createdAt: '2026-12-11T10:00:00Z',
      },
    ];

    const dsa = calculateDsaStats(state.dsaProblems);
    expect(dsa.totalSolved).toBe(2);
    expect(dsa.independentPercent).toBe(50);

    state.fitnessLogs['2026-12-10'] = {
      date: '2026-12-10',
      status: 'completed',
      workoutType: 'Strength & Mobility',
      durationMinutes: 45,
      setsReps: '3x12',
      bodyWeight: null,
      notes: '',
    };

    const report = generateWeeklyReport(state, '2026-12-10');
    expect(report.dsaSolvedInWeek).toBe(2);
    expect(report.exerciseCompletedDays).toBe(1);
    expect(report.suggestedPriorities.length).toBeGreaterThan(0);
  });

  it('safely migrates and sanitizes imported JSON payloads', () => {
    const sanitized = sanitizeAndMigrateState({
      settings: { targetDays: 120, startDate: '2026-12-15' },
    });
    expect(sanitized.settings.targetDays).toBe(120);
    expect(sanitized.settings.startDate).toBe('2026-12-15');
    expect(sanitized.subjects.length).toBe(5);
    expect(sanitized.scheduleTemplates.length).toBe(17);
  });
});
