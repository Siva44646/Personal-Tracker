import type { User } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  deleteDsaProblemRow,
  deleteJobApplicationRow,
  fetchUserCloudState,
  hasMeaningfulProgress,
  mergeStatesPreservingProgress,
  pushDailyLogRow,
  pushDayProgressRow,
  pushEnglishLogRow,
  pushFitnessLogRow,
  pushFullStateToCloud,
  pushHabitLogRow,
  pushProfileToCloud,
  resetUserCloudData,
  subscribeToRealtimeSync,
  type SyncStatus,
  upsertDsaProblemRow,
  upsertJobApplicationRow,
} from '../services/cloudSync';
import { defaultStorageAdapter } from '../services/storage';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import type {
  AppState,
  DailyHabitEntry,
  DailyHabitKey,
  DailyReview,
  DailyTaskItem,
  DsaProblem,
  FitnessDailyLog,
  JobApplication,
  JourneyPhase,
  LearningTopic,
  NavTab,
  RoadmapDay,
  RoadmapProject,
  ScheduleTemplateItem,
  SubjectTrack,
  TaskCategory,
  TaskStatus,
  TopicStatus,
  TrackerSettings,
} from '../types/tracker';
import { getTodayDateStr } from '../utils/date';
import {
  canCompleteLearningDay,
  computeSequentialSchedule,
  createId,
  getOrCreateDailyLog,
  getOrCreateEnglishLog,
  getOrCreateFitnessLog,
  getOrCreateHabitLog,
  getOrCreateLearningDayProgress,
  sortTasksByTime,
  syncTemplateToDailyLog,
} from '../utils/trackerEngine';
import {
  type AppRouteState,
  buildRouteUrl,
  type ChecklistSection,
  createHistoryRouteState,
  isHistoryRouteState,
  parseRouteFromSearchAndState,
} from '../utils/navigation';

const MIGRATION_FLAG_PREFIX = 'ascend90_migrated_user_';

interface TrackerContextValue {
  state: AppState;
  todayStr: string;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  checklistSection: ChecklistSection;
  setChecklistSection: (section: ChecklistSection) => void;

  // Auth & Cloud Sync
  isCloudConfigured: boolean;
  user: User | null;
  authLoading: boolean;
  hydratingCloud: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncError: string | null;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signUpWithEmail: (
    email: string,
    password: string,
    username?: string
  ) => Promise<{ error: string | null; needsEmailVerification?: boolean }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  resendConfirmationEmail: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  displayUsername: string;
  updateUsername: (username: string) => void;

  // Settings
  updateSettings: (patch: Partial<TrackerSettings>) => void;

  // Sequential Learning Day Progression
  toggleSubtopic: (dayNumber: number, index: number) => void;
  togglePracticalTask: (dayNumber: number) => void;
  updateCurriculumNotes: (dayNumber: number, notes: string) => void;
  updateCurriculumActualMinutes: (
    dayNumber: number,
    minutes: number | undefined
  ) => void;
  setDayMarkedCompleted: (
    dayNumber: number,
    completed: boolean,
    completionDate: string
  ) => boolean;
  updateRoadmapDay: (dayNumber: number, patch: Partial<RoadmapDay>) => void;

  // 7 Daily Parallel Habits
  toggleHabit: (date: string, key: DailyHabitKey) => void;
  updateHabitEntry: (
    date: string,
    key: DailyHabitKey,
    patch: Partial<DailyHabitEntry>
  ) => void;

  // Projects Dashboard
  toggleProjectTask: (projectId: string, taskId: string) => void;
  addProjectTask: (projectId: string, title: string) => void;
  deleteProjectTask: (projectId: string, taskId: string) => void;
  updateProject: (projectId: string, patch: Partial<RoadmapProject>) => void;
  addProject: (project: Omit<RoadmapProject, 'id' | 'tasks'>) => void;

  // Daily Checklist & Review
  ensureLogForDate: (date: string) => void;
  setTaskStatus: (date: string, taskId: string, status: TaskStatus) => void;
  toggleTaskQuick: (date: string, taskId: string) => void;
  updateTaskDetails: (
    date: string,
    taskId: string,
    patch: Partial<
      Pick<
        DailyTaskItem,
        | 'title'
        | 'time'
        | 'durationMinutes'
        | 'category'
        | 'isStudyTask'
        | 'notes'
        | 'actualMinutes'
      >
    >
  ) => void;
  addTaskToDate: (
    date: string,
    task: {
      time: string;
      title: string;
      durationMinutes: number;
      category: TaskCategory;
      isStudyTask: boolean;
    },
    alsoSaveToTemplate?: boolean
  ) => void;
  deleteTaskFromDate: (date: string, taskId: string) => void;
  updateDailyReview: (date: string, patch: Partial<DailyReview>) => void;

  // Dynamic Schedule Templates & Phases
  addScheduleTemplate: (item: Omit<ScheduleTemplateItem, 'id'>) => void;
  updateScheduleTemplate: (id: string, patch: Partial<ScheduleTemplateItem>) => void;
  deleteScheduleTemplate: (id: string) => void;
  syncTemplatesToToday: () => void;

  addPhase: (phase: Omit<JourneyPhase, 'id'>) => void;
  updatePhase: (id: string, patch: Partial<JourneyPhase>) => void;
  deletePhase: (id: string) => void;

  // Learning Subjects & Topics
  setTopicStatus: (subjectId: string, topicId: string, status: TopicStatus) => void;
  updateTopic: (subjectId: string, topicId: string, patch: Partial<LearningTopic>) => void;
  addCustomTopic: (subjectId: string, title: string, phaseId?: string) => void;
  deleteTopic: (subjectId: string, topicId: string) => void;
  addSubject: (subject: Omit<SubjectTrack, 'id' | 'topics'>) => void;

