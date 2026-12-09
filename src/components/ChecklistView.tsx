import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  FileText,
  NotebookPen,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import type { DailyTaskItem, TaskCategory, TaskStatus } from '../types/tracker';
import {
  addDays,
  formatDisplayDate,
  formatDuration,
  formatShortDate,
  formatTime12h,
  getJourneyDayInfo,
} from '../utils/date';
import { getDayTaskStats, getOrCreateDailyLog } from '../utils/trackerEngine';
import { Card, ProgressBar } from './ui/Cards';

const CATEGORIES: TaskCategory[] = [
  'Routine',
  'Fitness',
  'Java',
  'DSA',
  'SQL + DBMS',
  'AI Automation',
  'Backend + APIs',
  'English',
  'Aptitude',
  'Job Applications',
  'Review',
];

const STATUS_STYLES: Record<TaskStatus, string> = {
  completed:
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  partial:
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  missed: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  pending:
    'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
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
  } = useTracker();

  const [subTab, setSubTab] = useState<'schedule' | 'review'>('schedule');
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
    category: 'Java' as TaskCategory,
    isStudyTask: true,
    alsoSaveToTemplate: false,
  });

  const [newPriorityInput, setNewPriorityInput] = useState('');

  // Ensure snapshot exists when opening a date
  useEffect(() => {
    ensureLogForDate(selectedDate);
  }, [selectedDate, ensureLogForDate]);

  const log = getOrCreateDailyLog(state, selectedDate);
  const stats = getDayTaskStats(log.tasks);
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
      category: 'Java',
      isStudyTask: true,
      alsoSaveToTemplate: false,
    });
    setShowAddForm(false);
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {journey.isBeforeStart
                ? `Pre-Start (${journey.daysUntilStart}d before Day 1)`
                : journey.isAfterEnd
                ? `Post-Journey (Day ${journey.rawDay})`
                : `Day ${journey.currentDay} of ${journey.targetDays}`}
            </span>
            {selectedDate === todayStr && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                Today
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Daily Execution &amp; Review
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {formatDisplayDate(selectedDate)}
          </p>
        </div>

        {/* Date Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              aria-label="Select date"
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              Today
            </button>
          )}
          {selectedDate !== state.settings.startDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(state.settings.startDate)}
              className="px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Day 1 ({formatShortDate(state.settings.startDate)})
            </button>
          )}
        </div>
      </div>

      {/* Day Summary Strip */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Completion: </span>
              <strong className="font-mono-num text-lg text-slate-900 dark:text-white">
                {stats.completionPercent}%
              </strong>
            </div>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono-num">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {stats.completedCount} done
              </span>
              {' · '}
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                {stats.partialCount} partial
              </span>
              {' · '}
              <span className="text-rose-600 dark:text-rose-400 font-medium">
                {stats.missedCount} missed
              </span>
              {' · '}
              <span>{stats.pendingCount} pending</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <Clock className="w-4 h-4 text-indigo-500" />
            <span>
              Focused study:{' '}
              <strong className="font-mono-num">
                {formatDuration(stats.focusedStudyMinutes)}
              </strong>{' '}
              / {formatDuration(stats.plannedStudyMinutes)}
            </span>
          </div>
        </div>
        <ProgressBar
          percent={stats.completionPercent}
          colorClass={
            stats.completionPercent >= 80
              ? 'bg-emerald-500'
              : stats.completionPercent >= 40
              ? 'bg-indigo-600'
              : 'bg-amber-500'
          }
          heightClass="h-2.5"
        />
      </Card>

      {/* Sub-navigation: Checklist vs Daily Review */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setSubTab('schedule')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              subTab === 'schedule'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Daily Checklist ({log.tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('review')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'review'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        )}
      </div>

      {subTab === 'schedule' ? (
        <>
          {showAddForm && (
            <Card className="p-4 sm:p-5 border-indigo-500/40">
              <h3 className="text-sm font-semibold mb-3">
                Add Task for {formatShortDate(selectedDate)}
              </h3>
              <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newTask.time}
                    onChange={(e) => setNewTask((p) => ({ ...p, time: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Task Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Spring Boot Mock Practice"
                    value={newTask.title}
                    onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Category
                  </label>
                  <select
                    value={newTask.category}
                    onChange={(e) =>
                      setNewTask((p) => ({ ...p, category: e.target.value as TaskCategory }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newTask.isStudyTask}
                        onChange={(e) =>
                          setNewTask((p) => ({ ...p, isStudyTask: e.target.checked }))
                        }
                        className="rounded border-slate-300 dark:border-slate-600"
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
                        className="rounded border-slate-300 dark:border-slate-600"
                      />
                      <span>Also add to future schedule template</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      Save Task
                    </button>
                  </div>
                </div>
              </form>
            </Card>
          )}

          {/* Task List */}
          <Card className="divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
            {log.tasks.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No tasks scheduled for this date. Click &ldquo;Add Task&rdquo; to create one.
              </div>
            ) : (
              log.tasks.map((task) => {
                const isExpanded = expandedTaskId === task.id;
                const isEditing = editingTaskId === task.id && editDraft;

                return (
                  <div
                    key={task.id}
                    className={`p-3.5 sm:px-5 transition-colors ${
                      task.status === 'completed'
                        ? 'bg-emerald-500/[0.03] dark:bg-emerald-500/[0.04]'
                        : task.status === 'missed'
                        ? 'bg-rose-500/[0.03]'
                        : ''
                    }`}
                  >
                    {isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-500 mb-1">Time</label>
                          <input
                            type="time"
                            value={editDraft.time}
                            onChange={(e) =>
                              setEditDraft((d) => d && { ...d, time: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] text-slate-500 mb-1">Title</label>
                          <input
                            type="text"
                            value={editDraft.title}
                            onChange={(e) =>
                              setEditDraft((d) => d && { ...d, title: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-500 mb-1">
                            Mins
                          </label>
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
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-500 mb-1">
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
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium cursor-pointer"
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
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        {/* Left: Checkbox + Time + Title */}
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={task.status === 'completed'}
                            aria-label={`Toggle ${task.title}`}
                            onClick={() => toggleTaskQuick(selectedDate, task.id)}
                            className={`mt-0.5 sm:mt-0 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                              task.status === 'completed'
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : task.status === 'partial'
                                ? 'bg-amber-500/20 border-amber-500 text-amber-500'
                                : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                            }`}
                          >
                            {task.status === 'completed' && <Check className="w-3.5 h-3.5" />}
                            {task.status === 'partial' && (
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-mono-num font-semibold text-indigo-600 dark:text-indigo-400">
                                {formatTime12h(task.time)}
                              </span>
                              <span
                                className={`text-sm font-medium ${
                                  task.status === 'completed'
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : task.status === 'missed'
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {task.title}
                              </span>
                              <span className="text-[11px] font-mono-num px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                {formatDuration(task.durationMinutes)}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400">
                                {task.category}
                              </span>
                            </div>
                            {task.notes && !isExpanded && (
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate max-w-xl">
                                Note: {task.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right: Granular Status Pills + Actions */}
                        <div className="flex flex-wrap items-center gap-2 pl-8 md:pl-0">
                          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950/60">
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
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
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
                            title="Notes & actual duration"
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isExpanded || task.notes
                                ? 'border-indigo-500/40 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10'
                                : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditTask(task)}
                            aria-label="Edit task"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTaskFromDate(selectedDate, task.id)}
                            aria-label="Delete task"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-600 hover:border-rose-500/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expanded Notes + Actual Minutes */}
                    {isExpanded && !isEditing && (
                      <div className="mt-3 pl-8 grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/70">
                        <div className="sm:col-span-9">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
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
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Actual Minutes (optional)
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
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono-num"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </Card>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edits here apply only to {formatShortDate(selectedDate)} unless you save to the future schedule template. Past days remain preserved.
          </p>
        </>
      ) : (
        /* Daily Review View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-5">
            <Card className="p-5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
                End-of-Day Summary — {formatShortDate(selectedDate)}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="rounded-xl bg-emerald-500/10 p-3">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                    Tasks Completed
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-emerald-700 dark:text-emerald-300">
                    {stats.completedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-500/10 p-3">
                  <p className="text-[11px] text-rose-700 dark:text-rose-300 font-medium">
                    Tasks Missed
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-rose-700 dark:text-rose-300">
                    {stats.missedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-500/10 p-3">
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                    Partial Tasks
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-amber-700 dark:text-amber-300">
                    {stats.partialCount}
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-500/10 p-3">
                  <p className="text-[11px] text-indigo-700 dark:text-indigo-300 font-medium">
                    Focused Study
                  </p>
                  <p className="text-xl font-bold font-mono-num mt-0.5 text-indigo-700 dark:text-indigo-300">
                    {formatDuration(stats.focusedStudyMinutes)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    What I learned today
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Key Java concepts, DSA patterns, SQL queries, or insights..."
                    value={log.review.learnedToday}
                    onChange={(e) =>
                      updateDailyReview(selectedDate, { learnedToday: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    What I need to improve tomorrow
                  </label>
                  <textarea
                    rows={2}
                    placeholder="One concrete adjustment for tomorrow's execution..."
                    value={log.review.improveTomorrow}
                    onChange={(e) =>
                      updateDailyReview(selectedDate, { improveTomorrow: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Tomorrow&apos;s Priorities
                  </label>
                  <form onSubmit={handleAddTomorrowPriority} className="flex gap-2 mb-2.5">
                    <input
                      type="text"
                      placeholder="Add a priority for tomorrow..."
                      value={newPriorityInput}
                      onChange={(e) => setNewPriorityInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                  {log.review.tomorrowPriorities.length > 0 && (
                    <ul className="space-y-1.5">
                      {log.review.tomorrowPriorities.map((item, idx) => (
                        <li
                          key={`${item}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-sm"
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
                            className="text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <p className="mt-4 text-[11px] text-slate-400">
                Reviews save automatically as you type.
                {log.review.updatedAt
                  ? ` Last updated ${new Date(log.review.updatedAt).toLocaleTimeString()}.`
                  : ''}
              </p>
            </Card>
          </div>

          {/* Saved Reviews History */}
          <Card className="lg:col-span-4 p-5 h-fit">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Previous Daily Reviews
            </h3>
            {savedReviewDates.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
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
                          ? 'border-indigo-500 bg-indigo-500/10'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <p className="text-xs font-semibold font-mono-num text-indigo-600 dark:text-indigo-400">
                        {formatDisplayDate(dateStr)}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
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
