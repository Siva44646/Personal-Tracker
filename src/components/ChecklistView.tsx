import {
  AlertCircle,
  BookOpen,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  NotebookPen,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { HABIT_DEFINITIONS } from '../data/defaults';
import type { DailyTaskItem, TaskCategory, TaskStatus } from '../types/tracker';
import {
  addDays,
  formatDisplayDate,
  formatDuration,
  formatShortDate,
  formatTime12h,
  getJourneyDayInfo,
} from '../utils/date';
import {
  canMarkDayCompleted,
  getCombinedDayProgress,
  getOrCreateDailyLog,
  getOrCreateDayCurriculum,
  getOrCreateHabitLog,
  getRoadmapDayForDate,
} from '../utils/trackerEngine';
import { Card, ProgressBar } from './ui/Cards';

const CATEGORIES: TaskCategory[] = [
  'Python',
  'AI/ML',
  'LLM & RAG',
  'LangGraph',
  'AI Automation',
  'Backend + APIs',
  'DSA',
  'SQL',
  'Projects',
  'English',
  'Aptitude',
  'Java Revision',
  'Job Applications',
  'Fitness',
  'Routine',
  'Review',
];

const STATUS_STYLES: Record<TaskStatus, string> = {
  completed: 'bg-white text-black border-white font-semibold',
  partial: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  missed: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  pending: 'bg-white/[0.08] text-white border-white/[0.14]',
};

export const ChecklistView: React.FC = () => {
  const {
    state,
    todayStr,
    selectedDate,
    setSelectedDate,
    ensureLogForDate,
    setTaskStatus,
    toggleTaskQuick,
    updateTaskDetails,
    addTaskToDate,
    deleteTaskFromDate,
    updateDailyReview,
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
  } = useTracker();

  const [subTab, setSubTab] = useState<'learning' | 'schedule' | 'review'>('learning');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    time: string;
    title: string;
    durationMinutes: number;
    category: TaskCategory;
    isStudyTask: boolean;
  } | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({
    time: '18:00',
    title: '',
    durationMinutes: 30,
    category: 'Python' as TaskCategory,
    isStudyTask: true,
    alsoSaveToTemplate: false,
  });

  const [showRescheduleBox, setShowRescheduleBox] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(() =>
    addDays(selectedDate, 1)
  );
  const [editingModule, setEditingModule] = useState(false);
  const [moduleDraft, setModuleDraft] = useState<{
    mainTopic: string;
    practicalTask: string;
    expectedOutput: string;
    estimatedMinutes: number;
  } | null>(null);

  const [newPriorityInput, setNewPriorityInput] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    ensureLogForDate(selectedDate);
  }, [selectedDate, ensureLogForDate]);

  const log = getOrCreateDailyLog(state, selectedDate);
  const combined = getCombinedDayProgress(state, selectedDate, todayStr);
  const { dayNumber, roadmapDay } = getRoadmapDayForDate(state, selectedDate);
  const curriculum = getOrCreateDayCurriculum(state, selectedDate);
  const habitLog = getOrCreateHabitLog(state, selectedDate);
  const completionGate = canMarkDayCompleted(state, selectedDate);

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    selectedDate
  );

  const startEditTask = (task: DailyTaskItem) => {
    setEditingTaskId(task.id);
    setEditDraft({
      time: task.time,
      title: task.title,
      durationMinutes: task.durationMinutes,
      category: task.category,
      isStudyTask: task.isStudyTask,
    });
  };

  const saveEditTask = (taskId: string) => {
    if (!editDraft || !editDraft.title.trim()) return;
    updateTaskDetails(selectedDate, taskId, {
      ...editDraft,
      title: editDraft.title.trim(),
    });
    setEditingTaskId(null);
    setEditDraft(null);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    addTaskToDate(
      selectedDate,
      {
        time: newTask.time,
        title: newTask.title,
        durationMinutes: Number(newTask.durationMinutes) || 0,
        category: newTask.category,
        isStudyTask: newTask.isStudyTask,
      },
      newTask.alsoSaveToTemplate
    );
    setNewTask({
      time: '18:00',
      title: '',
      durationMinutes: 30,
      category: 'Python',
      isStudyTask: true,
      alsoSaveToTemplate: false,
    });
    setShowAddForm(false);
  };

  const handleMarkDayCompleteClick = () => {
    if (curriculum.dayMarkedCompleted) {
      setDayMarkedCompleted(selectedDate, false);
      setStatusFeedback('Day completion unmarked.');
      return;
    }
    const ok = setDayMarkedCompleted(selectedDate, true);
    if (!ok) {
      setStatusFeedback(
        `Cannot mark Day ${dayNumber ?? ''} complete yet: ${completionGate.reasons.join(' & ')}.`
      );
    } else {
      setStatusFeedback('Day verified and marked completed!');
    }
  };

  const handleReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || rescheduleTarget === selectedDate) return;
    rescheduleDayToDate(selectedDate, rescheduleTarget);
    setShowRescheduleBox(false);
    setStatusFeedback(
      `Unfinished learning tasks scheduled onto ${formatShortDate(rescheduleTarget)}.`
    );
  };

  const savedReviewDates = Object.values(state.dailyLogs)
    .filter(
      (d) =>
        d.review.learnedToday.trim() ||
        d.review.biggestDifficulty.trim() ||
        d.review.improveTomorrow.trim() ||
        d.review.tomorrowPriorities.length > 0
    )
    .map((d) => d.date)
    .sort((a, b) => b.localeCompare(a));

  const handleAddTomorrowPriority = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPriorityInput.trim();
    if (!trimmed) return;
    updateDailyReview(selectedDate, {
      tomorrowPriorities: [...log.review.tomorrowPriorities, trimmed],
    });
    setNewPriorityInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Date Navigator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/[0.06] text-white border border-white/[0.12]">
              {journey.isBeforeStart
                ? `Pre-Start (${journey.daysUntilStart}d before Day 1)`
                : journey.isAfterEnd
                ? `Post-Journey (Day ${journey.rawDay})`
                : `Day ${journey.currentDay} of ${journey.targetDays}`}
            </span>
            {selectedDate === todayStr && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white text-black">
                Today
              </span>
            )}
            {combined.isMissed && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Missed Day
              </span>
            )}
            {curriculum.dayMarkedCompleted && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ✓ Day Completed
              </span>
            )}
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
            Daily Execution Workspace
          </h1>
          <p className="text-sm text-zinc-400">{formatDisplayDate(selectedDate)}</p>
        </div>

        {/* Date Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white hover:bg-white/[0.1] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              aria-label="Select date"
              className="pl-9 pr-3 py-2 rounded-xl border border-white/[0.12] bg-[#0b0b0f] text-white text-sm font-mono-num"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white hover:bg-white/[0.1] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="luxury-btn-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Today
            </button>
          )}
          {selectedDate !== state.settings.startDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(state.settings.startDate)}
              className="px-3 py-2 rounded-xl text-xs font-medium border border-white/[0.12] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.1] cursor-pointer"
            >
              Day 1 ({formatShortDate(state.settings.startDate)})
            </button>
          )}
        </div>
      </div>

      {/* Summary & Day Completion Gate */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div>
              <span className="text-zinc-400">Day Completion: </span>
              <strong className="font-mono-num text-xl text-white">
                {combined.completionPercent}%
              </strong>
            </div>
            <div className="text-xs sm:text-sm text-zinc-300 font-mono-num">
              <span>
                Learning: {combined.curriculumStats.completedLearningTasks}/
                {combined.curriculumStats.totalLearningTasks}
              </span>
              {' · '}
              <span>
                Habits: {combined.habitStats.completedRequiredCount}/
                {combined.habitStats.totalRequiredCount}
              </span>
              {' · '}
              <span>Study: {formatDuration(combined.studyMinutes)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {roadmapDay && !combined.curriculumStats.allLearningDone && (
              <button
                type="button"
                onClick={() => {
                  setRescheduleTarget(
                    selectedDate < todayStr ? todayStr : addDays(selectedDate, 1)
                  );
                  setShowRescheduleBox((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.14] bg-white/[0.04] text-zinc-200 hover:text-white text-xs font-medium cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Reschedule Unfinished</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleMarkDayCompleteClick}
              disabled={!curriculum.dayMarkedCompleted && !completionGate.canComplete}
              title={
                completionGate.canComplete
                  ? 'Mark day completed'
                  : completionGate.reasons.join(' | ')
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                curriculum.dayMarkedCompleted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-pointer'
                  : completionGate.canComplete
                  ? 'luxury-btn-white cursor-pointer'
                  : 'bg-white/[0.06] text-zinc-500 border border-white/[0.08] cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {curriculum.dayMarkedCompleted
                  ? 'Day Completed (Undo)'
                  : 'Mark Day Completed'}
              </span>
            </button>
          </div>
        </div>

        <ProgressBar
          percent={combined.completionPercent}
          colorClass={combined.completionPercent === 100 ? 'bg-emerald-400' : 'bg-white'}
          heightClass="h-2.5"
        />

        {!curriculum.dayMarkedCompleted && !completionGate.canComplete && (
          <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Day completion unlocks when required tasks finish:{' '}
              {completionGate.reasons.join(' · ')}
            </span>
          </p>
        )}

        {statusFeedback && (
          <p className="text-xs text-emerald-300">{statusFeedback}</p>
        )}
      </Card>

      {/* Reschedule Box */}
      {showRescheduleBox && (
        <Card className="p-4 border-white/25 luxury-enter">
          <form
            onSubmit={handleReschedule}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-semibold text-white">
                Reschedule unfinished learning tasks to another date
              </p>
              <p className="text-xs text-zinc-400">
                Adds a catch-up item to your chosen date without marking today as completed.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                required
                value={rescheduleTarget}
                onChange={(e) => setRescheduleTarget(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-white/[0.14] bg-black text-white text-xs font-mono-num"
              />
              <button
                type="submit"
                className="luxury-btn-white px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Move
              </button>
              <button
                type="button"
                onClick={() => setShowRescheduleBox(false)}
                className="px-3 py-1.5 rounded-xl border border-white/[0.12] text-zinc-400 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl p-1 bg-white/[0.05] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setSubTab('learning')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'learning'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Learning &amp; Habits</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('schedule')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              subTab === 'schedule'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Daily Timetable ({log.tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('review')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'review'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <NotebookPen className="w-3.5 h-3.5" />
            <span>Daily Review</span>
          </button>
        </div>

        {subTab === 'schedule' && (
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="luxury-btn-white inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Timetable Block</span>
          </button>
        )}
      </div>

      {subTab === 'learning' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Structured Daily Curriculum Task */}
          <div className="lg:col-span-7 space-y-5">
            {roadmapDay ? (
              <Card className="p-5 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono-num font-bold px-2.5 py-0.5 rounded-md bg-white text-black">
                        Day {roadmapDay.dayNumber}
                      </span>
                      <span className="text-xs text-zinc-400">
                        Est. {formatDuration(roadmapDay.estimatedMinutes)}
                      </span>
                      {roadmapDay.milestone && (
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/25">
                          Milestone: {roadmapDay.milestone}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-white">
                      {roadmapDay.mainTopic}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (editingModule) {
                        setEditingModule(false);
                      } else {
                        setModuleDraft({
                          mainTopic: roadmapDay.mainTopic,
                          practicalTask: roadmapDay.practicalTask,
                          expectedOutput: roadmapDay.expectedOutput,
                          estimatedMinutes: roadmapDay.estimatedMinutes,
                        });
                        setEditingModule(true);
                      }
                    }}
                    className="p-2 rounded-lg border border-white/[0.12] text-zinc-300 hover:text-white cursor-pointer"
                    title="Customize this day's curriculum"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {editingModule && moduleDraft && (
                  <div className="p-4 rounded-xl border border-white/25 bg-black/70 space-y-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Main Topic
                      </label>
                      <input
                        type="text"
                        value={moduleDraft.mainTopic}
                        onChange={(e) =>
                          setModuleDraft((d) => d && { ...d, mainTopic: e.target.value })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-white/[0.14] bg-black text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Practical Coding Task
                      </label>
                      <textarea
                        rows={2}
                        value={moduleDraft.practicalTask}
                        onChange={(e) =>
                          setModuleDraft(
                            (d) => d && { ...d, practicalTask: e.target.value }
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-white/[0.14] bg-black text-white text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-zinc-400 mb-1">
                          Expected Output
                        </label>
                        <input
                          type="text"
                          value={moduleDraft.expectedOutput}
                          onChange={(e) =>
                            setModuleDraft(
                              (d) => d && { ...d, expectedOutput: e.target.value }
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-white/[0.14] bg-black text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-zinc-400 mb-1">
                          Est. Minutes
                        </label>
                        <input
                          type="number"
                          min={15}
                          value={moduleDraft.estimatedMinutes}
                          onChange={(e) =>
                            setModuleDraft(
                              (d) =>
                                d && { ...d, estimatedMinutes: Number(e.target.value) }
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-white/[0.14] bg-black text-white text-xs font-mono-num"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingModule(false)}
                        className="px-3 py-1 rounded-lg border border-white/[0.12] text-xs text-zinc-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateRoadmapDay(roadmapDay.dayNumber, moduleDraft);
                          setEditingModule(false);
                        }}
                        className="luxury-btn-white px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Save Topic Edits
                      </button>
                    </div>
                  </div>
                )}

                {/* Learning Objectives */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Learning Objectives
                  </p>
                  <ul className="space-y-1 text-xs text-zinc-300">
                    {roadmapDay.learningObjectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Subtopics Checkboxes */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Detailed Subtopics
                  </p>
                  <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
                    {roadmapDay.subtopics.map((sub, idx) => {
                      const checked = Boolean(curriculum.subtopicsCompleted[idx]);
                      return (
                        <button
                          key={`${sub}-${idx}`}
                          type="button"
                          onClick={() => toggleSubtopic(selectedDate, idx)}
                          className="w-full text-left px-3.5 py-2.5 flex items-start gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer"
                        >
                          <span
                            className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                              checked
                                ? 'bg-white border-white text-black luxury-check-active'
                                : 'border-white/25'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`text-xs sm:text-sm ${
                              checked ? 'line-through text-zinc-500' : 'text-zinc-100'
                            }`}
                          >
                            {sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Practical Coding Task & Expected Output */}
                <div className="rounded-xl border border-white/[0.14] bg-white/[0.03] p-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => togglePracticalTask(selectedDate)}
                    className="w-full text-left flex items-start gap-3 cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        curriculum.practicalCompleted
                          ? 'bg-emerald-400 border-emerald-400 text-black luxury-check-active'
                          : 'border-white/30'
                      }`}
                    >
                      {curriculum.practicalCompleted && (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      )}
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        Practical Coding Task
                      </p>
                      <p
                        className={`mt-1 text-sm font-medium ${
                          curriculum.practicalCompleted
                            ? 'line-through text-zinc-500'
                            : 'text-white'
                        }`}
                      >
                        {roadmapDay.practicalTask}
                      </p>
                    </div>
                  </button>

                  <div className="pl-8 text-xs text-zinc-300">
                    <strong className="text-white">Expected Output:</strong>{' '}
                    {roadmapDay.expectedOutput}
                  </div>

                  {roadmapDay.resourceLinks.length > 0 && (
                    <div className="pl-8 flex flex-wrap gap-2 pt-1">
                      {roadmapDay.resourceLinks.map((res) => (
                        <a
                          key={res.url}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-zinc-200 hover:text-white"
                        >
                          <span>{res.label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actual Time + Personal Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Personal Notes for Day {roadmapDay.dayNumber}
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Key concepts, commands, errors solved, or questions to revisit..."
                      value={curriculum.notes}
                      onChange={(e) =>
                        updateCurriculumNotes(selectedDate, e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs focus:outline-none focus:border-white/40"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Actual Study Minutes
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(roadmapDay.estimatedMinutes)}
                      value={curriculum.actualMinutes ?? ''}
                      onChange={(e) =>
                        updateCurriculumActualMinutes(
                          selectedDate,
                          e.target.value === '' ? undefined : Number(e.target.value)
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs font-mono-num"
                    />
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Auto-saved per date
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-5">
                <h2 className="text-base font-semibold text-white">
                  Outside 90-Day Curriculum Window
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Day 1 begins {formatShortDate(state.settings.startDate)}. You can still log habits, daily timetable tasks, or jump to Day 1.
                </p>
              </Card>
            )}

            {/* Rescheduled Catch-up Items on this date */}
            {curriculum.rescheduledItems.length > 0 && (
              <Card className="p-5 space-y-3 border-amber-500/30">
                <h3 className="text-sm font-semibold text-amber-300">
                  Rescheduled Catch-Up Tasks ({curriculum.rescheduledItems.length})
                </h3>
                <div className="space-y-2">
                  {curriculum.rescheduledItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleRescheduledItem(selectedDate, item.id)}
                      className="w-full text-left p-3 rounded-xl border border-white/[0.08] bg-white/[0.02] flex items-start gap-3 cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                          item.completed
                            ? 'bg-white border-white text-black'
                            : 'border-white/30'
                        }`}
                      >
                        {item.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </span>
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            item.completed ? 'line-through text-zinc-500' : 'text-white'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {item.practicalTask}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Right: 7 Daily Parallel Habits */}
          <Card className="lg:col-span-5 p-5 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Daily Parallel Habits
                </h2>
                <p className="text-xs text-zinc-400">
                  Independently tracked every day
                </p>
              </div>
              <span className="text-xs font-mono-num px-2.5 py-0.5 rounded-full bg-white text-black font-semibold">
                {combined.habitStats.completedRequiredCount}/
                {combined.habitStats.totalRequiredCount}
              </span>
            </div>

            <div className="space-y-3">
              {HABIT_DEFINITIONS.map((def) => {
                const entry = habitLog.habits[def.key];
                const isPreStartSql =
                  def.startsAtDay !== undefined &&
                  (dayNumber ?? 0) < def.startsAtDay;

                return (
                  <div
                    key={def.key}
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      entry.completed
                        ? 'border-white/30 bg-white/[0.05]'
                        : 'border-white/[0.08] bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleHabit(selectedDate, def.key)}
                        className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                            entry.completed
                              ? 'bg-white border-white text-black luxury-check-active'
                              : 'border-white/30'
                          }`}
                        >
                          {entry.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              entry.completed ? 'line-through text-zinc-400' : 'text-white'
                            }`}
                          >
                            {def.title}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {def.targetSummary}
                          </p>
                        </div>
                      </button>

                      {isPreStartSql && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-400 shrink-0">
                          From Day {def.startsAtDay}
                        </span>
                      )}
                      {def.weeklyTarget && (
                        <span className="text-[10px] font-mono-num px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300 shrink-0">
                          {combined.habitStats.javaWeekCount}/{def.weeklyTarget} wk
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pl-6">
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">
                          Minutes
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={entry.minutesSpent}
                          onChange={(e) =>
                            updateHabitEntry(selectedDate, def.key, {
                              minutesSpent: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2 py-1 rounded-lg border border-white/[0.1] bg-black text-white text-xs font-mono-num"
                        />
                      </div>
                      {def.countLabel ? (
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">
                            {def.countLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={entry.countValue ?? 0}
                            onChange={(e) =>
                              updateHabitEntry(selectedDate, def.key, {
                                countValue: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full px-2 py-1 rounded-lg border border-white/[0.1] bg-black text-white text-xs font-mono-num"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">
                            Quick Note
                          </label>
                          <input
                            type="text"
                            placeholder="Topic / notes..."
                            value={entry.notes}
                            onChange={(e) =>
                              updateHabitEntry(selectedDate, def.key, {
                                notes: e.target.value,
                              })
                            }
                            className="w-full px-2 py-1 rounded-lg border border-white/[0.1] bg-black text-white text-xs"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      ) : subTab === 'schedule' ? (
        <>
          {showAddForm && (
            <Card className="p-4 sm:p-5 border-white/25 luxury-enter">
              <h3 className="text-sm font-semibold text-white mb-3">
                Add Timetable Block for {formatShortDate(selectedDate)}
              </h3>
              <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newTask.time}
                    onChange={(e) => setNewTask((p) => ({ ...p, time: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-black text-white text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Task Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., FastAPI Testing Practice"
                    value={newTask.title}
                    onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-black text-white text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={600}
                    value={newTask.durationMinutes}
                    onChange={(e) =>
                      setNewTask((p) => ({ ...p, durationMinutes: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-black text-white text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Category
                  </label>
                  <select
                    value={newTask.category}
                    onChange={(e) =>
                      setNewTask((p) => ({ ...p, category: e.target.value as TaskCategory }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-black text-white text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newTask.isStudyTask}
                        onChange={(e) =>
                          setNewTask((p) => ({ ...p, isStudyTask: e.target.checked }))
                        }
                        className="rounded border-white/30 accent-white"
                      />
                      <span>Count toward focused study time</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newTask.alsoSaveToTemplate}
                        onChange={(e) =>
                          setNewTask((p) => ({
                            ...p,
                            alsoSaveToTemplate: e.target.checked,
                          }))
                        }
                        className="rounded border-white/30 accent-white"
                      />
                      <span>Also add to future schedule template</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/[0.12] text-zinc-300 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="luxury-btn-white px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Save Task
                    </button>
                  </div>
                </div>
              </form>
            </Card>
          )}

          <Card className="divide-y divide-white/[0.06] overflow-hidden">
            {log.tasks.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-400">
                No tasks scheduled for this date. Click &ldquo;Add Timetable Block&rdquo; to create one.
              </div>
            ) : (
              log.tasks.map((task) => {
                const isExpanded = expandedTaskId === task.id;
                const isEditing = editingTaskId === task.id && editDraft;

                return (
                  <div
                    key={task.id}
                    className={`p-3.5 sm:px-5 transition-colors duration-200 ${
                      task.status === 'completed'
                        ? 'bg-white/[0.03]'
                        : task.status === 'missed'
                        ? 'bg-rose-500/[0.04]'
                        : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-zinc-400 mb-1">Time</label>
                          <input
                            type="time"
                            value={editDraft.time}
                            onChange={(e) =>
                              setEditDraft((d) => d && { ...d, time: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.15] bg-black text-white text-xs"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] text-zinc-400 mb-1">Title</label>
                          <input
                            type="text"
                            value={editDraft.title}
                            onChange={(e) =>
                              setEditDraft((d) => d && { ...d, title: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.15] bg-black text-white text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-zinc-400 mb-1">Mins</label>
                          <input
                            type="number"
                            min={0}
                            value={editDraft.durationMinutes}
                            onChange={(e) =>
                              setEditDraft(
                                (d) =>
                                  d && { ...d, durationMinutes: Number(e.target.value) }
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.15] bg-black text-white text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-zinc-400 mb-1">
                            Category
                          </label>
                          <select
                            value={editDraft.category}
                            onChange={(e) =>
                              setEditDraft(
                                (d) =>
                                  d && { ...d, category: e.target.value as TaskCategory }
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.15] bg-black text-white text-xs"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2 flex items-center gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => saveEditTask(task.id)}
                            className="luxury-btn-white inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTaskId(null);
                              setEditDraft(null);
                            }}
                            className="p-1.5 rounded-lg border border-white/[0.12] text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={task.status === 'completed'}
                            aria-label={`Toggle ${task.title}`}
                            onClick={() => toggleTaskQuick(selectedDate, task.id)}
                            className={`mt-0.5 sm:mt-0 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                              task.status === 'completed'
                                ? 'bg-white border-white text-black luxury-check-active'
                                : task.status === 'partial'
                                ? 'bg-amber-500/20 border-amber-400 text-amber-400'
                                : 'border-white/25 hover:border-white/60'
                            }`}
                          >
                            {task.status === 'completed' && (
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            )}
                            {task.status === 'partial' && (
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-mono-num font-semibold text-white">
                                {formatTime12h(task.time)}
                              </span>
                              <span
                                className={`text-sm font-medium transition-colors ${
                                  task.status === 'completed'
                                    ? 'line-through text-zinc-500'
                                    : task.status === 'missed'
                                    ? 'text-rose-400'
                                    : 'text-white'
                                }`}
                              >
                                {task.title}
                              </span>
                              <span className="text-[11px] font-mono-num px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300">
                                {formatDuration(task.durationMinutes)}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-md border border-white/[0.08] text-zinc-400">
                                {task.category}
                              </span>
                            </div>
                            {task.notes && !isExpanded && (
                              <p className="mt-1 text-xs text-zinc-400 truncate max-w-xl">
                                Note: {task.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-8 md:pl-0">
                          <div className="inline-flex rounded-lg border border-white/[0.1] p-0.5 bg-black/80">
                            {(['completed', 'partial', 'missed', 'pending'] as TaskStatus[]).map(
                              (st) => {
                                const active = task.status === st;
                                const label =
                                  st === 'completed'
                                    ? 'Done'
                                    : st === 'partial'
                                    ? 'Partial'
                                    : st === 'missed'
                                    ? 'Missed'
                                    : 'Pending';
                                return (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => setTaskStatus(selectedDate, task.id, st)}
                                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                                      active
                                        ? `${STATUS_STYLES[st]} border`
                                        : 'text-zinc-400 hover:text-white'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                );
                              }
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTaskId(isExpanded ? null : task.id)
                            }
                            aria-label="Toggle task notes"
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isExpanded || task.notes
                                ? 'border-white/40 text-white bg-white/[0.08]'
                                : 'border-white/[0.1] text-zinc-400 hover:text-white'
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditTask(task)}
                            aria-label="Edit task"
                            className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTaskFromDate(selectedDate, task.id)}
                            aria-label="Delete task"
                            className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {isExpanded && !isEditing && (
                      <div className="mt-3 pl-8 grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-white/[0.06]">
                        <div className="sm:col-span-9">
                          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                            Task Notes
                          </label>
                          <input
                            type="text"
                            placeholder="What did you cover, blockers, or reflections..."
                            value={task.notes}
                            onChange={(e) =>
                              updateTaskDetails(selectedDate, task.id, {
                                notes: e.target.value,
                              })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-white/[0.12] bg-black text-white text-xs"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                            Actual Minutes
                          </label>
                          <input
                            type="number"
                            min={0}
                            placeholder={String(task.durationMinutes)}
                            value={task.actualMinutes ?? ''}
                            onChange={(e) =>
                              updateTaskDetails(selectedDate, task.id, {
                                actualMinutes:
                                  e.target.value === ''
                                    ? undefined
                                    : Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-white/[0.12] bg-black text-white text-xs font-mono-num"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </Card>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-5">
            <Card className="p-5">
              <h2 className="text-base font-semibold text-white mb-4">
                End-of-Day Summary — {formatShortDate(selectedDate)}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
                  <p className="text-[11px] text-emerald-300 font-medium">
                    Learning Done
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-emerald-300">
                    {combined.curriculumStats.completedLearningTasks}/
                    {combined.curriculumStats.totalLearningTasks}
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.06] border border-white/[0.12] p-3">
                  <p className="text-[11px] text-zinc-300 font-medium">
                    Habits Done
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-white">
                    {combined.habitStats.completedRequiredCount}/
                    {combined.habitStats.totalRequiredCount}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3">
                  <p className="text-[11px] text-rose-300 font-medium">
                    Schedule Missed
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-rose-300">
                    {combined.scheduleStats.missedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.06] border border-white/[0.12] p-3">
                  <p className="text-[11px] text-zinc-300 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Focused Study</span>
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-white">
                    {formatDuration(combined.studyMinutes)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    What I learned today
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Key Python, ML, FastAPI, RAG, or LangGraph concepts mastered today..."
                    value={log.review.learnedToday}
                    onChange={(e) =>
                      updateDailyReview(selectedDate, { learnedToday: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Biggest difficulty
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Where did I get stuck or lose focus?"
                    value={log.review.biggestDifficulty}
                    onChange={(e) =>
                      updateDailyReview(selectedDate, {
                        biggestDifficulty: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    What I need to improve tomorrow
                  </label>
                  <textarea
                    rows={2}
                    placeholder="One concrete adjustment for tomorrow's execution..."
                    value={log.review.improveTomorrow}
                    onChange={(e) =>
                      updateDailyReview(selectedDate, { improveTomorrow: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Tomorrow&apos;s Priorities
                  </label>
                  <form onSubmit={handleAddTomorrowPriority} className="flex gap-2 mb-2.5">
                    <input
                      type="text"
                      placeholder="Add a priority for tomorrow..."
                      value={newPriorityInput}
                      onChange={(e) => setNewPriorityInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
                    />
                    <button
                      type="submit"
                      className="luxury-btn-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                  {log.review.tomorrowPriorities.length > 0 && (
                    <ul className="space-y-1.5">
                      {log.review.tomorrowPriorities.map((item, idx) => (
                        <li
                          key={`${item}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.07] text-sm text-zinc-200"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDailyReview(selectedDate, {
                                tomorrowPriorities: log.review.tomorrowPriorities.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <p className="mt-4 text-[11px] text-zinc-500">
                Reviews save automatically as you type.
                {log.review.updatedAt
                  ? ` Last updated ${new Date(log.review.updatedAt).toLocaleTimeString()}.`
                  : ''}
              </p>
            </Card>
          </div>

          <Card className="lg:col-span-4 p-5 h-fit">
            <h3 className="text-sm font-semibold text-white mb-3">
              Previous Daily Reviews
            </h3>
            {savedReviewDates.length === 0 ? (
              <p className="text-xs text-zinc-400">
                No daily reviews written yet. Fill out today&apos;s review to start your archive.
              </p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {savedReviewDates.map((dateStr) => {
                  const item = state.dailyLogs[dateStr];
                  const active = dateStr === selectedDate;
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-white/40 bg-white/[0.08]'
                          : 'border-white/[0.08] hover:bg-white/[0.04]'
                      }`}
                    >
                      <p className="text-xs font-semibold font-mono-num text-white">
                        {formatDisplayDate(dateStr)}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                        {item.review.learnedToday || item.review.improveTomorrow || 'Saved priorities'}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};
