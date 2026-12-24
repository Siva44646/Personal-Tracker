import type { RealtimeChannel } from '@supabase/supabase-js';
import { createInitialState } from '../data/defaults';
import type {
  AppState,
  DailyHabitKey,
  DailyHabitLog,
  DailyLog,
  DsaProblem,
  EnglishDailyLog,
  FitnessDailyLog,
  JobApplication,
  LearningDayProgress,
  RoadmapProject,
  SubjectTrack,
  TopicStatus,
} from '../types/tracker';
import { sanitizeAndMigrateState } from './storage';
import { supabase } from './supabaseClient';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

const TOPIC_RANK: Record<TopicStatus, number> = {
  'Not Started': 0,
  'In Progress': 1,
  Completed: 2,
};

export function hasMeaningfulProgress(state: AppState): boolean {
  if (Object.keys(state.dayProgress).length > 0) return true;
  if (Object.keys(state.habitLogs).length > 0) return true;
  if (Object.keys(state.dailyLogs).length > 0) return true;
  if (state.dsaProblems.length > 0) return true;
  if (Object.keys(state.englishLogs).length > 0) return true;
  if (Object.keys(state.fitnessLogs).length > 0) return true;
  if (state.jobApplications.length > 0) return true;
  if (state.subjects.some((s) => s.topics.some((t) => t.status !== 'Not Started' || t.notes.trim()))) {
    return true;
  }
  if (
    state.projects.some(
      (p) =>
        p.githubUrl.trim() ||
        p.deployUrl.trim() ||
        p.notes.trim() ||
        p.tasks.some((t) => t.completed)
    )
  ) {
    return true;
  }
  return false;
}

function mergeSubjects(cloudSubs: SubjectTrack[], localSubs: SubjectTrack[]): SubjectTrack[] {
  const localMap = new Map(localSubs.map((s) => [s.id, s]));
  const result: SubjectTrack[] = cloudSubs.map((cSub) => {
    const lSub = localMap.get(cSub.id);
    if (!lSub) return cSub;

    const lTopicMap = new Map(lSub.topics.map((t) => [t.id, t]));
    const mergedTopics = cSub.topics.map((cTop) => {
      const lTop = lTopicMap.get(cTop.id);
      if (!lTop) return cTop;
      const bestStatus =
        TOPIC_RANK[lTop.status] > TOPIC_RANK[cTop.status]
          ? lTop.status
          : cTop.status;
      return {
        ...cTop,
        status: bestStatus,
        notes: cTop.notes.trim() ? cTop.notes : lTop.notes,
      };
    });

    const cIds = new Set(mergedTopics.map((t) => t.id));
    for (const lTop of lSub.topics) {
      if (!cIds.has(lTop.id)) mergedTopics.push(lTop);
    }

    return { ...cSub, topics: mergedTopics };
  });

  const cSubIds = new Set(result.map((s) => s.id));
  for (const lSub of localSubs) {
    if (!cSubIds.has(lSub.id)) result.push(lSub);
  }
  return result;
}

function mergeProjects(
  cloudProjs: RoadmapProject[],
  localProjs: RoadmapProject[]
): RoadmapProject[] {
  const localMap = new Map(localProjs.map((p) => [p.id, p]));
  const result: RoadmapProject[] = cloudProjs.map((cProj) => {
    const lProj = localMap.get(cProj.id);
    if (!lProj) return cProj;

    const lTaskMap = new Map(lProj.tasks.map((t) => [t.id, t]));
    const mergedTasks = cProj.tasks.map((ct) => {
      const lt = lTaskMap.get(ct.id);
      return lt ? { ...ct, completed: ct.completed || lt.completed } : ct;
    });
    const cTaskIds = new Set(mergedTasks.map((t) => t.id));
    for (const lt of lProj.tasks) {
      if (!cTaskIds.has(lt.id)) mergedTasks.push(lt);
    }

    return {
      ...cProj,
      githubUrl: cProj.githubUrl.trim() || lProj.githubUrl,
      deployUrl: cProj.deployUrl.trim() || lProj.deployUrl,
      notes: cProj.notes.trim() || lProj.notes,
      tasks: mergedTasks,
    };
  });

  const cProjIds = new Set(result.map((p) => p.id));
  for (const lProj of localProjs) {
    if (!cProjIds.has(lProj.id)) result.push(lProj);
  }
  return result;
}

