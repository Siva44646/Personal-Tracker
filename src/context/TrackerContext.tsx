import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { defaultStorageAdapter } from '../services/storage';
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
  RescheduledTaskItem,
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
  canMarkDayCompleted,
  createId,
  getOrCreateDailyLog,
  getOrCreateDayCurriculum,
  getOrCreateEnglishLog,
  getOrCreateFitnessLog,
  getOrCreateHabitLog,
  getRoadmapDayForDate,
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

  // Settings
  updateSettings: (patch: Partial<TrackerSettings>) => void;

  // 90-Day Curriculum & Rescheduling
  toggleSubtopic: (date: string, index: number) => void;
  togglePracticalTask: (date: string) => void;
  updateCurriculumNotes: (date: string, notes: string) => void;
  updateCurriculumActualMinutes: (date: string, minutes: number | undefined) => void;
  toggleRescheduledItem: (date: string, itemId: string) => void;
  rescheduleDayToDate: (fromDate: string, toDate: string) => void;
  setDayMarkedCompleted: (date: string, completed: boolean) => boolean;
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
  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateStr());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayDateStr());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = getTodayDateStr();
      setTodayStr((prev) => (prev === current ? prev : current));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    defaultStorageAdapter.save(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const updateSettings = useCallback((patch: Partial<TrackerSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        theme: 'dark',
      },
    }));
  }, []);

  const toggleSubtopic = useCallback((date: string, index: number) => {
    setState((prev) => {
      const current = getOrCreateDayCurriculum(prev, date);
      const nextSubs = current.subtopicsCompleted.map((v, i) =>
        i === index ? !v : v
      );
      return {
        ...prev,
        dayCurriculumLogs: {
          ...prev.dayCurriculumLogs,
          [date]: {
            ...current,
            subtopicsCompleted: nextSubs,
            dayMarkedCompleted: nextSubs.every(Boolean)
              ? current.dayMarkedCompleted
              : false,
          },
        },
      };
    });
  }, []);

  const togglePracticalTask = useCallback((date: string) => {
    setState((prev) => {
      const current = getOrCreateDayCurriculum(prev, date);
      const nextPractical = !current.practicalCompleted;
      return {
        ...prev,
        dayCurriculumLogs: {
          ...prev.dayCurriculumLogs,
          [date]: {
            ...current,
            practicalCompleted: nextPractical,
            dayMarkedCompleted: nextPractical ? current.dayMarkedCompleted : false,
          },
        },
      };
    });
  }, []);

  const updateCurriculumNotes = useCallback((date: string, notes: string) => {
    setState((prev) => {
      const current = getOrCreateDayCurriculum(prev, date);
      return {
        ...prev,
        dayCurriculumLogs: {
          ...prev.dayCurriculumLogs,
          [date]: {
            ...current,
            notes,
          },
        },
      };
    });
  }, []);

  const updateCurriculumActualMinutes = useCallback(
    (date: string, minutes: number | undefined) => {
      setState((prev) => {
        const current = getOrCreateDayCurriculum(prev, date);
        return {
          ...prev,
          dayCurriculumLogs: {
            ...prev.dayCurriculumLogs,
            [date]: {
              ...current,
              actualMinutes: minutes,
            },
          },
        };
      });
    },
    []
  );

  const toggleRescheduledItem = useCallback((date: string, itemId: string) => {
    setState((prev) => {
      const current = getOrCreateDayCurriculum(prev, date);
      const nextItems = current.rescheduledItems.map((it) =>
        it.id === itemId ? { ...it, completed: !it.completed } : it
      );
      return {
        ...prev,
        dayCurriculumLogs: {
          ...prev.dayCurriculumLogs,
          [date]: {
            ...current,
            rescheduledItems: nextItems,
            dayMarkedCompleted: nextItems.every((i) => i.completed)
              ? current.dayMarkedCompleted
              : false,
          },
        },
      };
    });
  }, []);

  const rescheduleDayToDate = useCallback((fromDate: string, toDate: string) => {
    if (!fromDate || !toDate || fromDate === toDate) return;
    setState((prev) => {
      const { dayNumber, roadmapDay } = getRoadmapDayForDate(prev, fromDate);
      if (!roadmapDay || !dayNumber) return prev;

      const sourceCur = getOrCreateDayCurriculum(prev, fromDate);
      const targetCur = getOrCreateDayCurriculum(prev, toDate);

      const unfinishedSubtopics = roadmapDay.subtopics.filter(
        (_, idx) => !sourceCur.subtopicsCompleted[idx]
      );
      const needPractical = !sourceCur.practicalCompleted;

      if (unfinishedSubtopics.length === 0 && !needPractical) {
        return prev;
      }

      const taskSummaryParts: string[] = [];
      if (unfinishedSubtopics.length > 0) {
        taskSummaryParts.push(`Subtopics: ${unfinishedSubtopics.join(', ')}`);
      }
      if (needPractical) {
        taskSummaryParts.push(`Coding Task: ${roadmapDay.practicalTask}`);
      }

      const newItem: RescheduledTaskItem = {
        id: createId('resched'),
        fromDate,
        originalDayNumber: dayNumber,
        title: `Day ${dayNumber} Catch-up: ${roadmapDay.mainTopic}`,
        practicalTask: taskSummaryParts.join(' · '),
        estimatedMinutes: Math.max(30, Math.round(roadmapDay.estimatedMinutes * 0.5)),
        completed: false,
        notes: '',
      };

      return {
        ...prev,
        dayCurriculumLogs: {
          ...prev.dayCurriculumLogs,
          [fromDate]: {
            ...sourceCur,
            rescheduledToDate: toDate,
          },
          [toDate]: {
            ...targetCur,
            rescheduledItems: [...targetCur.rescheduledItems, newItem],
            dayMarkedCompleted: false,
          },
        },
      };
    });
  }, []);

  const setDayMarkedCompleted = useCallback(
    (date: string, completed: boolean): boolean => {
      if (completed) {
        const check = canMarkDayCompleted(state, date);
        if (!check.canComplete) {
          return false;
        }
      }
      setState((prev) => {
        if (completed && !canMarkDayCompleted(prev, date).canComplete) {
          return prev;
        }
        const current = getOrCreateDayCurriculum(prev, date);
        return {
          ...prev,
          dayCurriculumLogs: {
            ...prev.dayCurriculumLogs,
            [date]: {
              ...current,
              dayMarkedCompleted: completed,
              completedAt: completed ? new Date().toISOString() : undefined,
            },
          },
        };
      });
      return true;
    },
    [state]
  );

  const updateRoadmapDay = useCallback(
    (dayNumber: number, patch: Partial<RoadmapDay>) => {
      setState((prev) => ({
        ...prev,
        roadmapDays: prev.roadmapDays.map((d) =>
          d.dayNumber === dayNumber ? { ...d, ...patch } : d
        ),
      }));
    },
    []
  );

  const toggleHabit = useCallback((date: string, key: DailyHabitKey) => {
    setState((prev) => {
      const log = getOrCreateHabitLog(prev, date);
      const currentEntry = log.habits[key];
      const nextCompleted = !currentEntry.completed;
      const updatedLog = {
        ...log,
        habits: {
          ...log.habits,
          [key]: {
            ...currentEntry,
            completed: nextCompleted,
          },
        },
      };

      const cur = getOrCreateDayCurriculum(prev, date);
      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [date]: updatedLog,
        },
        dayCurriculumLogs: {
          ...prev.dayCurriculumLogs,
          [date]: {
            ...cur,
            dayMarkedCompleted: nextCompleted ? cur.dayMarkedCompleted : false,
          },
        },
      };
    });
  }, []);

  const updateHabitEntry = useCallback(
    (date: string, key: DailyHabitKey, patch: Partial<DailyHabitEntry>) => {
      setState((prev) => {
        const log = getOrCreateHabitLog(prev, date);
        return {
          ...prev,
          habitLogs: {
            ...prev.habitLogs,
            [date]: {
              ...log,
              habits: {
                ...log.habits,
                [key]: {
                  ...log.habits[key],
                  ...patch,
                },
              },
            },
          },
        };
      });
    },
    []
  );

  const toggleProjectTask = useCallback((projectId: string, taskId: string) => {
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
  }, []);

  const addProjectTask = useCallback((projectId: string, title: string) => {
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
  }, []);

  const deleteProjectTask = useCallback((projectId: string, taskId: string) => {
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
  }, []);

  const updateProject = useCallback(
    (projectId: string, patch: Partial<RoadmapProject>) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, ...patch } : p
        ),
      }));
    },
    []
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
    },
    []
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
      toggleSubtopic,
      togglePracticalTask,
      updateCurriculumNotes,
      updateCurriculumActualMinutes,
      toggleRescheduledItem,
      rescheduleDayToDate,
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
      activeTab,
      updateSettings,
      toggleSubtopic,
      togglePracticalTask,
      updateCurriculumNotes,
      updateCurriculumActualMinutes,
      toggleRescheduledItem,
      rescheduleDayToDate,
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