  // DSA Problems
  addDsaProblem: (problem: Omit<DsaProblem, 'id' | 'createdAt'>) => void;
  updateDsaProblem: (id: string, patch: Partial<DsaProblem>) => void;
  deleteDsaProblem: (id: string) => void;

  // English Tracker
  toggleEnglishItem: (date: string, itemId: string) => void;
  updateEnglishNotes: (date: string, notes: string) => void;
  updateEnglishItemDuration: (
    date: string,
    itemId: string,
    durationMinutes: number
  ) => void;

  // Fitness Tracker
  updateFitnessLog: (date: string, patch: Partial<FitnessDailyLog>) => void;

  // Job Applications
  addJobApplication: (job: Omit<JobApplication, 'id' | 'updatedAt'>) => void;
  updateJobApplication: (id: string, patch: Partial<JobApplication>) => void;
  deleteJobApplication: (id: string) => void;

  // Backup / Reset
  exportBackup: () => string;
  importBackup: (json: string) => void;
  resetAllData: () => void;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

export const TrackerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<AppState>(() => defaultStorageAdapter.load());
  const stateRef = useRef<AppState>(state);

  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateStr());
  const [initialRoute] = useState<AppRouteState>(() => {
    const fallbackToday = getTodayDateStr();
    return typeof window !== 'undefined'
      ? parseRouteFromSearchAndState(
          window.location.search,
          window.history.state,
          fallbackToday
        )
      : { tab: 'dashboard', date: fallbackToday, section: 'learning' };
  });

  const [selectedDate, setSelectedDateState] = useState<string>(initialRoute.date);
  const [activeTab, setActiveTabState] = useState<NavTab>(initialRoute.tab);
  const [checklistSection, setChecklistSectionState] = useState<ChecklistSection>(
    initialRoute.section
  );
  const routeRef = useRef<AppRouteState>(initialRoute);

  const setSelectedDate = useCallback(
    (nextDate: string) => {
      const nextRoute: AppRouteState = {
        ...routeRef.current,
        date: nextDate,
      };
      routeRef.current = nextRoute;
      setSelectedDateState(nextDate);

      if (typeof window !== 'undefined' && nextRoute.tab === 'checklist') {
        window.history.replaceState(
          createHistoryRouteState(nextRoute),
          '',
          buildRouteUrl(nextRoute, window.location.href, todayStr)
        );
      }
    },
    [todayStr]
  );

  const setActiveTab = useCallback(
    (nextTab: NavTab) => {
      if (nextTab === routeRef.current.tab) return;
      const nextRoute: AppRouteState = {
        ...routeRef.current,
        tab: nextTab,
        section: nextTab === 'checklist' ? 'learning' : routeRef.current.section,
      };
      routeRef.current = nextRoute;
      setActiveTabState(nextRoute.tab);
      if (nextTab === 'checklist') {
        setChecklistSectionState('learning');
      }

      if (typeof window !== 'undefined') {
        window.history.pushState(
          createHistoryRouteState(nextRoute),
          '',
          buildRouteUrl(nextRoute, window.location.href, todayStr)
        );
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [todayStr]
  );

  const setChecklistSection = useCallback(
    (nextSection: ChecklistSection) => {
      if (
        routeRef.current.tab === 'checklist' &&
        routeRef.current.section === nextSection
      ) {
        return;
      }
      const nextRoute: AppRouteState = {
        ...routeRef.current,
        tab: 'checklist',
        section: nextSection,
      };
      routeRef.current = nextRoute;
      setActiveTabState('checklist');
      setChecklistSectionState(nextSection);

      if (typeof window !== 'undefined') {
        window.history.pushState(
          createHistoryRouteState(nextRoute),
          '',
          buildRouteUrl(nextRoute, window.location.href, todayStr)
        );
      }
    },
    [todayStr]
  );

  // Seed initial browser history entry and handle Android/browser back (popstate)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const current = routeRef.current;

    if (!isHistoryRouteState(window.history.state)) {
      if (current.tab !== 'dashboard') {
        const rootRoute: AppRouteState = {
          tab: 'dashboard',
          date: todayStr,
          section: 'learning',
        };
        window.history.replaceState(
          createHistoryRouteState(rootRoute),
          '',
          buildRouteUrl(rootRoute, window.location.href, todayStr)
        );
        window.history.pushState(
          createHistoryRouteState(current),
          '',
          buildRouteUrl(current, window.location.href, todayStr)
        );
      } else {
        window.history.replaceState(
          createHistoryRouteState(current),
          '',
          buildRouteUrl(current, window.location.href, todayStr)
        );
      }
    }
  }, [todayStr]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (event: PopStateEvent) => {
      const nextRoute = parseRouteFromSearchAndState(
        window.location.search,
        event.state,
        todayStr
      );
      routeRef.current = nextRoute;
      setSelectedDateState(nextRoute.date);
      setActiveTabState(nextRoute.tab);
      setChecklistSectionState(nextRoute.section);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [todayStr]);

  const [user, setUser] = useState<User | null>(null);
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [hydratingCloud, setHydratingCloud] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'synced'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const pendingTimersRef = useRef<Map<string, number>>(new Map());
  const hasPendingDirtyRef = useRef<boolean>(false);
  const lastLocalWriteAtRef = useRef<number>(0);
  const inflightSyncCountRef = useRef<number>(0);
  const hydrateInFlightRef = useRef<Promise<void> | null>(null);

  // Keep todayStr updated if midnight passes
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = getTodayDateStr();
      setTodayStr((prev) => (prev === current ? prev : current));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Lock obsidian dark theme permanently
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Keep localStorage mirrored as offline fallback / migration cache
  useEffect(() => {
    defaultStorageAdapter.save(state);
  }, [state]);

  const executeCloudOp = useCallback(async (op: () => Promise<void>) => {
    if (!supabase || !userRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      hasPendingDirtyRef.current = true;
      setSyncStatus('offline');
      return;
    }

    inflightSyncCountRef.current += 1;
    lastLocalWriteAtRef.current = Date.now();
    setSyncStatus('syncing');
    setSyncError(null);

    try {
      await op();
      lastLocalWriteAtRef.current = Date.now();
      setLastSyncedAt(new Date().toISOString());
      if (inflightSyncCountRef.current <= 1) {
        setSyncStatus(
          typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'synced'
        );
      }
    } catch (err) {
      hasPendingDirtyRef.current = true;
      setSyncStatus(
        typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error'
      );
      setSyncError(err instanceof Error ? err.message : 'Cloud sync failed');
    } finally {
      inflightSyncCountRef.current = Math.max(0, inflightSyncCountRef.current - 1);
    }
  }, []);

  const scheduleCloudSync = useCallback(
    (key: string, op: () => Promise<void>, delayMs = 0) => {
      if (!supabase || !userRef.current) return;

      const existing = pendingTimersRef.current.get(key);
      if (existing) {
        window.clearTimeout(existing);
      }

      if (delayMs <= 0) {
        pendingTimersRef.current.delete(key);
        void executeCloudOp(op);
        return;
      }

      const timer = window.setTimeout(() => {
        pendingTimersRef.current.delete(key);
        void executeCloudOp(op);
      }, delayMs);
      pendingTimersRef.current.set(key, timer);
    },
    [executeCloudOp]
  );

  const hydrateFromCloud = useCallback(
    async (authUser: User, isInitialLogin: boolean) => {
      if (!supabase) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      if (hydrateInFlightRef.current) {
        return hydrateInFlightRef.current;
      }

      const run = (async () => {
        if (isInitialLogin) {
          setHydratingCloud(true);
        }
        setSyncStatus('syncing');
        setSyncError(null);

        try {
          const cloud = await fetchUserCloudState(authUser.id);
          const migrationKey = `${MIGRATION_FLAG_PREFIX}${authUser.id}`;
          const alreadyMigrated = window.localStorage.getItem(migrationKey) === '1';
          const localSnapshot = defaultStorageAdapter.load();
          const metaUsername =
            typeof authUser.user_metadata?.username === 'string'
              ? authUser.user_metadata.username.trim()
              : '';

          if (!cloud.exists) {
            const initialLocal =
              metaUsername &&
              (!localSnapshot.settings.userName.trim() ||
                localSnapshot.settings.userName.trim() === 'Developer')
                ? {
                    ...localSnapshot,
                    settings: {
                      ...localSnapshot.settings,
                      userName: metaUsername,
                    },
                  }
                : localSnapshot;
            await pushFullStateToCloud(authUser.id, initialLocal);
            window.localStorage.setItem(migrationKey, '1');
            setState(initialLocal);
          } else if (
            isInitialLogin &&
            !alreadyMigrated &&
            hasMeaningfulProgress(localSnapshot)
          ) {
            const merged = mergeStatesPreservingProgress(cloud.state, localSnapshot);
            const finalMerged =
              metaUsername &&
              (!merged.settings.userName.trim() ||
                merged.settings.userName.trim() === 'Developer')
                ? {
                    ...merged,
                    settings: { ...merged.settings, userName: metaUsername },
                  }
                : merged;
            await pushFullStateToCloud(authUser.id, finalMerged);
            window.localStorage.setItem(migrationKey, '1');
            setState(finalMerged);
          } else {
            const finalCloud =
              metaUsername &&
              (!cloud.state.settings.userName.trim() ||
                cloud.state.settings.userName.trim() === 'Developer')
                ? {
                    ...cloud.state,
                    settings: { ...cloud.state.settings, userName: metaUsername },
                  }
                : cloud.state;
            window.localStorage.setItem(migrationKey, '1');
            setState(finalCloud);
          }

          hasPendingDirtyRef.current = false;
          setLastSyncedAt(new Date().toISOString());
          setSyncStatus('synced');
        } catch (err) {
          setSyncStatus(
            typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error'
          );
          setSyncError(err instanceof Error ? err.message : 'Failed to load cloud data');
        } finally {
          setHydratingCloud(false);
          hydrateInFlightRef.current = null;
        }
      })();

      hydrateInFlightRef.current = run;
      return run;
    },
    []
  );

  // Supabase Auth session listener
  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      userRef.current = sessionUser;
      setUser(sessionUser);
      setAuthLoading(false);
      if (sessionUser) {
        void hydrateFromCloud(sessionUser, true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      const prevUserId = userRef.current?.id;
      userRef.current = nextUser;
      setUser(nextUser);
      setAuthLoading(false);

      if (nextUser && (event === 'SIGNED_IN' || nextUser.id !== prevUserId)) {
        void hydrateFromCloud(nextUser, true);
      } else if (!nextUser && event === 'SIGNED_OUT') {
        setSyncStatus('synced');
        setSyncError(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateFromCloud]);

  // Realtime cross-device updates + focus/online refresh
  useEffect(() => {
    if (!supabase || !user) return;

    let refreshTimer: number | null = null;
    const channel = subscribeToRealtimeSync(user.id, () => {
      // Ignore immediate echo from our own local write within 1.2s
      if (Date.now() - lastLocalWriteAtRef.current < 1200) return;
      if (hasPendingDirtyRef.current) return;

      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        void hydrateFromCloud(user, false);
      }, 350);
    });

    const handleOnline = () => {
      if (hasPendingDirtyRef.current) {
        void executeCloudOp(() => pushFullStateToCloud(user.id, stateRef.current)).then(
          () => {
            hasPendingDirtyRef.current = false;
            return hydrateFromCloud(user, false);
          }
        );
      } else {
        void hydrateFromCloud(user, false);
      }
    };

    const handleOffline = () => {
      setSyncStatus('offline');
    };

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'hidden') return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      if (hasPendingDirtyRef.current) {
        void executeCloudOp(() => pushFullStateToCloud(user.id, stateRef.current)).then(
          () => {
            hasPendingDirtyRef.current = false;
            return hydrateFromCloud(user, false);
          }
        );
      } else if (Date.now() - lastLocalWriteAtRef.current > 2000) {
        void hydrateFromCloud(user, false);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    return () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      if (channel) void supabase?.removeChannel(channel);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, [user, hydrateFromCloud, executeCloudOp]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    return { error: error ? error.message : null };
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, username?: string) => {
      if (!supabase) return { error: 'Supabase is not configured.' };
      const cleanName = username?.trim() ?? '';
      if (cleanName) {
        setState((prev) => ({
          ...prev,
          settings: { ...prev.settings, userName: cleanName },
        }));
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: cleanName ? { username: cleanName } : undefined,
        },
      });
      if (error) return { error: error.message };
      const needsEmailVerification = !data.session;
      return { error: null, needsEmailVerification };
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: window.location.origin,
      }
    );
    return { error: error ? error.message : null };
  }, []);

  const resendConfirmationEmail = useCallback(async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    return { error: error ? error.message : null };
  }, []);

  const signOut = useCallback(async () => {
    for (const timer of pendingTimersRef.current.values()) {
      window.clearTimeout(timer);
    }
    pendingTimersRef.current.clear();
    hasPendingDirtyRef.current = false;
    userRef.current = null;
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        await supabase.auth.signOut({ scope: 'local' });
      }
    }
    setUser(null);
    setSyncError(null);
    setSyncStatus('synced');
    const resetRoute: AppRouteState = {
      tab: 'dashboard',
      date: todayStr,
      section: 'learning',
    };
    routeRef.current = resetRoute;
    setSelectedDateState(resetRoute.date);
    setActiveTabState(resetRoute.tab);
    setChecklistSectionState(resetRoute.section);
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        createHistoryRouteState(resetRoute),
        '',
        buildRouteUrl(resetRoute, window.location.href, todayStr)
      );
    }
  }, [todayStr]);

  const syncNow = useCallback(async () => {
    const authUser = userRef.current;
    if (!supabase || !authUser) return;
    if (hasPendingDirtyRef.current) {
      await executeCloudOp(() => pushFullStateToCloud(authUser.id, stateRef.current));
      hasPendingDirtyRef.current = false;
    }
    await hydrateFromCloud(authUser, false);
  }, [executeCloudOp, hydrateFromCloud]);

  // ===========================================================================
  // Domain Actions (instant local update + surgical cloud sync)
  // ===========================================================================

  const syncProfile = useCallback(
    (delayMs = 350) => {
      scheduleCloudSync(
        'profile',
        async () => {
          if (userRef.current) {
            await pushProfileToCloud(userRef.current.id, stateRef.current);
          }
        },
        delayMs
      );
    },
    [scheduleCloudSync]
  );

  const updateSettings = useCallback(
    (patch: Partial<TrackerSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
          theme: 'dark',
        },
      }));
      syncProfile(450);
    },
    [syncProfile]
  );

  const updateUsername = useCallback(
    (username: string) => {
      updateSettings({ userName: username });
      const clean = username.trim();
      if (supabase && userRef.current && clean) {
        const existing = pendingTimersRef.current.get('auth-username');
        if (existing) window.clearTimeout(existing);
        const timer = window.setTimeout(() => {
          pendingTimersRef.current.delete('auth-username');
          void supabase?.auth.updateUser({ data: { username: clean } });
        }, 650);
        pendingTimersRef.current.set('auth-username', timer);
      }
    },
    [updateSettings]
  );

  const displayUsername = useMemo(() => {
    const settingName = state.settings.userName?.trim();
    if (settingName && settingName !== 'Developer') return settingName;
    const metaName =
      typeof user?.user_metadata?.username === 'string'
        ? user.user_metadata.username.trim()
        : '';
    if (metaName) return metaName;
    if (settingName) return settingName;
    return user?.email?.split('@')[0] || 'Developer';
  }, [state.settings.userName, user]);

  const toggleSubtopic = useCallback(
    (dayNumber: number, index: number) => {
      setState((prev) => {
        const schedule = computeSequentialSchedule(prev, todayStr);
        if (dayNumber > schedule.currentLearningDay) {
          return prev;
        }
        const current = getOrCreateLearningDayProgress(prev, dayNumber);
        const nextSubs = current.subtopicsCompleted.map((v, i) =>
          i === index ? !v : v
        );
        const allSubsDone = nextSubs.every(Boolean);
        const updatedProg = {
          ...current,
          subtopicsCompleted: nextSubs,
          completed: allSubsDone ? current.completed : false,
          completedOnDate: allSubsDone ? current.completedOnDate : undefined,
        };
        scheduleCloudSync(`day-${dayNumber}`, async () => {
          if (userRef.current) {
            await pushDayProgressRow(userRef.current.id, updatedProg);
          }
        });
        return {
          ...prev,
          dayProgress: {
            ...prev.dayProgress,
            [dayNumber]: updatedProg,
          },
        };
      });
    },
    [todayStr, scheduleCloudSync]
  );

  const togglePracticalTask = useCallback(
    (dayNumber: number) => {
      setState((prev) => {
        const schedule = computeSequentialSchedule(prev, todayStr);
        if (dayNumber > schedule.currentLearningDay) {
          return prev;
        }
        const current = getOrCreateLearningDayProgress(prev, dayNumber);
        const nextPractical = !current.practicalCompleted;
        const updatedProg = {
          ...current,
          practicalCompleted: nextPractical,
          completed: nextPractical ? current.completed : false,
          completedOnDate: nextPractical ? current.completedOnDate : undefined,
        };
        scheduleCloudSync(`day-${dayNumber}`, async () => {
          if (userRef.current) {
            await pushDayProgressRow(userRef.current.id, updatedProg);
          }
        });
        return {
          ...prev,
          dayProgress: {
            ...prev.dayProgress,
            [dayNumber]: updatedProg,
          },
        };
      });
    },
    [todayStr, scheduleCloudSync]
  );

  const updateCurriculumNotes = useCallback(
    (dayNumber: number, notes: string) => {
      setState((prev) => {
        const current = getOrCreateLearningDayProgress(prev, dayNumber);
        const updatedProg = { ...current, notes };
        scheduleCloudSync(
          `day-${dayNumber}`,
          async () => {
            if (userRef.current) {
              await pushDayProgressRow(userRef.current.id, updatedProg);
            }
          },
          450
        );
        return {
          ...prev,
          dayProgress: {
            ...prev.dayProgress,
            [dayNumber]: updatedProg,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateCurriculumActualMinutes = useCallback(
    (dayNumber: number, minutes: number | undefined) => {
      setState((prev) => {
        const current = getOrCreateLearningDayProgress(prev, dayNumber);
        const updatedProg = { ...current, actualMinutes: minutes };
        scheduleCloudSync(
          `day-${dayNumber}`,
          async () => {
            if (userRef.current) {
              await pushDayProgressRow(userRef.current.id, updatedProg);
            }
          },
          400
        );
        return {
          ...prev,
          dayProgress: {
            ...prev.dayProgress,
            [dayNumber]: updatedProg,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const setDayMarkedCompleted = useCallback(
    (dayNumber: number, completed: boolean, completionDate: string): boolean => {
      if (completed) {
        const schedule = computeSequentialSchedule(stateRef.current, todayStr);
        if (dayNumber > schedule.currentLearningDay) {
          return false;
        }
        const check = canCompleteLearningDay(
          stateRef.current,
          dayNumber,
          completionDate
        );
        if (!check.canComplete) {
          return false;
        }
      }
      setState((prev) => {
        const schedule = computeSequentialSchedule(prev, todayStr);
        if (completed) {
          if (dayNumber > schedule.currentLearningDay) return prev;
          if (!canCompleteLearningDay(prev, dayNumber, completionDate).canComplete) {
            return prev;
          }
        }
        const current = getOrCreateLearningDayProgress(prev, dayNumber);
        const updatedProg = {
          ...current,
          completed,
          completedOnDate: completed ? completionDate : undefined,
        };
        scheduleCloudSync(`day-${dayNumber}`, async () => {
          if (userRef.current) {
            await pushDayProgressRow(userRef.current.id, updatedProg);
          }
        });
        return {
          ...prev,
          dayProgress: {
            ...prev.dayProgress,
            [dayNumber]: updatedProg,
          },
        };
      });
      return true;
    },
    [todayStr, scheduleCloudSync]
  );

  const updateRoadmapDay = useCallback(
    (dayNumber: number, patch: Partial<RoadmapDay>) => {
      setState((prev) => ({
        ...prev,
        roadmapDays: prev.roadmapDays.map((d) =>
          d.dayNumber === dayNumber ? { ...d, ...patch } : d
        ),
      }));
      syncProfile(350);
    },
    [syncProfile]
  );

  const toggleHabit = useCallback(
    (date: string, key: DailyHabitKey) => {
      setState((prev) => {
        const log = getOrCreateHabitLog(prev, date);
        const currentEntry = log.habits[key];
        const updatedLog = {
          ...log,
          habits: {
            ...log.habits,
            [key]: {
              ...currentEntry,
              completed: !currentEntry.completed,
            },
          },
        };
        scheduleCloudSync(`habit-${date}`, async () => {
          if (userRef.current) {
            await pushHabitLogRow(userRef.current.id, updatedLog);
          }
        });
        return {
          ...prev,
          habitLogs: {
            ...prev.habitLogs,
            [date]: updatedLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateHabitEntry = useCallback(
    (date: string, key: DailyHabitKey, patch: Partial<DailyHabitEntry>) => {
      setState((prev) => {
        const log = getOrCreateHabitLog(prev, date);
        const updatedLog = {
          ...log,
          habits: {
            ...log.habits,
            [key]: {
              ...log.habits[key],
              ...patch,
            },
          },
        };
        scheduleCloudSync(
          `habit-${date}`,
          async () => {
            if (userRef.current) {
              await pushHabitLogRow(userRef.current.id, updatedLog);
            }
          },
          450
        );
        return {
          ...prev,
          habitLogs: {
            ...prev.habitLogs,
            [date]: updatedLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const toggleProjectTask = useCallback(
    (projectId: string, taskId: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id !== projectId
            ? p
            : {
                ...p,
                tasks: p.tasks.map((t) =>
                  t.id === taskId ? { ...t, completed: !t.completed } : t
                ),
              }
        ),
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const addProjectTask = useCallback(
    (projectId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id !== projectId
            ? p
            : {
                ...p,
                tasks: [
                  ...p.tasks,
                  { id: createId('ptask'), title: trimmed, completed: false },
                ],
              }
        ),
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const deleteProjectTask = useCallback(
    (projectId: string, taskId: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id !== projectId
            ? p
            : {
                ...p,
                tasks: p.tasks.filter((t) => t.id !== taskId),
              }
        ),
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const updateProject = useCallback(
    (projectId: string, patch: Partial<RoadmapProject>) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, ...patch } : p
        ),
      }));
      syncProfile(450);
    },
    [syncProfile]
  );

  const addProject = useCallback(
    (project: Omit<RoadmapProject, 'id' | 'tasks'>) => {
      setState((prev) => ({
        ...prev,
        projects: [
          ...prev.projects,
          {
            ...project,
            id: createId('proj'),
            tasks: [],
          },
        ],
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const ensureLogForDate = useCallback((date: string) => {
    setState((prev) => {
      if (prev.dailyLogs[date]) return prev;
      const log = getOrCreateDailyLog(prev, date);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: log,
        },
      };
    });
  }, []);

  const setTaskStatus = useCallback(
    (date: string, taskId: string, status: TaskStatus) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const updatedTasks = log.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status,
                completedAt:
                  status === 'completed' || status === 'partial' ? now : undefined,
              }
            : t
        );
        const nextLog = { ...log, tasks: updatedTasks, updatedAt: now };
        scheduleCloudSync(`daily-${date}`, async () => {
          if (userRef.current) {
            await pushDailyLogRow(userRef.current.id, nextLog);
          }
        });
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const toggleTaskQuick = useCallback(
    (date: string, taskId: string) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const updatedTasks = log.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextStatus: TaskStatus = t.status === 'completed' ? 'pending' : 'completed';
          return {
            ...t,
            status: nextStatus,
            completedAt: nextStatus === 'completed' ? now : undefined,
          };
        });
        const nextLog = { ...log, tasks: updatedTasks, updatedAt: now };
        scheduleCloudSync(`daily-${date}`, async () => {
          if (userRef.current) {
            await pushDailyLogRow(userRef.current.id, nextLog);
          }
        });
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateTaskDetails = useCallback(
    (
      date: string,
      taskId: string,
      patch: Partial<
        Pick<
          DailyTaskItem,
          | 'title'
          | 'time'
          | 'durationMinutes'
          | 'category'
          | 'isStudyTask'
          | 'notes'
          | 'actualMinutes'
        >
      >
    ) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const updatedTasks = sortTasksByTime(
          log.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t))
        );
        const nextLog = { ...log, tasks: updatedTasks, updatedAt: now };
        scheduleCloudSync(
          `daily-${date}`,
          async () => {
            if (userRef.current) {
              await pushDailyLogRow(userRef.current.id, nextLog);
            }
          },
          450
        );
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const addTaskToDate = useCallback(
    (
      date: string,
      task: {
        time: string;
        title: string;
        durationMinutes: number;
        category: TaskCategory;
        isStudyTask: boolean;
      },
      alsoSaveToTemplate = false
    ) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const templateId = alsoSaveToTemplate ? createId('tpl') : undefined;
        const newTask: DailyTaskItem = {
          id: createId(`task-${date}`),
          templateId,
          time: task.time,
          title: task.title.trim(),
          durationMinutes: Math.max(0, task.durationMinutes),
          category: task.category,
          isStudyTask: task.isStudyTask,
          status: 'pending',
          notes: '',
        };

        const nextTemplates = alsoSaveToTemplate
          ? sortTasksByTime([
              ...prev.scheduleTemplates,
              {
                id: templateId!,
                time: task.time,
                title: task.title.trim(),
                durationMinutes: Math.max(0, task.durationMinutes),
                category: task.category,
                isStudyTask: task.isStudyTask,
                active: true,
              },
            ])
          : prev.scheduleTemplates;

        const nextLog = {
          ...log,
          tasks: sortTasksByTime([...log.tasks, newTask]),
          updatedAt: now,
        };
        scheduleCloudSync(`daily-${date}`, async () => {
          if (userRef.current) {
            await pushDailyLogRow(userRef.current.id, nextLog);
            if (alsoSaveToTemplate) {
              await pushProfileToCloud(userRef.current.id, stateRef.current);
            }
          }
        });

        return {
          ...prev,
          scheduleTemplates: nextTemplates,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const deleteTaskFromDate = useCallback(
    (date: string, taskId: string) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const nextLog = {
          ...log,
          tasks: log.tasks.filter((t) => t.id !== taskId),
          updatedAt: now,
        };
        scheduleCloudSync(`daily-${date}`, async () => {
          if (userRef.current) {
            await pushDailyLogRow(userRef.current.id, nextLog);
          }
        });
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateDailyReview = useCallback(
    (date: string, patch: Partial<DailyReview>) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const nextLog = {
          ...log,
          review: {
            ...log.review,
            ...patch,
            updatedAt: now,
          },
          updatedAt: now,
        };
        scheduleCloudSync(
          `daily-${date}`,
          async () => {
            if (userRef.current) {
              await pushDailyLogRow(userRef.current.id, nextLog);
            }
          },
          450
        );
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const addScheduleTemplate = useCallback(
    (item: Omit<ScheduleTemplateItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        scheduleTemplates: sortTasksByTime([
          ...prev.scheduleTemplates,
          { ...item, id: createId('tpl') },
        ]),
      }));
      syncProfile(200);
    },
    [syncProfile]
  );

  const updateScheduleTemplate = useCallback(
    (id: string, patch: Partial<ScheduleTemplateItem>) => {
      setState((prev) => ({
        ...prev,
        scheduleTemplates: sortTasksByTime(
          prev.scheduleTemplates.map((t) => (t.id === id ? { ...t, ...patch } : t))
        ),
      }));
      syncProfile(450);
    },
    [syncProfile]
  );

  const deleteScheduleTemplate = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        scheduleTemplates: prev.scheduleTemplates.filter((t) => t.id !== id),
      }));
      syncProfile(200);
    },
    [syncProfile]
  );

  const syncTemplatesToToday = useCallback(() => {
    const today = getTodayDateStr();
    setState((prev) => {
      const currentLog = getOrCreateDailyLog(prev, today);
      const synced = syncTemplateToDailyLog(currentLog, prev.scheduleTemplates);
      scheduleCloudSync(`daily-${today}`, async () => {
        if (userRef.current) {
          await pushDailyLogRow(userRef.current.id, synced);
        }
      });
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [today]: synced,
        },
      };
    });
  }, [scheduleCloudSync]);

  const addPhase = useCallback(
    (phase: Omit<JourneyPhase, 'id'>) => {
      setState((prev) => ({
        ...prev,
        phases: [...prev.phases, { ...phase, id: createId('phase') }].sort(
          (a, b) => a.startDay - b.startDay
        ),
      }));
      syncProfile(200);
    },
    [syncProfile]
  );

  const updatePhase = useCallback(
    (id: string, patch: Partial<JourneyPhase>) => {
      setState((prev) => ({
        ...prev,
        phases: prev.phases
          .map((p) => (p.id === id ? { ...p, ...patch } : p))
          .sort((a, b) => a.startDay - b.startDay),
      }));
      syncProfile(450);
    },
    [syncProfile]
  );

  const deletePhase = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        phases: prev.phases.filter((p) => p.id !== id),
      }));
      syncProfile(200);
    },
    [syncProfile]
  );

  const setTopicStatus = useCallback(
    (subjectId: string, topicId: string, status: TopicStatus) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: sub.topics.map((top) =>
                  top.id === topicId ? { ...top, status } : top
                ),
              }
        ),
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const updateTopic = useCallback(
    (subjectId: string, topicId: string, patch: Partial<LearningTopic>) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: sub.topics.map((top) =>
                  top.id === topicId ? { ...top, ...patch } : top
                ),
              }
        ),
      }));
      syncProfile(450);
    },
    [syncProfile]
  );

  const addCustomTopic = useCallback(
    (subjectId: string, title: string, phaseId?: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: [
                  ...sub.topics,
                  {
                    id: createId(subjectId),
                    title: trimmed,
                    status: 'Not Started',
                    notes: '',
                    phaseId,
                    isCustom: true,
                  },
                ],
              }
        ),
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const deleteTopic = useCallback(
    (subjectId: string, topicId: string) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: sub.topics.filter((t) => t.id !== topicId),
              }
        ),
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const addSubject = useCallback(
    (subject: Omit<SubjectTrack, 'id' | 'topics'>) => {
      setState((prev) => ({
        ...prev,
        subjects: [
          ...prev.subjects,
          {
            ...subject,
            id: createId('subj'),
            topics: [],
          },
        ],
      }));
      syncProfile(150);
    },
    [syncProfile]
  );

  const addDsaProblem = useCallback(
    (problem: Omit<DsaProblem, 'id' | 'createdAt'>) => {
      const newProblem: DsaProblem = {
        ...problem,
        id: createId('dsa'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        dsaProblems: [newProblem, ...prev.dsaProblems],
      }));
      scheduleCloudSync(`dsa-${newProblem.id}`, async () => {
        if (userRef.current) {
          await upsertDsaProblemRow(userRef.current.id, newProblem);
        }
      });
    },
    [scheduleCloudSync]
  );

  const updateDsaProblem = useCallback(
    (id: string, patch: Partial<DsaProblem>) => {
      setState((prev) => {
        const nextList = prev.dsaProblems.map((p) =>
          p.id === id ? { ...p, ...patch } : p
        );
        const updated = nextList.find((p) => p.id === id);
        if (updated) {
          scheduleCloudSync(`dsa-${id}`, async () => {
            if (userRef.current) {
              await upsertDsaProblemRow(userRef.current.id, updated);
            }
          });
        }
        return { ...prev, dsaProblems: nextList };
      });
    },
    [scheduleCloudSync]
  );

  const deleteDsaProblem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
      }));
      scheduleCloudSync(`dsa-del-${id}`, async () => {
        if (userRef.current) {
          await deleteDsaProblemRow(userRef.current.id, id);
        }
      });
    },
    [scheduleCloudSync]
  );

  const toggleEnglishItem = useCallback(
    (date: string, itemId: string) => {
      setState((prev) => {
        const log = getOrCreateEnglishLog(prev, date);
        const nextLog = {
          ...log,
          items: log.items.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        };
        scheduleCloudSync(`eng-${date}`, async () => {
          if (userRef.current) {
            await pushEnglishLogRow(userRef.current.id, nextLog);
          }
        });
        return {
          ...prev,
          englishLogs: {
            ...prev.englishLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateEnglishNotes = useCallback(
    (date: string, notes: string) => {
      setState((prev) => {
        const log = getOrCreateEnglishLog(prev, date);
        const nextLog = { ...log, notes };
        scheduleCloudSync(
          `eng-${date}`,
          async () => {
            if (userRef.current) {
              await pushEnglishLogRow(userRef.current.id, nextLog);
            }
          },
          450
        );
        return {
          ...prev,
          englishLogs: {
            ...prev.englishLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateEnglishItemDuration = useCallback(
    (date: string, itemId: string, durationMinutes: number) => {
      setState((prev) => {
        const log = getOrCreateEnglishLog(prev, date);
        const nextLog = {
          ...log,
          items: log.items.map((item) =>
            item.id === itemId
              ? { ...item, durationMinutes: Math.max(1, durationMinutes) }
              : item
          ),
        };
        scheduleCloudSync(
          `eng-${date}`,
          async () => {
            if (userRef.current) {
              await pushEnglishLogRow(userRef.current.id, nextLog);
            }
          },
          400
        );
        return {
          ...prev,
          englishLogs: {
            ...prev.englishLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const updateFitnessLog = useCallback(
    (date: string, patch: Partial<FitnessDailyLog>) => {
      setState((prev) => {
        const existing = getOrCreateFitnessLog(prev, date);
        const nextLog = { ...existing, ...patch };
        scheduleCloudSync(
          `fit-${date}`,
          async () => {
            if (userRef.current) {
              await pushFitnessLogRow(userRef.current.id, nextLog);
            }
          },
          300
        );
        return {
          ...prev,
          fitnessLogs: {
            ...prev.fitnessLogs,
            [date]: nextLog,
          },
        };
      });
    },
    [scheduleCloudSync]
  );

  const addJobApplication = useCallback(
    (job: Omit<JobApplication, 'id' | 'updatedAt'>) => {
      const newJob: JobApplication = {
        ...job,
        id: createId('job'),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        jobApplications: [newJob, ...prev.jobApplications],
      }));
      scheduleCloudSync(`job-${newJob.id}`, async () => {
        if (userRef.current) {
          await upsertJobApplicationRow(userRef.current.id, newJob);
        }
      });
    },
    [scheduleCloudSync]
  );

  const updateJobApplication = useCallback(
    (id: string, patch: Partial<JobApplication>) => {
      setState((prev) => {
        const nextList = prev.jobApplications.map((j) =>
          j.id === id ? { ...j, ...patch, updatedAt: new Date().toISOString() } : j
        );
        const updated = nextList.find((j) => j.id === id);
        if (updated) {
          scheduleCloudSync(`job-${id}`, async () => {
            if (userRef.current) {
              await upsertJobApplicationRow(userRef.current.id, updated);
            }
          });
        }
        return { ...prev, jobApplications: nextList };
      });
    },
    [scheduleCloudSync]
  );

  const deleteJobApplication = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        jobApplications: prev.jobApplications.filter((j) => j.id !== id),
      }));
      scheduleCloudSync(`job-del-${id}`, async () => {
        if (userRef.current) {
          await deleteJobApplicationRow(userRef.current.id, id);
        }
      });
    },
    [scheduleCloudSync]
  );

  const exportBackup = useCallback(() => {
    return defaultStorageAdapter.exportJson(state);
  }, [state]);

  const importBackup = useCallback(
    (json: string) => {
      const imported = defaultStorageAdapter.importJson(json);
      setState(imported);
      if (userRef.current) {
        void executeCloudOp(() => pushFullStateToCloud(userRef.current!.id, imported));
      }
    },
    [executeCloudOp]
  );

  const resetAllData = useCallback(() => {
    const fresh = defaultStorageAdapter.reset();
    setState(fresh);
    if (userRef.current) {
      void executeCloudOp(() => resetUserCloudData(userRef.current!.id, fresh));
    }
  }, [executeCloudOp]);

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      todayStr,
      selectedDate,
      setSelectedDate,
      activeTab,
      setActiveTab,
      checklistSection,
      setChecklistSection,
      isCloudConfigured: isSupabaseConfigured,
      user,
      authLoading,
      hydratingCloud,
      syncStatus,
      lastSyncedAt,
      syncError,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      resendConfirmationEmail,
      signOut,
      syncNow,
      displayUsername,
      updateUsername,
      updateSettings,
      toggleSubtopic,
      togglePracticalTask,
      updateCurriculumNotes,
      updateCurriculumActualMinutes,
      setDayMarkedCompleted,
      updateRoadmapDay,
      toggleHabit,
      updateHabitEntry,
      toggleProjectTask,
      addProjectTask,
      deleteProjectTask,
      updateProject,
      addProject,
      ensureLogForDate,
      setTaskStatus,
      toggleTaskQuick,
      updateTaskDetails,
      addTaskToDate,
      deleteTaskFromDate,
      updateDailyReview,
      addScheduleTemplate,
      updateScheduleTemplate,
      deleteScheduleTemplate,
      syncTemplatesToToday,
      addPhase,
      updatePhase,
      deletePhase,
      setTopicStatus,
      updateTopic,
      addCustomTopic,
      deleteTopic,
      addSubject,
      addDsaProblem,
      updateDsaProblem,
      deleteDsaProblem,
      toggleEnglishItem,
      updateEnglishNotes,
      updateEnglishItemDuration,
      updateFitnessLog,
      addJobApplication,
      updateJobApplication,
      deleteJobApplication,
      exportBackup,
      importBackup,
      resetAllData,
    }),
    [
      state,
      todayStr,
      selectedDate,
      setSelectedDate,
      activeTab,
      setActiveTab,
      checklistSection,
      setChecklistSection,
      user,
      authLoading,
      hydratingCloud,
      syncStatus,
      lastSyncedAt,
      syncError,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      resendConfirmationEmail,
      signOut,
      syncNow,
      displayUsername,
      updateUsername,
      updateSettings,
      toggleSubtopic,
      togglePracticalTask,
      updateCurriculumNotes,
      updateCurriculumActualMinutes,
      setDayMarkedCompleted,
      updateRoadmapDay,
      toggleHabit,
      updateHabitEntry,
      toggleProjectTask,
      addProjectTask,
      deleteProjectTask,
      updateProject,
      addProject,
      ensureLogForDate,
      setTaskStatus,
      toggleTaskQuick,
      updateTaskDetails,
      addTaskToDate,
      deleteTaskFromDate,
      updateDailyReview,
      addScheduleTemplate,
      updateScheduleTemplate,
      deleteScheduleTemplate,
      syncTemplatesToToday,
      addPhase,
      updatePhase,
      deletePhase,
      setTopicStatus,
      updateTopic,
      addCustomTopic,
      deleteTopic,
      addSubject,
      addDsaProblem,
      updateDsaProblem,
      deleteDsaProblem,
      toggleEnglishItem,
      updateEnglishNotes,
      updateEnglishItemDuration,
      updateFitnessLog,
      addJobApplication,
      updateJobApplication,
      deleteJobApplication,
      exportBackup,
      importBackup,
      resetAllData,
    ]
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
};

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) {
    throw new Error('useTracker must be used within TrackerProvider');
  }
  return ctx;
}
