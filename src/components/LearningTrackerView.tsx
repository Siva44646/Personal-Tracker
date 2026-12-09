import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  Edit3,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import type { TopicStatus } from '../types/tracker';
import { getJourneyDayInfo } from '../utils/date';
import { calculateSubjectProgress } from '../utils/trackerEngine';
import { Card, ProgressBar } from './ui/Cards';

const TOPIC_STATUSES: TopicStatus[] = ['Not Started', 'In Progress', 'Completed'];

export const LearningTrackerView: React.FC = () => {
  const {
    state,
    todayStr,
    setTopicStatus,
    updateTopic,
    addCustomTopic,
    deleteTopic,
    addSubject,
    addPhase,
    updatePhase,
    deletePhase,
  } = useTracker();

  const [viewMode, setViewMode] = useState<'subjects' | 'roadmap'>('subjects');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    state.subjects[0]?.id ?? 'java'
  );
  const [statusFilter, setStatusFilter] = useState<'All' | TopicStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicPhaseId, setNewTopicPhaseId] = useState('');
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicTitle, setEditingTopicTitle] = useState('');
  const [expandedTopicNoteId, setExpandedTopicNoteId] = useState<string | null>(null);

  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({
    name: '',
    color: '#8b5cf6',
    description: '',
  });

  // Phase editor state
  const [editingPhaseId, setEditingPhaseId] = useState<string | null>(null);
  const [showAddPhase, setShowAddPhase] = useState(false);
  const [newPhase, setNewPhase] = useState({
    name: 'Phase 4',
    title: '',
    startDay: 91,
    endDay: 120,
    description: '',
    goalsText: '',
  });

  const progressList = calculateSubjectProgress(state.subjects);
  const activeSubject =
    state.subjects.find((s) => s.id === selectedSubjectId) ?? state.subjects[0];
  const activeProgress = progressList.find((p) => p.id === activeSubject?.id);

  const totalTopicsAll = progressList.reduce((acc, s) => acc + s.totalTopics, 0);
  const completedTopicsAll = progressList.reduce(
    (acc, s) => acc + s.completedTopics,
    0
  );
  const inProgressAll = progressList.reduce((acc, s) => acc + s.inProgressTopics, 0);
  const overallLearningPercent =
    totalTopicsAll > 0
      ? Math.round(((completedTopicsAll + inProgressAll * 0.5) / totalTopicsAll) * 100)
      : 0;

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    todayStr
  );

  const filteredTopics = (activeSubject?.topics ?? []).filter((topic) => {
    const matchesStatus = statusFilter === 'All' || topic.status === statusFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      topic.title.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !newTopicTitle.trim()) return;
    addCustomTopic(
      activeSubject.id,
      newTopicTitle.trim(),
      newTopicPhaseId || undefined
    );
    setNewTopicTitle('');
    setNewTopicPhaseId('');
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.name.trim()) return;
    addSubject({
      name: newSubject.name.trim(),
      color: newSubject.color,
      description: newSubject.description.trim() || 'Custom learning track',
    });
    setNewSubject({ name: '', color: '#8b5cf6', description: '' });
    setShowAddSubject(false);
  };

  const handleAddPhase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhase.title.trim()) return;
    addPhase({
      name: newPhase.name.trim() || 'Phase',
      title: newPhase.title.trim(),
      startDay: Number(newPhase.startDay) || 1,
      endDay: Number(newPhase.endDay) || 30,
      description: newPhase.description.trim(),
      goals: newPhase.goalsText
        .split('\n')
        .map((g) => g.trim())
        .filter(Boolean),
    });
    setShowAddPhase(false);
    setNewPhase({
      name: `Phase ${state.phases.length + 2}`,
      title: '',
      startDay: (state.phases[state.phases.length - 1]?.endDay ?? 90) + 1,
      endDay: (state.phases[state.phases.length - 1]?.endDay ?? 90) + 30,
      description: '',
      goalsText: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Learning Tracker &amp; Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track topic mastery across core IT subjects and customize your {journey.targetDays}-day phases
          </p>
        </div>

        <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-800/80 self-start">
          <button
            type="button"
            onClick={() => setViewMode('subjects')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
              viewMode === 'subjects'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Subjects ({state.subjects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('roadmap')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
              viewMode === 'roadmap'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Phases ({state.phases.length})</span>
          </button>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Overall Syllabus Mastery
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 font-mono-num">
              {completedTopicsAll} completed · {inProgressAll} in progress · {totalTopicsAll} total topics
            </p>
          </div>
          <span className="text-2xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400">
            {overallLearningPercent}%
          </span>
        </div>
        <ProgressBar percent={overallLearningPercent} heightClass="h-2.5" />
      </Card>

      {viewMode === 'subjects' ? (
        <>
          {/* Subject Selector Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {progressList.map((sub) => {
              const active = sub.id === activeSubject?.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-white dark:bg-slate-900 ring-2 ring-indigo-500/20 shadow-xs'
                      : 'border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: sub.color }}
                    />
                    <span className="text-xs font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                      {sub.percent}%
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {sub.name}
                  </p>
                  <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                    {sub.completedTopics}/{sub.totalTopics} done
                  </p>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAddSubject((v) => !v)}
              className="flex flex-col items-center justify-center p-3.5 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-indigo-500 hover:text-indigo-500 transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span className="mt-1 text-xs font-medium">New Subject</span>
            </button>
          </div>

          {showAddSubject && (
            <Card className="p-4 border-indigo-500/40">
              <form
                onSubmit={handleAddSubject}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., System Design"
                    value={newSubject.name}
                    onChange={(e) =>
                      setNewSubject((s) => ({ ...s, name: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    placeholder="Short focus description"
                    value={newSubject.description}
                    onChange={(e) =>
                      setNewSubject((s) => ({ ...s, description: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Color
                  </label>
                  <input
                    type="color"
                    value={newSubject.color}
                    onChange={(e) =>
                      setNewSubject((s) => ({ ...s, color: e.target.value }))
                    }
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  />
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium cursor-pointer"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddSubject(false)}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </Card>
          )}

          {/* Active Subject Workspace */}
          {activeSubject && activeProgress && (
            <Card className="p-5 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: activeSubject.color }}
                    />
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {activeSubject.name}
                    </h2>
                    <span className="text-xs font-mono-num px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {activeProgress.percent}% complete
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {activeSubject.description}
                  </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter topics..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'All' | TopicStatus)
                    }
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    <option value="All">All Statuses</option>
                    {TOPIC_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <ProgressBar
                percent={activeProgress.percent}
                colorHex={activeSubject.color}
                heightClass="h-2"
              />

              {/* Add Custom Topic */}
              <form onSubmit={handleAddTopic} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder={`Add a custom ${activeSubject.name} topic...`}
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <select
                  value={newTopicPhaseId}
                  onChange={(e) => setNewTopicPhaseId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option value="">Any Phase</option>
                  {state.phases.map((ph) => (
                    <option key={ph.id} value={ph.id}>
                      {ph.name}: {ph.title}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Topic</span>
                </button>
              </form>

              {/* Topic List */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200/70 dark:border-slate-800/70 rounded-xl overflow-hidden">
                {filteredTopics.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No topics match the current filter.
                  </div>
                ) : (
                  filteredTopics.map((topic) => {
                    const isEditing = editingTopicId === topic.id;
                    const showNotes = expandedTopicNoteId === topic.id;
                    return (
                      <div key={topic.id} className="p-3.5 sm:px-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {topic.status === 'Completed' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : topic.status === 'In Progress' ? (
                              <Clock3 className="w-4 h-4 text-amber-500 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                            )}

                            {isEditing ? (
                              <div className="flex items-center gap-2 flex-1">
                                <input
                                  type="text"
                                  value={editingTopicTitle}
                                  onChange={(e) => setEditingTopicTitle(e.target.value)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingTopicTitle.trim()) {
                                      updateTopic(activeSubject.id, topic.id, {
                                        title: editingTopicTitle.trim(),
                                      });
                                    }
                                    setEditingTopicId(null);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs cursor-pointer"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-medium ${
                                    topic.status === 'Completed'
                                      ? 'text-slate-500 dark:text-slate-400 line-through'
                                      : 'text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  {topic.title}
                                </p>
                                {topic.notes && !showNotes && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-md">
                                    {topic.notes}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pl-7 sm:pl-0">
                            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950/60">
                              {TOPIC_STATUSES.map((st) => {
                                const active = topic.status === st;
                                const style =
                                  st === 'Completed'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                                    : st === 'In Progress'
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700';
                                return (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() =>
                                      setTopicStatus(activeSubject.id, topic.id, st)
                                    }
                                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-all ${
                                      active
                                        ? `${style} border`
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                    }`}
                                  >
                                    {st}
                                  </button>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTopicNoteId(showNotes ? null : topic.id)
                              }
                              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 hover:text-indigo-500 cursor-pointer"
                            >
                              Notes
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTopicId(topic.id);
                                setEditingTopicTitle(topic.title);
                              }}
                              aria-label="Edit topic"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-indigo-500 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTopic(activeSubject.id, topic.id)}
                              aria-label="Delete topic"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {showNotes && (
                          <div className="mt-2.5 pl-7">
                            <input
                              type="text"
                              placeholder="Resources, key takeaways, or practice links..."
                              value={topic.notes}
                              onChange={(e) =>
                                updateTopic(activeSubject.id, topic.id, {
                                  notes: e.target.value,
                                })
                              }
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          )}
        </>
      ) : (
        /* Dynamic Phases & Roadmap Editor */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Modify phase ranges, titles, and goals dynamically. Changing phases never deletes your historical logs.
            </p>
            <button
              type="button"
              onClick={() => setShowAddPhase((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Phase</span>
            </button>
          </div>

          {showAddPhase && (
            <Card className="p-5 border-indigo-500/40">
              <form onSubmit={handleAddPhase} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Label
                  </label>
                  <input
                    type="text"
                    required
                    value={newPhase.name}
                    onChange={(e) => setNewPhase((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., System Design & Interviews"
                    value={newPhase.title}
                    onChange={(e) => setNewPhase((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Start Day
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPhase.startDay}
                    onChange={(e) =>
                      setNewPhase((p) => ({ ...p, startDay: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    End Day
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPhase.endDay}
                    onChange={(e) =>
                      setNewPhase((p) => ({ ...p, endDay: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-12">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={newPhase.description}
                    onChange={(e) =>
                      setNewPhase((p) => ({ ...p, description: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-12">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Goals (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={newPhase.goalsText}
                    onChange={(e) =>
                      setNewPhase((p) => ({ ...p, goalsText: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div className="sm:col-span-12 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPhase(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium cursor-pointer"
                  >
                    Save Phase
                  </button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-4">
            {state.phases.map((phase) => {
              const isEditing = editingPhaseId === phase.id;
              const isCurrent =
                !journey.isBeforeStart &&
                journey.currentDay >= phase.startDay &&
                journey.currentDay <= phase.endDay;

              return (
                <Card
                  key={phase.id}
                  className={`p-5 ${
                    isCurrent ? 'border-indigo-500/60 ring-1 ring-indigo-500/20' : ''
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Phase Label
                          </label>
                          <input
                            type="text"
                            value={phase.name}
                            onChange={(e) =>
                              updatePhase(phase.id, { name: e.target.value })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={phase.title}
                            onChange={(e) =>
                              updatePhase(phase.id, { title: e.target.value })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Start Day
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={phase.startDay}
                            onChange={(e) =>
                              updatePhase(phase.id, { startDay: Number(e.target.value) })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] text-slate-500 mb-1">
                            End Day
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={phase.endDay}
                            onChange={(e) =>
                              updatePhase(phase.id, { endDay: Number(e.target.value) })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Description
                        </label>
                        <input
                          type="text"
                          value={phase.description}
                          onChange={(e) =>
                            updatePhase(phase.id, { description: e.target.value })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Goals (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={phase.goals.join('\n')}
                          onChange={(e) =>
                            updatePhase(phase.id, {
                              goals: e.target.value.split('\n'),
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingPhaseId(null)}
                          className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium cursor-pointer"
                        >
                          Done Editing
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            {phase.name}
                          </span>
                          <span className="text-xs font-mono-num px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                            Days {phase.startDay}–{phase.endDay}
                          </span>
                          {isCurrent && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                              Active Now
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                          {phase.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          {phase.description}
                        </p>
                        {phase.goals.filter(Boolean).length > 0 && (
                          <ul className="mt-3 space-y-1">
                            {phase.goals.filter(Boolean).map((goal, idx) => (
                              <li
                                key={`${goal}-${idx}`}
                                className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2"
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                                <span>{goal}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingPhaseId(phase.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {state.phases.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deletePhase(phase.id)}
                            aria-label="Delete phase"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
