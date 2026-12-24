import {
  AlertCircle,
  Cloud,
  Download,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import type { TaskCategory } from '../types/tracker';
import { formatDuration, formatTime12h } from '../utils/date';
import { SyncStatusBadge } from './SyncStatusBadge';
import { Card } from './ui/Cards';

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

export const SettingsView: React.FC = () => {
  const {
    state,
    user,
    displayUsername,
    updateUsername,
    lastSyncedAt,
    syncError,
    syncNow,
    signOut,
    updateSettings,
    addScheduleTemplate,
    updateScheduleTemplate,
    deleteScheduleTemplate,
    syncTemplatesToToday,
    exportBackup,
    importBackup,
    resetAllData,
  } = useTracker();

  const [newPriority, setNewPriority] = useState('');
  const [newTpl, setNewTpl] = useState({
    time: '18:30',
    title: '',
    durationMinutes: 30,
    category: 'Python' as TaskCategory,
    isStudyTask: true,
  });

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddPriority = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPriority.trim();
    if (!trimmed) return;
    updateSettings({
      dailyPriorities: [...state.settings.dailyPriorities, trimmed],
    });
    setNewPriority('');
  };

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTpl.title.trim()) return;
    addScheduleTemplate({
      time: newTpl.time,
      title: newTpl.title.trim(),
      durationMinutes: Number(newTpl.durationMinutes) || 0,
      category: newTpl.category,
      isStudyTask: newTpl.isStudyTask,
      active: true,
    });
    setNewTpl({
      time: '18:30',
      title: '',
      durationMinutes: 30,
      category: 'Python',
      isStudyTask: true,
    });
    setStatusMessage({
      type: 'success',
      text: 'Task added to future daily schedule template.',
    });
  };

  const handleDownloadBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ascend90-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'success', text: 'Backup exported as JSON.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackup(text);
      setStatusMessage({
        type: 'success',
        text: 'Backup restored successfully. All trackers updated.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Failed to import backup: invalid JSON format.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleResetConfirm = () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') return;
    resetAllData();
    setShowResetConfirm(false);
    setResetConfirmText('');
    setStatusMessage({
      type: 'success',
      text: 'All data has been reset to defaults.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Settings &amp; Schedule Customizer
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Personalize your journey dates, daily schedule template, priorities, and backups
        </p>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Account & Cloud Synchronization */}
      {user && (
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <Cloud className="w-4 h-4 text-white" />
              <h2 className="text-base font-semibold text-white">
                Cloud Account &amp; Synchronization
              </h2>
              <SyncStatusBadge />
            </div>
            <p className="text-xs text-zinc-300">
              Signed in as <strong className="text-white">{displayUsername}</strong>{' '}
              <span className="text-zinc-500">({user.email})</span>
            </p>
            <p className="text-[11px] text-zinc-500 font-mono-num">
              User ID: {user.id}
              {lastSyncedAt
                ? ` · Last synced ${new Date(lastSyncedAt).toLocaleTimeString()}`
                : ''}
            </p>
            {syncError && (
              <p className="text-xs text-rose-400">Sync error: {syncError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void syncNow()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.1] text-white text-xs font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Now</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </Card>
      )}

      {/* Journey & Priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Journey Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Username (Welcome Greeting)
              </label>
              <input
                type="text"
                value={state.settings.userName}
                onChange={(e) => updateUsername(e.target.value)}
                placeholder="e.g., Siva"
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Journey Start Date
              </label>
              <input
                type="date"
                value={state.settings.startDate}
                onChange={(e) =>
                  e.target.value && updateSettings({ startDate: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Target Duration (Days)
              </label>
              <input
                type="number"
                min={7}
                max={365}
                value={state.settings.targetDays}
                onChange={(e) =>
                  updateSettings({
                    targetDays: Math.max(1, Number(e.target.value) || 90),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Extend or shorten freely; past records are preserved.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Streak Threshold (%)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={state.settings.streakThresholdPercent}
                onChange={(e) =>
                  updateSettings({
                    streakThresholdPercent: Math.min(
                      100,
                      Math.max(10, Number(e.target.value) || 50)
                    ),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Minimum daily completion % to keep streak alive.
              </p>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Daily Non-Negotiable Priorities
          </h2>
          <p className="text-xs text-zinc-400">
            Displayed on your Dashboard to anchor every morning
          </p>

          <form onSubmit={handleAddPriority} className="flex gap-2">
            <input
              type="text"
              placeholder="Add a daily priority..."
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
            />
            <button
              type="submit"
              className="luxury-btn-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Add
            </button>
          </form>

          <div className="space-y-2">
            {state.settings.dailyPriorities.map((prio, idx) => (
              <div
                key={`${prio}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07] text-sm text-zinc-200"
              >
                <span>{prio}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({
                      dailyPriorities: state.settings.dailyPriorities.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Daily Schedule Template Editor */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Dynamic Daily Schedule Template ({state.scheduleTemplates.length} blocks)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Changes apply automatically to future unlogged days without altering historical progress.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              syncTemplatesToToday();
              setStatusMessage({
                type: 'success',
                text: "Synced template changes to today's pending tasks (completed tasks untouched).",
              });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.2] bg-white/[0.05] text-white hover:bg-white/[0.1] text-xs font-medium cursor-pointer self-start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync to Today&apos;s Pending Tasks</span>
          </button>
        </div>

        <form
          onSubmit={handleAddTemplate}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08]"
        >
          <div className="sm:col-span-2">
            <input
              type="time"
              required
              value={newTpl.time}
              onChange={(e) => setNewTpl((t) => ({ ...t, time: e.target.value }))}
              className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.12] bg-black text-white text-xs"
            />
          </div>
          <div className="sm:col-span-4">
            <input
              type="text"
              required
              placeholder="New daily block title..."
              value={newTpl.title}
              onChange={(e) => setNewTpl((t) => ({ ...t, title: e.target.value }))}
              className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.12] bg-black text-white text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <input
              type="number"
              min={0}
              placeholder="Mins"
              value={newTpl.durationMinutes}
              onChange={(e) =>
                setNewTpl((t) => ({ ...t, durationMinutes: Number(e.target.value) }))
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.12] bg-black text-white text-xs font-mono-num"
            />
          </div>
          <div className="sm:col-span-2">
            <select
              value={newTpl.category}
              onChange={(e) =>
                setNewTpl((t) => ({ ...t, category: e.target.value as TaskCategory }))
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-white/[0.12] bg-black text-white text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <button
              type="submit"
              className="luxury-btn-white w-full inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </form>

        <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
          {state.scheduleTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className={`p-3 sm:px-4 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center ${
                tpl.active ? '' : 'opacity-45'
              }`}
            >
              <div className="sm:col-span-2">
                <input
                  type="time"
                  value={tpl.time}
                  onChange={(e) =>
                    updateScheduleTemplate(tpl.id, { time: e.target.value })
                  }
                  aria-label={`Time for ${tpl.title}`}
                  className="w-full px-2 py-1 rounded-lg border border-white/[0.12] bg-black text-white text-xs font-mono-num"
                />
                <span className="text-[10px] text-zinc-500 font-mono-num">
                  {formatTime12h(tpl.time)}
                </span>
              </div>

              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={tpl.title}
                  onChange={(e) =>
                    updateScheduleTemplate(tpl.id, { title: e.target.value })
                  }
                  className="w-full px-2.5 py-1 rounded-lg border border-white/[0.12] bg-black text-white text-xs font-medium"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={tpl.durationMinutes}
                  onChange={(e) =>
                    updateScheduleTemplate(tpl.id, {
                      durationMinutes: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-16 px-2 py-1 rounded-lg border border-white/[0.12] bg-black text-white text-xs font-mono-num"
                />
                <span className="text-[11px] text-zinc-400">
                  {formatDuration(tpl.durationMinutes)}
                </span>
              </div>

              <div className="sm:col-span-2">
                <select
                  value={tpl.category}
                  onChange={(e) =>
                    updateScheduleTemplate(tpl.id, {
                      category: e.target.value as TaskCategory,
                    })
                  }
                  className="w-full px-2 py-1 rounded-lg border border-white/[0.12] bg-black text-white text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 flex items-center justify-end gap-2">
                <label className="inline-flex items-center gap-1 text-[11px] text-zinc-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tpl.active}
                    onChange={(e) =>
                      updateScheduleTemplate(tpl.id, { active: e.target.checked })
                    }
                    className="accent-white"
                  />
                  <span>Active</span>
                </label>
                <button
                  type="button"
                  onClick={() => deleteScheduleTemplate(tpl.id)}
                  aria-label={`Delete ${tpl.title}`}
                  className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Backup & Reset */}
      <Card className="p-5 space-y-4">
        <h2 className="text-base font-semibold text-white">
          Backup, Restore &amp; Reset
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.1] text-white text-xs font-medium cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setShowResetConfirm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-xs font-medium cursor-pointer ml-auto"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset All Data</span>
          </button>
        </div>

        {showResetConfirm && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Confirm full reset — this will erase all daily logs, reviews, DSA problems, fitness logs, and applications.
                </p>
                <p className="mt-0.5">
                  Export a JSON backup first if you want to keep a copy. Type <strong>RESET</strong> below to confirm.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Type RESET"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-rose-500/40 bg-black text-white text-xs font-mono-num"
              />
              <button
                type="button"
                disabled={resetConfirmText.trim().toUpperCase() !== 'RESET'}
                onClick={handleResetConfirm}
                className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  setResetConfirmText('');
                }}
                className="px-3 py-1.5 rounded-lg border border-white/[0.14] text-zinc-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
