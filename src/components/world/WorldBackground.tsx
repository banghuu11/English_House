'use client';

import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { SproutWorldEngine } from '@/world/sproutWorldEngine';
import type { LootType, TimeOfDay, WorldMode, WorldSnapshot } from '@/world/types';

export interface WorldBackgroundHandle {
  triggerReward: (type?: LootType) => void;
  unlockAudio: () => void;
}

interface WorldBackgroundProps {
  mode: WorldMode;
  timeOfDay: TimeOfDay;
  soundEnabled?: boolean;
  focusBlur?: boolean;
  onSnapshot?: (snapshot: WorldSnapshot) => void;
}

export const WorldBackground = React.forwardRef<WorldBackgroundHandle, WorldBackgroundProps>(
  function WorldBackground({ mode, timeOfDay, soundEnabled = true, focusBlur = false, onSnapshot }, ref) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const engineRef = useRef<SproutWorldEngine | null>(null);
    const onSnapshotRef = useRef(onSnapshot);
    onSnapshotRef.current = onSnapshot;

    useImperativeHandle(ref, () => ({
      triggerReward(type?: LootType) {
        engineRef.current?.triggerStudyReward(type);
      },
      unlockAudio() {
        engineRef.current?.unlockAudio();
      }
    }));

    useEffect(() => {
      const host = hostRef.current;
      if (!host) return;

      const engine = new SproutWorldEngine(host, snap => {
        onSnapshotRef.current?.(snap);
      });
      engineRef.current = engine;
      void engine.init();

      return () => {
        engine.destroy();
        engineRef.current = null;
      };
    }, []);

    useEffect(() => {
      engineRef.current?.setMode(mode);
    }, [mode]);

    useEffect(() => {
      engineRef.current?.setTimeOfDay(timeOfDay);
    }, [timeOfDay]);

    useEffect(() => {
      engineRef.current?.setSoundEnabled(soundEnabled);
    }, [soundEnabled]);

    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden select-none pointer-events-none"
      >
        <div
          ref={hostRef}
          className={`h-full w-full transition-all duration-500 ${
            focusBlur ? 'scale-[1.02] blur-[3px] brightness-95' : 'scale-100 blur-0'
          }`}
        />
      </div>
    );
  }
);
