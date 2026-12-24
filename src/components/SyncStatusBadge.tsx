import { AlertTriangle, CheckCircle2, RefreshCw, WifiOff, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useTracker } from '../context/TrackerContext';

export const SyncStatusBadge: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { syncStatus, lastSyncedAt, syncError, syncNow } = useTracker();
  const [showErrorDetails, setShowErrorDetails] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showErrorDetails) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowErrorDetails(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showErrorDetails]);

  const label =
    syncStatus === 'synced'
      ? 'Synced'
      : syncStatus === 'syncing'
      ? 'Syncing...'
      : syncStatus === 'offline'
      ? 'Offline'
      : 'Sync Failed';

  const styleClass =
    syncStatus === 'synced'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      : syncStatus === 'syncing'
      ? 'border-white/25 bg-white/10 text-white'
      : syncStatus === 'offline'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
      : 'border-rose-500/35 bg-rose-500/15 text-rose-300';

  const title =
    syncStatus === 'error' && syncError
      ? `Sync Failed: ${syncError} (tap for details)`
      : lastSyncedAt
      ? `Last synced: ${new Date(lastSyncedAt).toLocaleTimeString()} (tap to sync now)`
      : 'Tap to sync now';

  const handleClick = () => {
    if (syncStatus === 'error') {
      setShowErrorDetails((prev) => !prev);
      return;
    }
    void syncNow();
  };

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        title={title}
        aria-label={`Cloud synchronization status: ${label}`}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer hover:brightness-110 active:scale-95 ${styleClass}`}
      >
        {syncStatus === 'synced' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
        {syncStatus === 'syncing' && (
          <RefreshCw className="w-3 h-3 shrink-0 animate-spin" />
        )}
        {syncStatus === 'offline' && <WifiOff className="w-3 h-3 shrink-0" />}
        {syncStatus === 'error' && <AlertTriangle className="w-3 h-3 shrink-0" />}
        {!compact && <span>{label}</span>}
      </button>

      {showErrorDetails && syncStatus === 'error' && (
        <div className="luxury-enter fixed sm:absolute right-3 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-rose-500/35 bg-[#09090d] p-3.5 shadow-2xl space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-rose-300 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Sync Failed</span>
            </div>
            <button
              type="button"
              onClick={() => setShowErrorDetails(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close sync error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-rose-200/90 break-words leading-relaxed">
            {syncError || 'Could not reach Supabase database.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setShowErrorDetails(false);
              void syncNow();
            }}
            className="w-full py-1.5 px-3 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry Sync</span>
          </button>
        </div>
      )}
    </div>
  );
};
