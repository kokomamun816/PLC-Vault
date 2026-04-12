import { useState, useEffect } from 'react';
import { onSnapshotsInSync } from 'firebase/firestore';
import { db } from '../firebase';

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
}

export const useSyncStatus = () => {
  const [status, setStatus] = useState<SyncStatus>(() => {
    const saved = localStorage.getItem('lastSyncedAt');
    return {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      isSyncing: false,
      lastSyncedAt: (saved === "undefined" || saved === "null") ? null : saved,
    };
  });

  useEffect(() => {
    const handleOnline = () => setStatus(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setStatus(prev => ({ ...prev, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Monitor Firestore sync state
    // onSnapshotsInSync fires when all active listeners have been synchronized with the server
    const unsubscribeSync = onSnapshotsInSync(db, () => {
      setStatus(prev => {
        const now = new Date().toISOString();
        localStorage.setItem('lastSyncedAt', now);
        return {
          ...prev,
          isSyncing: false,
          lastSyncedAt: now,
        };
      });
    });

    // We can also use a more granular approach by checking pending writes across all snapshots,
    // but for a general UI indicator, onSnapshotsInSync + a bit of logic is often enough.
    // To detect when a sync starts, we can intercept write operations or use a global state.

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribeSync();
    };
  }, []);

  const setSyncing = (isSyncing: boolean) => {
    setStatus(prev => ({ ...prev, isSyncing }));
  };

  return { ...status, setSyncing };
};