/**
 * Non-destructive merge used when migrating localStorage data into a Supabase account
 * that may already contain cloud data. Never discards completed tasks, notes, or records.
 */
export function mergeStatesPreservingProgress(
  cloud: AppState,
  local: AppState
): AppState {
  // 1. Merge dayProgress
  const mergedDayProgress: Record<number, LearningDayProgress> = { ...cloud.dayProgress };
  for (const [k, lProg] of Object.entries(local.dayProgress)) {
    const dayNum = Number(k);
    const cProg = mergedDayProgress[dayNum];
    if (!cProg) {
      mergedDayProgress[dayNum] = lProg;
      continue;
    }
    const maxSubs = Math.max(
      cProg.subtopicsCompleted.length,
      lProg.subtopicsCompleted.length
    );
    const mergedSubs = Array.from(
      { length: maxSubs },
      (_, idx) =>
        Boolean(cProg.subtopicsCompleted[idx]) ||
        Boolean(lProg.subtopicsCompleted[idx])
    );
    const notes =
      cProg.notes.trim() && lProg.notes.trim() && cProg.notes.trim() !== lProg.notes.trim()
        ? `${cProg.notes.trim()}\n${lProg.notes.trim()}`
        : cProg.notes.trim() || lProg.notes;

    mergedDayProgress[dayNum] = {
      ...cProg,
      subtopicsCompleted: mergedSubs,
      practicalCompleted: cProg.practicalCompleted || lProg.practicalCompleted,
      actualMinutes: cProg.actualMinutes ?? lProg.actualMinutes,
      notes,
      completed: cProg.completed || lProg.completed,
      completedOnDate: cProg.completedOnDate || lProg.completedOnDate,
    };
  }

  // 2. Merge habitLogs
  const mergedHabits: Record<string, DailyHabitLog> = { ...cloud.habitLogs };
  const habitKeys: DailyHabitKey[] = [
    'aiAutomation',
    'english',
    'dsa',
    'aptitude',
    'sql',
    'javaRevision',
    'jobSearch',
  ];
  for (const [dateStr, lLog] of Object.entries(local.habitLogs)) {
    const cLog = mergedHabits[dateStr];
    if (!cLog) {
      mergedHabits[dateStr] = lLog;
      continue;
    }
    const nextHabits = { ...cLog.habits };
    for (const hk of habitKeys) {
      const ch = cLog.habits[hk];
      const lh = lLog.habits[hk];
      if (!lh) continue;
      if (!ch) {
        nextHabits[hk] = lh;
        continue;
      }
      nextHabits[hk] = {
        completed: ch.completed || lh.completed,
        minutesSpent: Math.max(ch.minutesSpent || 0, lh.minutesSpent || 0),
        countValue:
          ch.countValue !== undefined || lh.countValue !== undefined
            ? Math.max(ch.countValue ?? 0, lh.countValue ?? 0)
            : undefined,
        notes: ch.notes.trim() || lh.notes,
      };
    }
    mergedHabits[dateStr] = { date: dateStr, habits: nextHabits };
  }

  // 3. Merge dailyLogs
  const mergedDailyLogs: Record<string, DailyLog> = { ...cloud.dailyLogs };
  for (const [dateStr, lLog] of Object.entries(local.dailyLogs)) {
    const cLog = mergedDailyLogs[dateStr];
    if (!cLog) {
      mergedDailyLogs[dateStr] = lLog;
      continue;
    }
    const lTaskMap = new Map(lLog.tasks.map((t) => [t.id, t]));
    const mergedTasks = cLog.tasks.map((ct) => {
      const lt = lTaskMap.get(ct.id);
      if (!lt) return ct;
      return {
        ...ct,
        status: ct.status === 'pending' && lt.status !== 'pending' ? lt.status : ct.status,
        notes: ct.notes.trim() || lt.notes,
        actualMinutes: ct.actualMinutes ?? lt.actualMinutes,
      };
    });
    const cTaskIds = new Set(mergedTasks.map((t) => t.id));
    for (const lt of lLog.tasks) {
      if (!cTaskIds.has(lt.id)) mergedTasks.push(lt);
    }

    mergedDailyLogs[dateStr] = {
      ...cLog,
      tasks: mergedTasks,
      review: {
        learnedToday: cLog.review.learnedToday.trim() || lLog.review.learnedToday,
        biggestDifficulty:
          cLog.review.biggestDifficulty.trim() || lLog.review.biggestDifficulty,
        improveTomorrow: cLog.review.improveTomorrow.trim() || lLog.review.improveTomorrow,
        tomorrowPriorities:
          cLog.review.tomorrowPriorities.length > 0
            ? cLog.review.tomorrowPriorities
            : lLog.review.tomorrowPriorities,
        updatedAt: cLog.review.updatedAt || lLog.review.updatedAt,
      },
    };
  }

  // 4. Merge DSA problems
  const dsaMap = new Map<string, DsaProblem>();
  for (const p of local.dsaProblems) dsaMap.set(p.id, p);
  for (const p of cloud.dsaProblems) dsaMap.set(p.id, p);

  // 5. Merge Job Applications
  const jobMap = new Map<string, JobApplication>();
  for (const j of local.jobApplications) jobMap.set(j.id, j);
  for (const j of cloud.jobApplications) {
    const prev = jobMap.get(j.id);
    if (!prev || j.updatedAt >= prev.updatedAt) {
      jobMap.set(j.id, j);
    }
  }

  // 6. Merge English & Fitness logs
  const mergedEnglish: Record<string, EnglishDailyLog> = {
    ...local.englishLogs,
    ...cloud.englishLogs,
  };
  const mergedFitness: Record<string, FitnessDailyLog> = {
    ...local.fitnessLogs,
    ...cloud.fitnessLogs,
  };

  return {
    ...cloud,
    subjects: mergeSubjects(cloud.subjects, local.subjects),
    projects: mergeProjects(cloud.projects, local.projects),
    dayProgress: mergedDayProgress,
    habitLogs: mergedHabits,
    dailyLogs: mergedDailyLogs,
    dsaProblems: Array.from(dsaMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    jobApplications: Array.from(jobMap.values()).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    ),
    englishLogs: mergedEnglish,
    fitnessLogs: mergedFitness,
  };
}

