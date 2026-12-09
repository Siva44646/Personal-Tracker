import {
  Award,
  Code2,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import type { DsaDifficulty, DsaProblem, DsaSolveMode } from '../types/tracker';
import { formatShortDate } from '../utils/date';
import { calculateDsaStats } from '../utils/trackerEngine';
import { Card, ProgressBar, StatCard } from './ui/Cards';

const DIFFICULTIES: DsaDifficulty[] = ['Easy', 'Medium', 'Hard'];
const SOLVE_MODES: DsaSolveMode[] = ['Independent', 'Needed Hints'];

export const DsaTrackerView: React.FC = () => {
  const { state, todayStr, addDsaProblem, updateDsaProblem, deleteDsaProblem } =
    useTracker();

  const dsaSubject = state.subjects.find((s) => s.id === 'dsa');
  const dsaTopics = dsaSubject?.topics.map((t) => t.title) ?? [
    'Arrays',
    'Strings',
    'HashMap and HashSet',
    'Two pointers',
    'Sliding window',
    'Linked lists',
    'Stacks and queues',
    'Recursion',
    'Basic trees',
  ];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    topic: dsaTopics[0] ?? 'Arrays',
    difficulty: 'Easy' as DsaDifficulty,
    link: '',
    solveMode: 'Independent' as DsaSolveMode,
    notes: '',
    solvedDate: todayStr,
  });

  const [search, setSearch] = useState('');
  const [filterTopic, setFilterTopic] = useState('All');
  const [filterDifficulty, setFilterDifficulty] = useState<'All' | DsaDifficulty>('All');
  const [filterMode, setFilterMode] = useState<'All' | DsaSolveMode>('All');

  const stats = calculateDsaStats(state.dsaProblems);

  const resetForm = () => {
    setForm({
      name: '',
      topic: dsaTopics[0] ?? 'Arrays',
      difficulty: 'Easy',
      link: '',
      solveMode: 'Independent',
      notes: '',
      solvedDate: todayStr,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateDsaProblem(editingId, {
        ...form,
        name: form.name.trim(),
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
    } else {
      addDsaProblem({
        ...form,
        name: form.name.trim(),
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
    }
    resetForm();
  };

  const startEdit = (problem: DsaProblem) => {
    setForm({
      name: problem.name,
      topic: problem.topic,
      difficulty: problem.difficulty,
      link: problem.link,
      solveMode: problem.solveMode,
      notes: problem.notes,
      solvedDate: problem.solvedDate,
    });
    setEditingId(problem.id);
    setShowForm(true);
  };

  const filtered = state.dsaProblems.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      p.notes.toLowerCase().includes(search.trim().toLowerCase());
    const matchesTopic = filterTopic === 'All' || p.topic === filterTopic;
    const matchesDiff =
      filterDifficulty === 'All' || p.difficulty === filterDifficulty;
    const matchesMode = filterMode === 'All' || p.solveMode === filterMode;
    return matchesSearch && matchesTopic && matchesDiff && matchesMode;
  });

  const allUsedTopics = Array.from(
    new Set([...dsaTopics, ...state.dsaProblems.map((p) => p.topic)])
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            DSA Problem Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Log every problem solved, track independence rate, and review topic performance
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer self-start"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Close Form' : 'Log Problem'}</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Problems Solved"
          value={stats.totalSolved}
          subtext={`${stats.byDifficulty.Easy}E · ${stats.byDifficulty.Medium}M · ${stats.byDifficulty.Hard}H`}
          icon={<Code2 className="w-5 h-5" />}
          accentClass="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          label="Independent Solve Rate"
          value={`${stats.independentPercent}%`}
          subtext={`${stats.independentCount} solo · ${stats.hintsCount} with hints`}
          icon={<Sparkles className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="Medium & Hard Solved"
          value={stats.byDifficulty.Medium + stats.byDifficulty.Hard}
          subtext={`${stats.byDifficulty.Medium} Medium · ${stats.byDifficulty.Hard} Hard`}
          icon={<Award className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
        <StatCard
          label="Topics Practiced"
          value={stats.byTopic.length}
          subtext={
            stats.byTopic[0]
              ? `Top: ${stats.byTopic[0].topic} (${stats.byTopic[0].total})`
              : 'No topics logged yet'
          }
          icon={<Code2 className="w-5 h-5" />}
          accentClass="bg-sky-500/10 text-sky-600 dark:text-sky-400"
        />
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card className="p-5 border-indigo-500/40">
          <h2 className="text-base font-semibold mb-4">
            {editingId ? 'Edit DSA Problem' : 'Add Solved DSA Problem'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Problem Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Two Sum / Longest Substring Without Repeating Characters"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Topic
              </label>
              <select
                value={form.topic}
                onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                {allUsedTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm((f) => ({ ...f, difficulty: e.target.value as DsaDifficulty }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Problem Link (optional)
              </label>
              <input
                type="url"
                placeholder="https://leetcode.com/problems/..."
                value={form.link}
                onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Solve Status
              </label>
              <select
                value={form.solveMode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, solveMode: e.target.value as DsaSolveMode }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                {SOLVE_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Solving Date
              </label>
              <input
                type="date"
                required
                value={form.solvedDate}
                onChange={(e) => setForm((f) => ({ ...f, solvedDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-num"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Solution Notes (approach, pattern, time &amp; space complexity)
              </label>
              <textarea
                rows={2}
                placeholder="e.g., Used HashMap for O(n) lookup, O(n) space. Edge case: duplicate elements."
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="sm:col-span-12 flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
              >
                {editingId ? 'Update Problem' : 'Save Problem'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Topic-wise Performance + Problem Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-5 h-fit">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Topic-Wise Performance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Volume and independent solve accuracy by pattern
          </p>

          {stats.byTopic.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Log your first DSA problem to see topic-wise performance.
            </p>
          ) : (
            <div className="space-y-3.5">
              {stats.byTopic.map((item) => {
                const indepPct = Math.round((item.independent / item.total) * 100);
                return (
                  <div key={item.topic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {item.topic}
                      </span>
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        {item.total} ({indepPct}% solo)
                      </span>
                    </div>
                    <ProgressBar
                      percent={indepPct}
                      colorClass="bg-indigo-500"
                      heightClass="h-1.5"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-8 p-5 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search problem or notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
            <select
              value={filterTopic}
              onChange={(e) => setFilterTopic(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="All">All Topics</option>
              {allUsedTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={filterDifficulty}
              onChange={(e) =>
                setFilterDifficulty(e.target.value as 'All' | DsaDifficulty)
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="All">All Difficulties</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={filterMode}
              onChange={(e) =>
                setFilterMode(e.target.value as 'All' | DsaSolveMode)
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="All">All Solve Modes</option>
              {SOLVE_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Problem List */}
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {state.dsaProblems.length === 0
                ? 'No DSA problems logged yet. Click "Log Problem" to add your first solved problem.'
                : 'No problems match the current filters.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((p) => {
                const diffBadge =
                  p.difficulty === 'Easy'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : p.difficulty === 'Medium'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300';

                return (
                  <div key={p.id} className="py-3.5 flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {p.name}
                          </h3>
                          {p.link && (
                            <a
                              href={p.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-500 hover:text-indigo-600 inline-flex items-center gap-0.5 text-xs"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className={`px-2 py-0.5 rounded-md font-medium ${diffBadge}`}>
                            {p.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {p.topic}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-medium ${
                              p.solveMode === 'Independent'
                                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                                : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {p.solveMode}
                          </span>
                          <span className="font-mono-num text-slate-400">
                            {formatShortDate(p.solvedDate)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          aria-label="Edit problem"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-indigo-500 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDsaProblem(p.id)}
                          aria-label="Delete problem"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {p.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-3 py-2">
                        {p.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
