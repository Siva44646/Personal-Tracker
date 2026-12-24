import { AlertTriangle, CheckCircle2, RefreshCw, WifiOff } from 'lucide-react';
import React from 'react';
import { useTracker } from '../context/TrackerContext';

export const SyncStatusBadge: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { syncStatus, lastSyncedAt, syncError, syncNow } = useTracker();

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
      ? `Sync Failed: ${syncError} (click to retry)`
      : lastSyncedAt
      ? `Last synced: ${new Date(lastSyncedAt).toLocaleTimeString()} (click to sync now)`
      : 'Click to sync now';

  return (
    <button
      type="button"
      onClick={() => void syncNow()}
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
  );
};
