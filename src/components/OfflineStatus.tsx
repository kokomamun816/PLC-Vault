import React from 'react';
import { WifiOff, CloudOff, RefreshCw } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { cn } from '../lib/utils';

export const OfflineStatus: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-[#141414] text-[#E4E3E0] border-2 border-[#141414] p-4 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.2)] flex items-center gap-4">
        <div className="bg-[#FF6321] p-2">
          <WifiOff size={20} className="text-white" />
        </div>
        <div>
          <p className="font-serif italic text-sm font-bold">Offline Mode</p>
          <p className="font-mono text-[10px] uppercase tracking-widest opacity-60">Viewing cached data</p>
        </div>
      </div>
    </div>
  );
};

export const SyncIndicator: React.FC<{ isSyncing: boolean }> = ({ isSyncing }) => {
  if (!isSyncing) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1 bg-[#141414]/5 border border-[#141414]/10 rounded-full animate-pulse">
      <RefreshCw size={12} className="text-[#141414]/40 animate-spin" />
      <span className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Syncing...</span>
    </div>
  );
};