export async function fetchUserCloudState(
  userId: string
): Promise<{ exists: boolean; state: AppState }> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const [
    profileRes,
    dayProgressRes,
    habitsRes,
    dailyLogsRes,
    dsaRes,
    englishRes,
    fitnessRes,
    jobsRes,
  ] = await Promise.all([
    supabase
      .from('user_tracker_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase.from('user_day_progress').select('*').eq('user_id', userId),
    supabase.from('user_daily_habits').select('*').eq('user_id', userId),
    supabase.from('user_daily_logs').select('*').eq('user_id', userId),
    supabase
      .from('user_dsa_problems')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase.from('user_english_logs').select('*').eq('user_id', userId),
    supabase.from('user_fitness_logs').select('*').eq('user_id', userId),
    supabase
      .from('user_job_applications')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false }),
  ]);

  const errors = [
    profileRes.error,
    dayProgressRes.error,
    habitsRes.error,
    dailyLogsRes.error,
    dsaRes.error,
    englishRes.error,
    fitnessRes.error,
    jobsRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    throw new Error(errors[0]!.message);
  }

  const hasCloudData =
    Boolean(profileRes.data) ||
    (dayProgressRes.data?.length ?? 0) > 0 ||
    (habitsRes.data?.length ?? 0) > 0 ||
    (dailyLogsRes.data?.length ?? 0) > 0 ||
    (dsaRes.data?.length ?? 0) > 0 ||
    (englishRes.data?.length ?? 0) > 0 ||
    (fitnessRes.data?.length ?? 0) > 0 ||
    (jobsRes.data?.length ?? 0) > 0;

  if (!hasCloudData) {
    return { exists: false, state: createInitialState() };
  }

  const base = createInitialState();
  const prof = profileRes.data;

  const dayProgress: Record<number, LearningDayProgress> = {};
  for (const row of dayProgressRes.data ?? []) {
    dayProgress[row.day_number] = {
      dayNumber: row.day_number,
      subtopicsCompleted: Array.isArray(row.subtopics_completed)
        ? row.subtopics_completed
        : [],
      practicalCompleted: Boolean(row.practical_completed),
      actualMinutes: row.actual_minutes ?? undefined,
      notes: row.notes ?? '',
      completed: Boolean(row.completed),
      completedOnDate: row.completed_on_date ?? undefined,
    };
  }

  const habitLogs: Record<string, DailyHabitLog> = {};
  for (const row of habitsRes.data ?? []) {
    habitLogs[row.date] = {
      date: row.date,
      habits: row.habits,
    };
  }

  const dailyLogs: Record<string, DailyLog> = {};
  for (const row of dailyLogsRes.data ?? []) {
    dailyLogs[row.date] = {
      date: row.date,
      tasks: Array.isArray(row.tasks) ? row.tasks : [],
      review: row.review ?? {
        learnedToday: '',
        biggestDifficulty: '',
        improveTomorrow: '',
        tomorrowPriorities: [],
      },
      createdAt: row.created_at ?? new Date().toISOString(),
      updatedAt: row.updated_at ?? new Date().toISOString(),
    };
  }

  const dsaProblems: DsaProblem[] = (dsaRes.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    topic: row.topic,
    difficulty: row.difficulty,
    link: row.link ?? '',
    solveMode: row.solve_mode,
    notes: row.notes ?? '',
    solvedDate: row.solved_date,
    createdAt: row.created_at ?? new Date().toISOString(),
  }));

  const englishLogs: Record<string, EnglishDailyLog> = {};
  for (const row of englishRes.data ?? []) {
    englishLogs[row.date] = {
      date: row.date,
      items: Array.isArray(row.items) ? row.items : [],
      notes: row.notes ?? '',
    };
  }

  const fitnessLogs: Record<string, FitnessDailyLog> = {};
  for (const row of fitnessRes.data ?? []) {
    fitnessLogs[row.date] = {
      date: row.date,
      status: row.status,
      workoutType: row.workout_type,
      durationMinutes: row.duration_minutes ?? 45,
      setsReps: row.sets_reps ?? '',
      bodyWeight: row.body_weight !== null ? Number(row.body_weight) : null,
      notes: row.notes ?? '',
    };
  }

  const jobApplications: JobApplication[] = (jobsRes.data ?? []).map((row) => ({
    id: row.id,
    company: row.company,
    role: row.role,
    jobLink: row.job_link ?? '',
    packageStipend: row.package_stipend ?? '',
    applicationDate: row.application_date,
    status: row.status,
    followUpDate: row.follow_up_date ?? '',
    notes: row.notes ?? '',
    updatedAt: row.updated_at ?? new Date().toISOString(),
  }));

  const assembled = sanitizeAndMigrateState({
    version: prof?.version ?? 3,
    settings: prof?.settings ?? base.settings,
    scheduleTemplates: prof?.schedule_templates ?? base.scheduleTemplates,
    englishTemplate: prof?.english_template ?? base.englishTemplate,
    phases: prof?.phases ?? base.phases,
    roadmapDays: prof?.roadmap_days ?? base.roadmapDays,
    subjects: prof?.subjects ?? base.subjects,
    projects: prof?.projects ?? base.projects,
    dayProgress,
    habitLogs,
    dailyLogs,
    dsaProblems,
    englishLogs,
    fitnessLogs,
    jobApplications,
  });

  return { exists: true, state: assembled };
}

