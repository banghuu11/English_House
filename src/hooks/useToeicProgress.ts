'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { UserProgress } from '@/types/toeic';
import {
  createDefaultProgress,
  loadProgress,
  saveProgress,
  STORAGE_KEY
} from '@/lib/storage';
import {
  fetchServerProgress,
  resetServerProgress,
  syncServerProgress
} from '@/services/progressService';

export function useToeicProgress() {
  const [progress, setProgress] = useState<UserProgress>(createDefaultProgress);
  const [dbConnected, setDbConnected] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const local = loadProgress();
    setProgress(local);
    setHydrated(true);

    fetchServerProgress().then(res => {
      if (res.persisted && res.data) {
        setDbConnected(true);
        // Prefer whichever has higher XP to avoid overwriting local progress on first DB connect
        const merged = res.data.xp >= local.xp ? res.data : local;
        setProgress(merged);
        saveProgress(merged);
        if (local.xp > res.data.xp) {
          syncServerProgress(local);
        }
      }
    });

    return () => {
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  const updateProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress(prev => {
      const next = updater(prev);
      saveProgress(next);

      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = window.setTimeout(() => {
        syncServerProgress(next).then(ok => {
          if (ok) setDbConnected(true);
        });
      }, 450);

      return next;
    });
  }, []);

  const resetAllProgress = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createDefaultProgress();
    setProgress(fresh);
    saveProgress(fresh);
    await resetServerProgress();
  }, []);

  return {
    progress,
    dbConnected,
    hydrated,
    updateProgress,
    resetAllProgress
  };
}
