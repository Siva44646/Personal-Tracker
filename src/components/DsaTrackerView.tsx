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
          <h1 className="text-2xl font-bold tracking-tight text-white">
            DSA Problem Tracker (Python)
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Solve 1 Python DSA problem daily, track independence rate, and review topic performance
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
          className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer self-start"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Close Form' : 'Log Problem'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Total Problems Solved"
          value={stats.totalSolved}
          subtext={`${stats.byDifficulty.Easy}E · ${stats.byDifficulty.Medium}M · ${stats.byDifficulty.Hard}H`}
          icon={<Code2 className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label="Independent Solve Rate"
          value={`${stats.independentPercent}%`}
          subtext={`${stats.independentCount} solo · ${stats.hintsCount} with hints`}
          icon={<Sparkles className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="Medium & Hard Solved"
          value={stats.byDifficulty.Medium + stats.byDifficulty.Hard}
          subtext={`${stats.byDifficulty.Medium} Medium · ${stats.byDifficulty.Hard} Hard`}
          icon={<Award className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-4"
          label="Topics Practiced"
          value={stats.byTopic.length}
          subtext={
            stats.byTopic[0]
              ? `Top: ${stats.byTopic[0].topic} (${stats.byTopic[0].total})`
              : 'No topics logged yet'
          }
          icon={<Code2 className="w-5 h-5" />}
        />
      </div>

      {showForm && (
        <Card className="p-5 border-white/25 luxury-enter">
          <h2 className="text-base font-semibold text-white mb-4">
            {editingId ? 'Edit DSA Problem' : 'Add Solved DSA Problem'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Problem Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Two Sum / Longest Substring Without Repeating Characters"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Topic
              </label>
              <select
                value={form.topic}
                onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              >
                {allUsedTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm((f) => ({ ...f, difficulty: e.target.value as DsaDifficulty }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Problem Link (optional)
              </label>
              <input
                type="url"
                placeholder="https://leetcode.com/problems/..."
                value={form.link}
                onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Solve Status
              </label>
              <select
                value={form.solveMode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, solveMode: e.target.value as DsaSolveMode }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              >
                {SOLVE_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Solving Date
              </label>
              <input
                type="date"
                required
                value={form.solvedDate}
                onChange={(e) => setForm((f) => ({ ...f, solvedDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Solution Notes (approach, pattern, time &amp; space complexity)
              </label>
              <textarea
                rows={2}
                placeholder="e.g., Used HashMap for O(n) lookup, O(n) space. Edge case: duplicate elements."
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-12 flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-2 rounded-xl border border-white/[0.12] text-zinc-300 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="luxury-btn-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {editingId ? 'Update Problem' : 'Save Problem'}
              </button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-5 h-fit">
          <h2 className="text-base font-semibold text-white mb-1">
            Topic-Wise Performance
          </h2>
          <p className="text-xs text-zinc-400 mb-4">
            Volume and independent solve accuracy by pattern
          </p>

          {stats.byTopic.length === 0 ? (
            <p className="text-xs text-zinc-400">
              Log your first DSA problem to see topic-wise performance.
            </p>
          ) : (
            <div className="space-y-3.5">
              {stats.byTopic.map((item) => {
                const indepPct = Math.round((item.independent / item.total) * 100);
                return (
                  <div key={item.topic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-200 truncate">
                        {item.topic}
                      </span>
                      <span className="font-mono-num text-zinc-400">
                        {item.total} ({indepPct}% solo)
                      </span>
                    </div>
                    <ProgressBar
                      percent={indepPct}
                      colorClass="bg-white"
                      heightClass="h-1.5"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search problem or notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
              />
            </div>
            <select
              value={filterTopic}
              onChange={(e) => setFilterTopic(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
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
              className="px-3 py-1.5 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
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
              className="px-3 py-1.5 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
            >
              <option value="All">All Solve Modes</option>
              {SOLVE_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-400">
              {state.dsaProblems.length === 0
                ? 'No DSA problems logged yet. Click "Log Problem" to add your first solved problem.'
                : 'No problems match the current filters.'}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {filtered.map((p) => {
                const diffBadge =
                  p.difficulty === 'Easy'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                    : p.difficulty === 'Medium'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/25';

                return (
                  <div key={p.id} className="py-3.5 flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">{p.name}</h3>
                          {p.link && (
                            <a
                              href={p.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-zinc-300 hover:text-white inline-flex items-center gap-0.5 text-xs"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className={`px-2 py-0.5 rounded-md font-medium ${diffBadge}`}>
                            {p.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-200">
                            {p.topic}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-medium ${
                              p.solveMode === 'Independent'
                                ? 'bg-white text-black font-semibold'
                                : 'bg-white/[0.06] text-zinc-300'
                            }`}
                          >
                            {p.solveMode}
                          </span>
                          <span className="font-mono-num text-zinc-500">
                            {formatShortDate(p.solvedDate)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          aria-label="Edit problem"
                          className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDsaProblem(p.id)}
                          aria-label="Delete problem"
                          className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {p.notes && (
                      <p className="text-xs text-zinc-300 bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2">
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