export async function pushProfileToCloud(
  userId: string,
  state: AppState
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_tracker_profiles').upsert(
    {
      user_id: userId,
      version: state.version,
      settings: state.settings,
      schedule_templates: state.scheduleTemplates,
      english_template: state.englishTemplate,
      phases: state.phases,
      roadmap_days: state.roadmapDays,
      subjects: state.subjects,
      projects: state.projects,
    },
    { onConflict: 'user_id' }
  );
  if (error) throw new Error(error.message);
}

export async function pushDayProgressRow(
  userId: string,
  prog: LearningDayProgress
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_day_progress').upsert(
    {
      user_id: userId,
      day_number: prog.dayNumber,
      subtopics_completed: prog.subtopicsCompleted,
      practical_completed: prog.practicalCompleted,
      actual_minutes: prog.actualMinutes ?? null,
      notes: prog.notes,
      completed: prog.completed,
      completed_on_date: prog.completedOnDate ?? null,
    },
    { onConflict: 'user_id,day_number' }
  );
  if (error) throw new Error(error.message);
}

export async function pushHabitLogRow(
  userId: string,
  log: DailyHabitLog
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_daily_habits').upsert(
    {
      user_id: userId,
      date: log.date,
      habits: log.habits,
    },
    { onConflict: 'user_id,date' }
  );
  if (error) throw new Error(error.message);
}

