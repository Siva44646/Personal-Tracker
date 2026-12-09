import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { defaultStorageAdapter } from '../services/storage';
import type {
  AppState,
  DailyReview,
  DailyTaskItem,
  DsaProblem,
  FitnessDailyLog,
  JobApplication,
  JourneyPhase,
  LearningTopic,
  NavTab,
  ScheduleTemplateItem,
  SubjectTrack,
  TaskCategory,
  TaskStatus,
  TopicStatus,
  TrackerSettings,
} from '../types/tracker';
import { getTodayDateStr } from '../utils/date';
import {
  createId,
  getOrCreateDailyLog,
  getOrCreateEnglishLog,
  getOrCreateFitnessLog,
  sortTasksByTime,
  syncTemplateToDailyLog,
} from '../utils/trackerEngine';

interface TrackerContextValue {
  state: AppState;
  todayStr: string;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  // Settings & theme
  updateSettings: (patch: Partial<TrackerSettings>) => void;
  toggleTheme: () => void;

  // Daily Checklist & Review
  ensureLogForDate: (date: string) => void;
  setTaskStatus: (date: string, taskId: string, status: TaskStatus) => void;
  toggleTaskQuick: (date: string, taskId: string) => void;
  updateTaskDetails: (
    date: string,
    taskId: string,
    patch: Partial<Pick<DailyTaskItem, 'title' | 'time' | 'durationMinutes' | 'category' | 'isStudyTask' | 'notes' | 'actualMinutes'>>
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
  updateEnglishItemDuration: (date: string, itemId: string, durationMinutes: number) => void;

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

export const TrackerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => defaultStorageAdapter.load());
  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateStr());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayDateStr());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Keep todayStr updated if midnight passes while app is open
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = getTodayDateStr();
      setTodayStr((prev) => (prev === current ? prev : current));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Persist to localStorage on every state update
  useEffect(() => {
    defaultStorageAdapter.save(state);
  }, [state]);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const updateSettings = useCallback((patch: Partial<TrackerSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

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

  const setTaskStatus = useCallback((date: string, taskId: string, status: TaskStatus) => {
    setState((prev) => {
      const log = getOrCreateDailyLog(prev, date);
      const now = new Date().toISOString();
      const updatedTasks = log.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              completedAt: status === 'completed' || status === 'partial' ? now : undefined,
            }
          : t
      );
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: {
            ...log,
            tasks: updatedTasks,
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const toggleTaskQuick = useCallback((date: string, taskId: string) => {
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
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: {
            ...log,
            tasks: updatedTasks,
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const updateTaskDetails = useCallback(
    (
      date: string,
      taskId: string,
      patch: Partial<
        Pick<
          DailyTaskItem,
          'title' | 'time' | 'durationMinutes' | 'category' | 'isStudyTask' | 'notes' | 'actualMinutes'
        >
      >
    ) => {
      setState((prev) => {
        const log = getOrCreateDailyLog(prev, date);
        const now = new Date().toISOString();
        const updatedTasks = sortTasksByTime(
          log.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t))
        );
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: {
              ...log,
              tasks: updatedTasks,
              updatedAt: now,
            },
          },
        };
      });
    },
    []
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

        return {
          ...prev,
          scheduleTemplates: nextTemplates,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: {
              ...log,
              tasks: sortTasksByTime([...log.tasks, newTask]),
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const deleteTaskFromDate = useCallback((date: string, taskId: string) => {
    setState((prev) => {
      const log = getOrCreateDailyLog(prev, date);
      const now = new Date().toISOString();
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: {
            ...log,
            tasks: log.tasks.filter((t) => t.id !== taskId),
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const updateDailyReview = useCallback((date: string, patch: Partial<DailyReview>) => {
    setState((prev) => {
      const log = getOrCreateDailyLog(prev, date);
      const now = new Date().toISOString();
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: {
            ...log,
            review: {
              ...log.review,
              ...patch,
              updatedAt: now,
            },
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const addScheduleTemplate = useCallback((item: Omit<ScheduleTemplateItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      scheduleTemplates: sortTasksByTime([
        ...prev.scheduleTemplates,
        { ...item, id: createId('tpl') },
      ]),
    }));
  }, []);

  const updateScheduleTemplate = useCallback(
    (id: string, patch: Partial<ScheduleTemplateItem>) => {
      setState((prev) => ({
        ...prev,
        scheduleTemplates: sortTasksByTime(
          prev.scheduleTemplates.map((t) => (t.id === id ? { ...t, ...patch } : t))
        ),
      }));
    },
    []
  );

  const deleteScheduleTemplate = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      scheduleTemplates: prev.scheduleTemplates.filter((t) => t.id !== id),
    }));
  }, []);

  const syncTemplatesToToday = useCallback(() => {
    const today = getTodayDateStr();
    setState((prev) => {
      const currentLog = getOrCreateDailyLog(prev, today);
      const synced = syncTemplateToDailyLog(currentLog, prev.scheduleTemplates);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [today]: synced,
        },
      };
    });
  }, []);

  const addPhase = useCallback((phase: Omit<JourneyPhase, 'id'>) => {
    setState((prev) => ({
      ...prev,
      phases: [...prev.phases, { ...phase, id: createId('phase') }].sort(
        (a, b) => a.startDay - b.startDay
      ),
    }));
  }, []);

  const updatePhase = useCallback((id: string, patch: Partial<JourneyPhase>) => {
    setState((prev) => ({
      ...prev,
      phases: prev.phases
        .map((p) => (p.id === id ? { ...p, ...patch } : p))
        .sort((a, b) => a.startDay - b.startDay),
    }));
  }, []);

  const deletePhase = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      phases: prev.phases.filter((p) => p.id !== id),
    }));
  }, []);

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
    },
    []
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
    },
    []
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
    },
    []
  );

  const deleteTopic = useCallback((subjectId: string, topicId: string) => {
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
  }, []);

  const addSubject = useCallback((subject: Omit<SubjectTrack, 'id' | 'topics'>) => {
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
  }, []);

  const addDsaProblem = useCallback((problem: Omit<DsaProblem, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: [
        {
          ...problem,
          id: createId('dsa'),
          createdAt: new Date().toISOString(),
        },
        ...prev.dsaProblems,
      ],
    }));
  }, []);

  const updateDsaProblem = useCallback((id: string, patch: Partial<DsaProblem>) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteDsaProblem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleEnglishItem = useCallback((date: string, itemId: string) => {
    setState((prev) => {
      const log = getOrCreateEnglishLog(prev, date);
      return {
        ...prev,
        englishLogs: {
          ...prev.englishLogs,
          [date]: {
            ...log,
            items: log.items.map((item) =>
              item.id === itemId ? { ...item, completed: !item.completed } : item
            ),
          },
        },
      };
    });
  }, []);

  const updateEnglishNotes = useCallback((date: string, notes: string) => {
    setState((prev) => {
      const log = getOrCreateEnglishLog(prev, date);
      return {
        ...prev,
        englishLogs: {
          ...prev.englishLogs,
          [date]: {
            ...log,
            notes,
          },
        },
      };
    });
  }, []);

  const updateEnglishItemDuration = useCallback(
    (date: string, itemId: string, durationMinutes: number) => {
      setState((prev) => {
        const log = getOrCreateEnglishLog(prev, date);
        return {
          ...prev,
          englishLogs: {
            ...prev.englishLogs,
            [date]: {
              ...log,
              items: log.items.map((item) =>
                item.id === itemId
                  ? { ...item, durationMinutes: Math.max(1, durationMinutes) }
                  : item
              ),
            },
          },
        };
      });
    },
    []
  );

  const updateFitnessLog = useCallback(
    (date: string, patch: Partial<FitnessDailyLog>) => {
      setState((prev) => {
        const existing = getOrCreateFitnessLog(prev, date);
        return {
          ...prev,
          fitnessLogs: {
            ...prev.fitnessLogs,
            [date]: {
              ...existing,
              ...patch,
            },
          },
        };
      });
    },
    []
  );

  const addJobApplication = useCallback(
    (job: Omit<JobApplication, 'id' | 'updatedAt'>) => {
      setState((prev) => ({
        ...prev,
        jobApplications: [
          {
            ...job,
            id: createId('job'),
            updatedAt: new Date().toISOString(),
          },
          ...prev.jobApplications,
        ],
      }));
    },
    []
  );

  const updateJobApplication = useCallback((id: string, patch: Partial<JobApplication>) => {
    setState((prev) => ({
      ...prev,
      jobApplications: prev.jobApplications.map((j) =>
        j.id === id ? { ...j, ...patch, updatedAt: new Date().toISOString() } : j
      ),
    }));
  }, []);

  const deleteJobApplication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      jobApplications: prev.jobApplications.filter((j) => j.id !== id),
    }));
  }, []);

  const exportBackup = useCallback(() => {
    return defaultStorageAdapter.exportJson(state);
  }, [state]);

  const importBackup = useCallback((json: string) => {
    const imported = defaultStorageAdapter.importJson(json);
    setState(imported);
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = defaultStorageAdapter.reset();
    setState(fresh);
  }, []);

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      todayStr,
      selectedDate,
      setSelectedDate,
      activeTab,
      setActiveTab,
      updateSettings,
      toggleTheme,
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
      activeTab,
      updateSettings,
      toggleTheme,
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
