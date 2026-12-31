'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { TabId, ThemeKey } from '@/types/toeic';
import {
  calcEstimatedScore,
  SIDEBAR_KEY,
  THEME_KEY
} from '@/lib/storage';
import {
  cancelSpeech,
  pickEnglishVoice
} from '@/lib/audio';
import { useToeicProgress } from '@/hooks/useToeicProgress';
import { useAuth } from '@/hooks/useAuth';
import { Topbar } from '@/components/layout/Topbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { VocabView } from '@/components/features/VocabView';
import { Part5View } from '@/components/features/Part5View';
import { Part2View } from '@/components/features/Part2View';
import { DictationView } from '@/components/features/DictationView';
import { BossView } from '@/components/features/BossView';
import { WorldBackground, type WorldBackgroundHandle } from '@/components/world/WorldBackground';
import type { TimeOfDay, WorldMode } from '@/world/types';

const THEME_NAMES: Record<ThemeKey, string> = {
  cyber: 'Vườn Sáng',
  samurai: 'Hoàng Hôn',
  matrix: 'Hồ Xanh',
  synthwave: 'Đêm Sao'
};

export function EnglishHouseApp() {
  const { user, logout } = useAuth();
  const { progress, hydrated, updateProgress, resetAllProgress } = useToeicProgress();
  const [activeTab, setActiveTab] = useState<TabId>('vocab');
  const [theme, setTheme] = useState<ThemeKey>('cyber');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState('');
  const [xpFloats, setXpFloats] = useState<{ id: number; label: string }[]>([]);
  const [worldMode, setWorldMode] = useState<WorldMode>('idle');
  const [worldTime, setWorldTime] = useState<TimeOfDay>('morning');

  const worldRef = useRef<WorldBackgroundHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const floatIdRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  const spawnXpFloat = useCallback((label: string) => {
    const id = ++floatIdRef.current;
    setXpFloats(prev => [...prev, { id, label }]);
    worldRef.current?.triggerReward();
    window.setTimeout(() => {
      setXpFloats(prev => prev.filter(x => x.id !== id));
    }, 920);
  }, []);

  useEffect(() => {
    const savedTheme = (localStorage.getItem(THEME_KEY) as ThemeKey) || 'cyber';
    if (THEME_NAMES[savedTheme]) {
      setTheme(savedTheme);
      if (savedTheme === 'cyber') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', savedTheme);
      setWorldTime(
        savedTheme === 'samurai' ? 'sunset' : savedTheme === 'synthwave' ? 'night' : 'morning'
      );
    }
    setSidebarCollapsed(localStorage.getItem(SIDEBAR_KEY) === 'hidden');
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = pickEnglishVoice;
    }
    return () => {
      cancelSpeech();
    };
  }, []);

  const handleThemeChange = useCallback(
    (nextTheme: ThemeKey) => {
      setTheme(nextTheme);
      localStorage.setItem(THEME_KEY, nextTheme);
      if (nextTheme === 'cyber') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', nextTheme);
      setWorldTime(
        nextTheme === 'samurai' ? 'sunset' : nextTheme === 'synthwave' ? 'night' : 'morning'
      );
      showToast(`Giao diện: ${THEME_NAMES[nextTheme]}`);
    },
    [showToast]
  );

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, next ? 'hidden' : 'shown');
      return next;
    });
  }, []);

  const handleSelectTab = useCallback((tab: TabId) => {
    cancelSpeech();
    setActiveTab(tab);
    if (tab !== 'dashboard' && tab !== 'library') {
      setWorldMode('working');
    }
  }, []);

  const handleResetProgress = useCallback(async () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ tiến độ học hiện tại?')) {
      await resetAllProgress();
      showToast('Đã đặt lại tiến độ');
    }
  }, [resetAllProgress, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key.toLowerCase() === 'b' && activeTab !== 'part5') handleToggleSidebar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleToggleSidebar]);

  const estScore = calcEstimatedScore(progress);

  return (
    <>
      <WorldBackground
        ref={worldRef}
        mode={worldMode}
        timeOfDay={worldTime}
        focusBlur={false}
      />
      <div
        className={`app-root cozy-world-active ${sidebarCollapsed ? 'sidebar-hidden' : ''}`}
        style={{ opacity: hydrated ? 1 : 0, transition: 'opacity 0.2s ease' }}
      >
      <Topbar
        user={user}
        estScore={estScore}
        streak={progress.streak}
        theme={theme}
        onChangeTheme={handleThemeChange}
        onPomoToggle={running => setWorldMode(running ? 'working' : 'idle')}
        onLogout={async () => {
          await logout();
          showToast('Đã đăng xuất tài khoản');
        }}
        onPomoComplete={() => {
          updateProgress(prev => ({ ...prev, xp: prev.xp + 30 }));
          spawnXpFloat('+30 XP');
          showToast('Hoàn thành phiên học! +30 XP');
        }}
      />

      <div className="app-shell">
        <Sidebar
          activeTab={activeTab}
          collapsed={sidebarCollapsed}
          mistakeCount={progress.mistakes.length}
          onSelectTab={handleSelectTab}
          onToggleCollapse={handleToggleSidebar}
          onResetProgress={handleResetProgress}
        />

        <main className="main-content">
          {activeTab === 'vocab' && (
            <VocabView
              progress={progress}
              onUpdateProgress={updateProgress}
              onToast={showToast}
              onXpFloat={spawnXpFloat}
            />
          )}
          {activeTab === 'part5' && (
            <Part5View
              onUpdateProgress={updateProgress}
              onToast={showToast}
              onXpFloat={spawnXpFloat}
            />
          )}
          {activeTab === 'part2' && (
            <Part2View
              onUpdateProgress={updateProgress}
              onToast={showToast}
              onXpFloat={spawnXpFloat}
            />
          )}
          {activeTab === 'dictation' && (
            <DictationView
              onUpdateProgress={updateProgress}
              onToast={showToast}
              onXpFloat={spawnXpFloat}
            />
          )}
          {activeTab === 'boss' && (
            <BossView
              progress={progress}
              onUpdateProgress={updateProgress}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>

      {xpFloats.map(f => (
        <div key={f.id} className="xp-floater">
          {f.label}
        </div>
      ))}
      </div>
    </>
  );
}
