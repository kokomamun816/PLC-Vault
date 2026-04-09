import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../AppContext';

export const SyncStatus: React.FC = () => {
  const { isOnline, isSyncing, lastSyncedAt } = useApp();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <AnimatePresence mode="wait">
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-red-500 text-white rounded-full shadow-lg border border-red-600"
          >
            <WifiOff size={14} />
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Offline Mode</span>
          </motion.div>
        )}

        {isOnline && isSyncing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#141414] text-white rounded-full shadow-lg border border-white/10"
          >
            <RefreshCw size={14} className="animate-spin" />
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Syncing Data...</span>
          </motion.div>
        )}

        {isOnline && !isSyncing && lastSyncedAt && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 text-green-600 rounded-full border border-green-500/20 backdrop-blur-sm"
          >
            <CheckCircle2 size={14} />
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Synced</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
