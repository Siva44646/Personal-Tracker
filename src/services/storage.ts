import { createInitialState } from '../data/defaults';
import type { AppState } from '../types/tracker';

export const STORAGE_KEY = 'personal_90_day_tracker_v1';

export interface StorageAdapter {
  load(): AppState;
  save(state: AppState): void;
  reset(): AppState;
  exportJson(state: AppState): string;
  importJson(rawJson: string): AppState;
}

export function sanitizeAndMigrateState(raw: unknown): AppState {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const parsed = raw as Partial<AppState>;

  return {
    version: typeof parsed.version === 'number' ? parsed.version : fallback.version,
    settings: {
      ...fallback.settings,
      ...(parsed.settings ?? {}),
      theme: 'dark',
      targetDays:
        parsed.settings && typeof parsed.settings.targetDays === 'number' && parsed.settings.targetDays >= 1
          ? Math.floor(parsed.settings.targetDays)
          : fallback.settings.targetDays,
      streakThresholdPercent:
        parsed.settings &&
        typeof parsed.settings.streakThresholdPercent === 'number' &&
        parsed.settings.streakThresholdPercent >= 1 &&
        parsed.settings.streakThresholdPercent <= 100
          ? parsed.settings.streakThresholdPercent
          : fallback.settings.streakThresholdPercent,
      dailyPriorities: Array.isArray(parsed.settings?.dailyPriorities)
        ? parsed.settings.dailyPriorities
        : fallback.settings.dailyPriorities,
    },
    scheduleTemplates: Array.isArray(parsed.scheduleTemplates)
      ? parsed.scheduleTemplates
      : fallback.scheduleTemplates,
    englishTemplate: Array.isArray(parsed.englishTemplate)
      ? parsed.englishTemplate
      : fallback.englishTemplate,
    phases: Array.isArray(parsed.phases) && parsed.phases.length > 0
      ? parsed.phases
      : fallback.phases,
    dailyLogs:
      parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {},
    subjects: Array.isArray(parsed.subjects) && parsed.subjects.length > 0
      ? parsed.subjects
      : fallback.subjects,
    dsaProblems: Array.isArray(parsed.dsaProblems) ? parsed.dsaProblems : [],
    englishLogs:
      parsed.englishLogs && typeof parsed.englishLogs === 'object' ? parsed.englishLogs : {},
    fitnessLogs:
      parsed.fitnessLogs && typeof parsed.fitnessLogs === 'object' ? parsed.fitnessLogs : {},
    jobApplications: Array.isArray(parsed.jobApplications) ? parsed.jobApplications : [],
  };
}

export class LocalStorageAdapter implements StorageAdapter {
  private readonly key: string;

  constructor(key: string = STORAGE_KEY) {
    this.key = key;
  }

  load(): AppState {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) {
        const initial = createInitialState();
        this.save(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      return sanitizeAndMigrateState(parsed);
    } catch {
      return createInitialState();
    }
  }

  save(state: AppState): void {
    try {
      window.localStorage.setItem(this.key, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save tracker state to localStorage:', err);
    }
  }

  reset(): AppState {
    const fresh = createInitialState();
    this.save(fresh);
    return fresh;
  }

  exportJson(state: AppState): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'Personal 90-Day Self-Improvement & IT Job Prep Tracker',
        data: state,
      },
      null,
      2
    );
  }

  importJson(rawJson: string): AppState {
    const parsed = JSON.parse(rawJson);
    const payload =
      parsed && typeof parsed === 'object' && 'data' in parsed
        ? (parsed as { data: unknown }).data
        : parsed;
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid backup file format.');
    }
    const migrated = sanitizeAndMigrateState(payload);
    this.save(migrated);
    return migrated;
  }
}

export const defaultStorageAdapter = new LocalStorageAdapter();
