import {
  createInitialState,
  DEFAULT_ENGLISH_TEMPLATE,
  DEFAULT_PHASES,
  DEFAULT_PROJECTS,
  DEFAULT_SCHEDULE_TEMPLATES,
  DEFAULT_SUBJECTS,
} from '../data/defaults';
import type {
  AppState,
  DayCurriculumState,
  LearningDayProgress,
  SubjectTrack,
} from '../types/tracker';
import { diffDays } from '../utils/date';

export const STORAGE_KEY = 'personal_90_day_tracker_v1';

export interface StorageAdapter {
  load(): AppState;
  save(state: AppState): void;
  reset(): AppState;
  exportJson(state: AppState): string;
  importJson(rawJson: string): AppState;
}

function mergeSubjectsForV2(existingSubjects: SubjectTrack[]): SubjectTrack[] {
  const existingById = new Map(existingSubjects.map((s) => [s.id, s]));
  const merged: SubjectTrack[] = [];

  for (const defSub of DEFAULT_SUBJECTS) {
    const prev = existingById.get(defSub.id);
    if (!prev) {
      merged.push({
        ...defSub,
        topics: defSub.topics.map((t) => ({ ...t })),
      });
      continue;
    }

    const prevTopicsByTitle = new Map(
      prev.topics.map((t) => [t.title.toLowerCase(), t])
    );
    const mergedTopics = defSub.topics.map((defTopic) => {
      const matched = prevTopicsByTitle.get(defTopic.title.toLowerCase());
      return matched
        ? {
            ...defTopic,
            status: matched.status,
            notes: matched.notes,
          }
        : { ...defTopic };
    });

    // Preserve any custom topics added by the user
    for (const prevTopic of prev.topics) {
      if (
        prevTopic.isCustom &&
        !mergedTopics.some(
          (m) => m.title.toLowerCase() === prevTopic.title.toLowerCase()
        )
      ) {
        mergedTopics.push({ ...prevTopic });
      }
    }

    merged.push({
      ...defSub,
      topics: mergedTopics,
    });
  }

  // Keep any completely custom subjects the user created
  const defaultIds = new Set(DEFAULT_SUBJECTS.map((s) => s.id));
  for (const prev of existingSubjects) {
    if (!defaultIds.has(prev.id)) {
      merged.push(prev);
    }
  }

  return merged;
}

function migrateDayProgressFromLogs(
  startDate: string,
  targetDays: number,
  dayCurriculumLogs: Record<string, DayCurriculumState>
): Record<number, LearningDayProgress> {
  const result: Record<number, LearningDayProgress> = {};
  const entries = Object.entries(dayCurriculumLogs).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  for (const [dateStr, cur] of entries) {
    const dayNum = diffDays(startDate, dateStr) + 1;
    if (dayNum < 1 || dayNum > targetDays) continue;
    const hasActivity =
      cur.subtopicsCompleted.some(Boolean) ||
      cur.practicalCompleted ||
      cur.notes.trim().length > 0 ||
      cur.dayMarkedCompleted;
    if (!hasActivity) continue;
    result[dayNum] = {
      dayNumber: dayNum,
      subtopicsCompleted: [...cur.subtopicsCompleted],
      practicalCompleted: cur.practicalCompleted,
      actualMinutes: cur.actualMinutes,
      notes: cur.notes,
      completed: cur.dayMarkedCompleted,
      completedOnDate: cur.dayMarkedCompleted
        ? cur.completedAt?.slice(0, 10) || dateStr
        : undefined,
    };
  }
  return result;
}

