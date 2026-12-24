import {
  AlertTriangle,
  Check,
  Cloud,
  LogOut,
  Pencil,
  RefreshCw,
  Settings,
  UserCircle2,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useTracker } from '../context/TrackerContext';

export const AccountMenu: React.FC<{ showEmail?: boolean }> = ({
  showEmail = false,
}) => {
  const {
    user,
    displayUsername,
    updateUsername,
    syncStatus,
    syncError,
    lastSyncedAt,
    syncNow,
    signOut,
    setActiveTab,
  } = useTracker();
  const [open, setOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(displayUsername);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        setEditingName(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  useEffect(() => {
    const handlePopState = () => {
      setOpen(false);
      setEditingName(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (!user) return null;

  const dotColor =
    syncStatus === 'synced'
      ? 'bg-emerald-400'
      : syncStatus === 'syncing'
      ? 'bg-white animate-pulse'
      : syncStatus === 'offline'
      ? 'bg-amber-400'
      : 'bg-rose-500';

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    updateUsername(draftName.trim());
    setEditingName(false);
  };

  return (
    <div ref={menuRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => {
          setDraftName(displayUsername);
          setEditingName(false);
          setOpen((v) => !v);
        }}
        aria-label="Profile and account menu"
        title={`${displayUsername} (${user.email ?? 'Account'})`}
        className="relative inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.09] px-2.5 py-1.5 text-xs font-medium text-white transition-all cursor-pointer active:scale-95"
      >
        <UserCircle2 className="w-4 h-4 text-zinc-200 shrink-0" />
        {showEmail && (
          <span className="max-w-[140px] truncate text-zinc-200">
            {displayUsername}
          </span>
        )}
        <span
          className={`w-2 h-2 rounded-full ${dotColor} ring-2 ring-black`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="luxury-enter fixed sm:absolute right-3 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[min(20.5rem,calc(100vw-1.5rem))] rounded-2xl border border-white/[0.14] bg-[#09090d]/98 backdrop-blur-xl p-4 shadow-2xl space-y-3">
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                Profile &amp; Cloud Account
              </p>

              {editingName ? (
                <form onSubmit={handleSaveName} className="mt-1.5 flex items-center gap-1.5">
                  <input
                    type="text"
                    autoFocus
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Enter username"
                    className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-white/[0.2] bg-black text-white text-xs focus:outline-none focus:border-white/45"
                  />
                  <button
                    type="submit"
                    aria-label="Save username"
                    className="p-1.5 rounded-lg bg-white text-black hover:bg-zinc-200 cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-white truncate">
                    {displayUsername}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(displayUsername);
                      setEditingName(true);
                    }}
                    title="Edit username"
                    aria-label="Edit username"
                    className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.08] cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
              )}

              <p className="mt-0.5 text-[11px] text-zinc-400 truncate">
                {user.email}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-500 font-mono-num truncate">
                ID: {user.id.slice(0, 8)}...
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              aria-label="Close account menu"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-zinc-400">
                <Cloud className="w-3.5 h-3.5" />
                <span>Sync Status</span>
              </span>
              <span
                className={
                  syncStatus === 'synced'
                    ? 'text-emerald-300 font-medium'
                    : syncStatus === 'syncing'
                    ? 'text-white font-medium'
                    : syncStatus === 'offline'
                    ? 'text-amber-300 font-medium'
                    : 'text-rose-300 font-semibold'
                }
              >
                {syncStatus === 'synced'
                  ? 'Synced'
                  : syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'offline'
                  ? 'Offline'
                  : 'Sync Failed'}
              </span>
            </div>
            {lastSyncedAt && (
              <p className="text-[10px] text-zinc-500 font-mono-num">
                Last synced: {new Date(lastSyncedAt).toLocaleTimeString()}
              </p>
            )}
            {syncStatus === 'error' && syncError && (
              <div className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 p-2 text-[11px] text-rose-200 break-words">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>{syncError}</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                void syncNow();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Now</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setActiveTab('settings');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-white cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Profile &amp; Account Settings</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                void signOut();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