export async function pushDailyLogRow(
  userId: string,
  log: DailyLog
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_daily_logs').upsert(
    {
      user_id: userId,
      date: log.date,
      tasks: log.tasks,
      review: log.review,
      created_at: log.createdAt,
      updated_at: log.updatedAt,
    },
    { onConflict: 'user_id,date' }
  );
  if (error) throw new Error(error.message);
}

export async function upsertDsaProblemRow(
  userId: string,
  p: DsaProblem
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_dsa_problems').upsert(
    {
      user_id: userId,
      id: p.id,
      name: p.name,
      topic: p.topic,
      difficulty: p.difficulty,
      link: p.link,
      solve_mode: p.solveMode,
      notes: p.notes,
      solved_date: p.solvedDate,
      created_at: p.createdAt,
    },
    { onConflict: 'user_id,id' }
  );
  if (error) throw new Error(error.message);
}

export async function deleteDsaProblemRow(
  userId: string,
  problemId: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('user_dsa_problems')
    .delete()
    .eq('user_id', userId)
    .eq('id', problemId);
  if (error) throw new Error(error.message);
}

export async function pushEnglishLogRow(
  userId: string,
  log: EnglishDailyLog
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_english_logs').upsert(
    {
      user_id: userId,
      date: log.date,
      items: log.items,
      notes: log.notes,
    },
    { onConflict: 'user_id,date' }
  );
  if (error) throw new Error(error.message);
}

export async function pushFitnessLogRow(
  userId: string,
  log: FitnessDailyLog
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_fitness_logs').upsert(
    {
      user_id: userId,
      date: log.date,
      status: log.status,
      workout_type: log.workoutType,
      duration_minutes: log.durationMinutes,
      sets_reps: log.setsReps,
      body_weight: log.bodyWeight,
      notes: log.notes,
    },
    { onConflict: 'user_id,date' }
  );
  if (error) throw new Error(error.message);
}

export async function upsertJobApplicationRow(
  userId: string,
  j: JobApplication
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_job_applications').upsert(
    {
      user_id: userId,
      id: j.id,
      company: j.company,
      role: j.role,
      job_link: j.jobLink,
      package_stipend: j.packageStipend,
      application_date: j.applicationDate,
      status: j.status,
      follow_up_date: j.followUpDate,
      notes: j.notes,
      updated_at: j.updatedAt,
    },
    { onConflict: 'user_id,id' }
  );
  if (error) throw new Error(error.message);
}

export async function deleteJobApplicationRow(
  userId: string,
  jobId: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('user_job_applications')
    .delete()
    .eq('user_id', userId)
    .eq('id', jobId);
  if (error) throw new Error(error.message);
}

