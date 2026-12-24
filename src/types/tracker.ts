export type ThemeMode = 'light' | 'dark';

export type TaskStatus = 'pending' | 'completed' | 'partial' | 'missed';

export type TaskCategory =
  | 'Routine'
  | 'Fitness'
  | 'Python'
  | 'AI/ML'
  | 'LLM & RAG'
  | 'LangGraph'
  | 'Java'
  | 'Java Revision'
  | 'DSA'
  | 'SQL'
  | 'SQL + DBMS'
  | 'AI Automation'
  | 'Backend + APIs'
  | 'Projects'
  | 'English'
  | 'Aptitude'
  | 'Job Applications'
  | 'Review';

export interface ScheduleTemplateItem {
  id: string;
  time: string; // HH:mm 24-hour format for deterministic sorting
  title: string;
  durationMinutes: number; // 0 means '—'
  category: TaskCategory;
  isStudyTask: boolean;
  active: boolean;
}

export interface DailyTaskItem {
  id: string;
  templateId?: string;
  time: string;
  title: string;
  durationMinutes: number;
  category: TaskCategory;
  isStudyTask: boolean;
  status: TaskStatus;
  actualMinutes?: number;
  notes: string;
  completedAt?: string;
}

export interface DailyReview {
  learnedToday: string;
  biggestDifficulty: string;
  improveTomorrow: string;
  tomorrowPriorities: string[];
  updatedAt?: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  tasks: DailyTaskItem[];
  review: DailyReview;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceLink {
  label: string;
  url: string;
}

export interface RoadmapDay {
  dayNumber: number; // 1..90
  phaseId: string;
  mainTopic: string;
  subtopics: string[];
  learningObjectives: string[];
  practicalTask: string;
  expectedOutput: string;
  estimatedMinutes: number;
  resourceLinks: ResourceLink[];
  milestone?: string;
}

export interface LearningDayProgress {
  dayNumber: number; // 1..90
  subtopicsCompleted: boolean[];
  practicalCompleted: boolean;
  actualMinutes?: number;
  notes: string;
  completed: boolean;
  completedOnDate?: string; // Actual calendar YYYY-MM-DD when manually completed
}

export interface RescheduledTaskItem {
  id: string;
  fromDate: string;
  originalDayNumber: number;
  title: string;
  practicalTask: string;
  estimatedMinutes: number;
  completed: boolean;
  notes: string;
}

export interface DayCurriculumState {
  date: string; // YYYY-MM-DD
  subtopicsCompleted: boolean[];
  practicalCompleted: boolean;
  actualMinutes?: number;
  notes: string;
  dayMarkedCompleted: boolean;
  completedAt?: string;
  rescheduledToDate?: string;
  rescheduledItems: RescheduledTaskItem[];
}

export type DailyHabitKey =
  | 'aiAutomation'
  | 'english'
  | 'dsa'
  | 'aptitude'
  | 'sql'
  | 'javaRevision'
  | 'jobSearch';

export interface DailyHabitEntry {
  completed: boolean;
  minutesSpent: number;
  countValue?: number;
  notes: string;
}

export interface DailyHabitLog {
  date: string; // YYYY-MM-DD
  habits: Record<DailyHabitKey, DailyHabitEntry>;
}

export interface ProjectTaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoadmapProject {
  id: string;
  title: string;
  phaseLabel: string;
  description: string;
  techStack: string[];
  tasks: ProjectTaskItem[];
  githubUrl: string;
  deployUrl: string;
  notes: string;
  safetyRules?: string[];
}

export type TopicStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface LearningTopic {
  id: string;
  title: string;
  status: TopicStatus;
  notes: string;
  phaseId?: string;
  isCustom?: boolean;
}

export interface SubjectTrack {
  id: string;
  name: string;
  color: string;
  description: string;
  topics: LearningTopic[];
}

export type DsaDifficulty = 'Easy' | 'Medium' | 'Hard';
export type DsaSolveMode = 'Independent' | 'Needed Hints';

export interface DsaProblem {
  id: string;
  name: string;
  topic: string;
  difficulty: DsaDifficulty;
  link: string;
  solveMode: DsaSolveMode;
  notes: string;
  solvedDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface EnglishTemplateItem {
  id: string;
  title: string;
  durationMinutes: number;
}

export interface EnglishItem extends EnglishTemplateItem {
  completed: boolean;
}

export interface EnglishDailyLog {
  date: string;
  items: EnglishItem[];
  notes: string;
}

export type FitnessStatus = 'pending' | 'completed' | 'missed' | 'rest';

export interface FitnessDailyLog {
  date: string;
  status: FitnessStatus;
  workoutType: string;
  durationMinutes: number;
  setsReps: string;
  bodyWeight: number | null;
  notes: string;
}

export type JobStatus =
  | 'Interested'
  | 'Applied'
  | 'Assessment'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  jobLink: string;
  packageStipend: string;
  applicationDate: string; // YYYY-MM-DD
  status: JobStatus;
  followUpDate: string;
  notes: string;
  updatedAt: string;
}

export interface JourneyPhase {
  id: string;
  name: string;
  title: string;
  startDay: number;
  endDay: number;
  description: string;
  goals: string[];
}

export interface TrackerSettings {
  startDate: string; // Default 2026-12-24
  targetDays: number; // Default 90
  theme: ThemeMode;
  streakThresholdPercent: number;
  dailyPriorities: string[];
  userName: string;
}

export interface AppState {
  version: number;
  settings: TrackerSettings;
  scheduleTemplates: ScheduleTemplateItem[];
  englishTemplate: EnglishTemplateItem[];
  phases: JourneyPhase[];
  roadmapDays: RoadmapDay[];
  dayProgress: Record<number, LearningDayProgress>;
  dayCurriculumLogs: Record<string, DayCurriculumState>;
  habitLogs: Record<string, DailyHabitLog>;
  projects: RoadmapProject[];
  dailyLogs: Record<string, DailyLog>;
  subjects: SubjectTrack[];
  dsaProblems: DsaProblem[];
  englishLogs: Record<string, EnglishDailyLog>;
  fitnessLogs: Record<string, FitnessDailyLog>;
  jobApplications: JobApplication[];
}

export type NavTab =
  | 'dashboard'
  | 'checklist'
  | 'calendar'
  | 'projects'
  | 'learning'
  | 'dsa'
  | 'english'
  | 'fitness'
  | 'jobs'
  | 'reports'
  | 'settings';
