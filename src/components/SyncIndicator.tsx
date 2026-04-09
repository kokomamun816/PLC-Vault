import React from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../AppContext';

export const SyncIndicator: React.FC = () => {
  const { isOnline, isSyncing, lastSyncedAt } = useApp();

  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest border-l border-white/10">
      <div className="flex items-center gap-2">
        {isOnline ? (
          <Wifi className="w-3 h-3 text-green-400" />
        ) : (
          <WifiOff className="w-3 h-3 text-red-400" />
        )}
        <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
      </div>

      <div className="h-3 w-[1px] bg-white/10"></div>

      <div className="flex items-center gap-2">
        {isSyncing ? (
          <>
            <RefreshCw className="w-3 h-3 text-blue-400 animate-spin" />
            <span>Syncing...</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-3 h-3 text-green-400" />
            <span>Synced</span>
          </>
        )}
      </div>

      {lastSyncedAt && (
        <div className="hidden md:block text-white/40">
          Last Sync: {new Date(lastSyncedAt).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};