export async function pushFullStateToCloud(
  userId: string,
  state: AppState
): Promise<void> {
  if (!supabase) return;

  await pushProfileToCloud(userId, state);

  const dayRows = Object.values(state.dayProgress).map((prog) => ({
    user_id: userId,
    day_number: prog.dayNumber,
    subtopics_completed: prog.subtopicsCompleted,
    practical_completed: prog.practicalCompleted,
    actual_minutes: prog.actualMinutes ?? null,
    notes: prog.notes,
    completed: prog.completed,
    completed_on_date: prog.completedOnDate ?? null,
  }));

  const habitRows = Object.values(state.habitLogs).map((log) => ({
    user_id: userId,
    date: log.date,
    habits: log.habits,
  }));

  const dailyLogRows = Object.values(state.dailyLogs).map((log) => ({
    user_id: userId,
    date: log.date,
    tasks: log.tasks,
    review: log.review,
    created_at: log.createdAt,
    updated_at: log.updatedAt,
  }));

  const dsaRows = state.dsaProblems.map((p) => ({
    user_id: userId,
    id: p.id,
    name: p.name,
    topic: p.topic,
    difficulty: p.difficulty,
    link: p.link,
    solve_mode: p.solveMode,
    notes: p.notes,
    solved_date: p.solvedDate,
    created_at: p.createdAt,
  }));

  const englishRows = Object.values(state.englishLogs).map((log) => ({
    user_id: userId,
    date: log.date,
    items: log.items,
    notes: log.notes,
  }));

  const fitnessRows = Object.values(state.fitnessLogs).map((log) => ({
    user_id: userId,
    date: log.date,
    status: log.status,
    workout_type: log.workoutType,
    duration_minutes: log.durationMinutes,
    sets_reps: log.setsReps,
    body_weight: log.bodyWeight,
    notes: log.notes,
  }));

  const jobRows = state.jobApplications.map((j) => ({
    user_id: userId,
    id: j.id,
    company: j.company,
    role: j.role,
    job_link: j.jobLink,
    package_stipend: j.packageStipend,
    application_date: j.applicationDate,
    status: j.status,
    follow_up_date: j.followUpDate,
    notes: j.notes,
    updated_at: j.updatedAt,
  }));

  const ops: Array<PromiseLike<{ error: { message: string } | null }>> = [];
  if (dayRows.length > 0) {
    ops.push(
      supabase
        .from('user_day_progress')
        .upsert(dayRows, { onConflict: 'user_id,day_number' })
    );
  }
  if (habitRows.length > 0) {
    ops.push(
      supabase
        .from('user_daily_habits')
        .upsert(habitRows, { onConflict: 'user_id,date' })
    );
  }
  if (dailyLogRows.length > 0) {
    ops.push(
      supabase
        .from('user_daily_logs')
        .upsert(dailyLogRows, { onConflict: 'user_id,date' })
    );
  }
  if (dsaRows.length > 0) {
    ops.push(
      supabase
        .from('user_dsa_problems')
        .upsert(dsaRows, { onConflict: 'user_id,id' })
    );
  }
  if (englishRows.length > 0) {
    ops.push(
      supabase
        .from('user_english_logs')
        .upsert(englishRows, { onConflict: 'user_id,date' })
    );
  }
  if (fitnessRows.length > 0) {
    ops.push(
      supabase
        .from('user_fitness_logs')
        .upsert(fitnessRows, { onConflict: 'user_id,date' })
    );
  }
  if (jobRows.length > 0) {
    ops.push(
      supabase
        .from('user_job_applications')
        .upsert(jobRows, { onConflict: 'user_id,id' })
    );
  }

  const results = await Promise.all(ops);
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    throw new Error(failed.error.message);
  }
}

export async function resetUserCloudData(
  userId: string,
  freshState: AppState
): Promise<void> {
  if (!supabase) return;
  const tables = [
    'user_day_progress',
    'user_daily_habits',
    'user_daily_logs',
    'user_dsa_problems',
    'user_english_logs',
    'user_fitness_logs',
    'user_job_applications',
  ];
  await Promise.all(
    tables.map((tbl) => supabase!.from(tbl).delete().eq('user_id', userId))
  );
  await pushProfileToCloud(userId, freshState);
}

export function subscribeToRealtimeSync(
  userId: string,
  onRemoteUpdate: () => void
): RealtimeChannel | null {
  if (!supabase) return null;

  const tables = [
    'user_tracker_profiles',
    'user_day_progress',
    'user_daily_habits',
    'user_daily_logs',
    'user_dsa_problems',
    'user_english_logs',
    'user_fitness_logs',
    'user_job_applications',
  ];

  let channel = supabase.channel(`tracker-sync-${userId}`);
  for (const table of tables) {
    channel = channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table,
        filter: `user_id=eq.${userId}`,
      },
      () => {
        onRemoteUpdate();
      }
    );
  }

  channel.subscribe();
  return channel;
}