export function sanitizeAndMigrateState(raw: unknown): AppState {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const parsed = raw as Partial<AppState>;
  const rawVersion = typeof parsed.version === 'number' ? parsed.version : 1;
  const isV1Upgrade = rawVersion < 2;

  const prevStartDate = parsed.settings?.startDate;
  const migratedStartDate =
    isV1Upgrade && (!prevStartDate || prevStartDate === '2026-12-10')
      ? fallback.settings.startDate
      : prevStartDate || fallback.settings.startDate;

  const existingSubjects =
    Array.isArray(parsed.subjects) && parsed.subjects.length > 0
      ? parsed.subjects
      : [];

  const targetDays =
    parsed.settings &&
    typeof parsed.settings.targetDays === 'number' &&
    parsed.settings.targetDays >= 1
      ? Math.floor(parsed.settings.targetDays)
      : fallback.settings.targetDays;

  const existingDayCurriculumLogs =
    parsed.dayCurriculumLogs && typeof parsed.dayCurriculumLogs === 'object'
      ? parsed.dayCurriculumLogs
      : {};

  const hasDayProgress =
    parsed.dayProgress &&
    typeof parsed.dayProgress === 'object' &&
    Object.keys(parsed.dayProgress).length > 0;

  const migratedDayProgress = hasDayProgress
    ? parsed.dayProgress!
    : migrateDayProgressFromLogs(
        migratedStartDate,
        targetDays,
        existingDayCurriculumLogs
      );

  const rawTemplates =
    !isV1Upgrade && Array.isArray(parsed.scheduleTemplates)
      ? parsed.scheduleTemplates
      : DEFAULT_SCHEDULE_TEMPLATES.map((item) => ({ ...item }));
  const cleanedTemplates = rawTemplates.filter((t) => t.id !== 'tpl-java-rev');

  const rawDailyLogs =
    parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {};
  const cleanedDailyLogs = Object.fromEntries(
    Object.entries(rawDailyLogs).map(([d, log]) => [
      d,
      log && Array.isArray(log.tasks)
        ? {
            ...log,
            tasks: log.tasks.filter(
              (task) =>
                !(
                  task.id === 'tpl-java-rev' ||
                  task.id.startsWith('tpl-java-rev') ||
                  (task.category === 'Java Revision' && task.status === 'pending')
                )
            ),
          }
        : log,
    ])
  );

  const rawSubjects = isV1Upgrade
    ? mergeSubjectsForV2(existingSubjects)
    : existingSubjects.length > 0
    ? existingSubjects
    : fallback.subjects;
  const cleanedSubjects = rawSubjects.filter(
    (s) => !(s.id === 'java' && s.name === 'Java Revision (Secondary)')
  );

  return {
    version: 3,
    settings: {
      ...fallback.settings,
      ...(parsed.settings ?? {}),
      startDate: migratedStartDate,
      theme: 'dark',
      targetDays,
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
    scheduleTemplates: cleanedTemplates,
    englishTemplate:
      !isV1Upgrade && Array.isArray(parsed.englishTemplate)
        ? parsed.englishTemplate
        : DEFAULT_ENGLISH_TEMPLATE.map((item) => ({ ...item })),
    phases:
      !isV1Upgrade && Array.isArray(parsed.phases) && parsed.phases.length > 0
        ? parsed.phases
        : DEFAULT_PHASES.map((phase) => ({ ...phase, goals: [...phase.goals] })),
    roadmapDays:
      !isV1Upgrade && Array.isArray(parsed.roadmapDays) && parsed.roadmapDays.length > 0
        ? parsed.roadmapDays
        : fallback.roadmapDays,
    dayProgress: migratedDayProgress,
    dayCurriculumLogs: existingDayCurriculumLogs,
    habitLogs:
      parsed.habitLogs && typeof parsed.habitLogs === 'object'
        ? parsed.habitLogs
        : {},
    projects:
      Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? parsed.projects
        : DEFAULT_PROJECTS.map((p) => ({
            ...p,
            techStack: [...p.techStack],
            tasks: p.tasks.map((t) => ({ ...t })),
            safetyRules: p.safetyRules ? [...p.safetyRules] : undefined,
          })),
    dailyLogs: cleanedDailyLogs,
    subjects: cleanedSubjects,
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
      const migrated = sanitizeAndMigrateState(parsed);
      if (!parsed.version || parsed.version < 3) {
        this.save(migrated);
      }
      return migrated;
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
        app: 'Ascend 90 — AI Application Development 90-Day Tracker',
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
