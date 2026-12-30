'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { AmbientModeId, TabId, ThemeKey, UserProgress } from '@/types/toeic';
import {
  calcEstimatedScore,
  createDefaultProgress,
  DAILY_QUOTES,
  getRank,
  loadProgress,
  MECH_KEY,
  saveProgress,
  SIDEBAR_KEY,
  STORAGE_KEY,
  THEME_KEY
} from '@/lib/storage';
import {
  AMBIENT_MODES,
  cancelSpeech,
  pickEnglishVoice,
  playMechKey,
  startAmbient,
  stopAmbient
} from '@/lib/audio';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
import { DashboardView } from './DashboardView';
import { VocabView } from './VocabView';
import { Part5View } from './Part5View';
import { Part2View } from './Part2View';
import { DictationView } from './DictationView';
import { BossView } from './BossView';
import { LibraryView } from './LibraryView';

const THEME_NAMES: Record<ThemeKey, string> = {
  cyber: 'Cyber Lime',
  samurai: 'Blood Samurai',
  matrix: 'Matrix Hacker',
  synthwave: 'Synthwave Night'
};

export function EnglishHouseApp() {
  const [progress, setProgress] = useState<UserProgress>(createDefaultProgress);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [theme, setTheme] = useState<ThemeKey>('cyber');
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [mechSoundOn, setMechSoundOn] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [dailyQuote, setDailyQuote] = useState(DAILY_QUOTES[0]);
  const [toast, setToast] = useState('');
  const [xpFloats, setXpFloats] = useState<{ id: number; label: string }[]>([]);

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
    window.setTimeout(() => {
      setXpFloats(prev => prev.filter(x => x.id !== id));
    }, 920);
  }, []);

  const updateProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress(prev => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  // Hydrate saved preferences & progress on mount
  useEffect(() => {
    setProgress(loadProgress());
    const savedTheme = (localStorage.getItem(THEME_KEY) as ThemeKey) || 'cyber';
    if (THEME_NAMES[savedTheme]) {
      setTheme(savedTheme);
      if (savedTheme === 'cyber') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', savedTheme);
    }
    setMechSoundOn(localStorage.getItem(MECH_KEY) !== 'off');
    setSidebarCollapsed(localStorage.getItem(SIDEBAR_KEY) === 'hidden');
    setDailyQuote(DAILY_QUOTES[Math.floor(Math.random() * DAILY_QUOTES.length)]);
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = pickEnglishVoice;
    }
    setHydrated(true);
    return () => {
      stopAmbient();
      cancelSpeech();
    };
  }, []);

  const handleThemeChange = useCallback(
    (nextTheme: ThemeKey) => {
      playMechKey(mechSoundOn, true);
      setTheme(nextTheme);
      localStorage.setItem(THEME_KEY, nextTheme);
      if (nextTheme === 'cyber') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', nextTheme);
      showToast(`Theme: ${THEME_NAMES[nextTheme]}`);
    },
    [mechSoundOn, showToast]
  );

  const handleCycleAmbient = useCallback(() => {
    const nextIdx = (ambientIdx + 1) % AMBIENT_MODES.length;
    setAmbientIdx(nextIdx);
    const mode = AMBIENT_MODES[nextIdx];
    if (mode.id === 'off') {
      stopAmbient();
      showToast('Đã tắt âm thanh nền');
    } else {
      startAmbient(mode.id as AmbientModeId);
      showToast(`Âm thanh tập trung: ${mode.label}`);
    }
  }, [ambientIdx, showToast]);

  const handleToggleMech = useCallback(() => {
    setMechSoundOn(prev => {
      const next = !prev;
      localStorage.setItem(MECH_KEY, next ? 'on' : 'off');
      if (next) playMechKey(true, true);
      showToast(next ? 'Đã bật tiếng gõ Phím cơ' : 'Đã tắt tiếng gõ Phím cơ');
      return next;
    });
  }, [showToast]);

  const handleToggleSidebar = useCallback(() => {
    playMechKey(mechSoundOn, false);
    if (zenMode) {
      setZenMode(false);
      setSidebarCollapsed(false);
      localStorage.setItem(SIDEBAR_KEY, 'shown');
      return;
    }
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, next ? 'hidden' : 'shown');
      return next;
    });
  }, [mechSoundOn, zenMode]);

  const handleToggleZen = useCallback(() => {
    setZenMode(prev => {
      const next = !prev;
      showToast(next ? 'ZEN MODE: Đã khóa xao nhãng!' : 'Đã thoát Zen Mode');
      return next;
    });
  }, [showToast]);

  const handleSelectTab = useCallback((tab: TabId) => {
    cancelSpeech();
    setActiveTab(tab);
  }, []);

  const handleResetProgress = useCallback(() => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ tiến độ học hiện tại?')) {
      localStorage.removeItem(STORAGE_KEY);
      const fresh = createDefaultProgress();
      setProgress(fresh);
      saveProgress(fresh);
      showToast('Đã đặt lại tiến độ');
    }
  }, [showToast]);

  // Global keyboard shortcuts (Mech audio + Z Zen Mode + B Sidebar toggle)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.repeat && !['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) {
        playMechKey(mechSoundOn, e.key === 'Enter' || e.code === 'Space' || e.key === 'Backspace');
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (k === 'z') handleToggleZen();
      else if (k === 'b' && activeTab !== 'part5') handleToggleSidebar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, mechSoundOn, handleToggleSidebar, handleToggleZen]);

  const estScore = calcEstimatedScore(progress);
  const rank = getRank(estScore);

  return (
    <div
      className={`app-root ${zenMode ? 'zen-mode' : ''} ${sidebarCollapsed ? 'sidebar-hidden' : ''}`}
      style={{ opacity: hydrated ? 1 : 0, transition: 'opacity 0.2s ease' }}
    >
      <Topbar
        rank={rank}
        estScore={estScore}
        streak={progress.streak}
        theme={theme}
        ambientMode={AMBIENT_MODES[ambientIdx].id}
        mechSoundOn={mechSoundOn}
        zenMode={zenMode}
        onChangeTheme={handleThemeChange}
        onCycleAmbient={handleCycleAmbient}
        onToggleMech={handleToggleMech}
        onToggleZen={handleToggleZen}
        onPomoComplete={() => {
          updateProgress(prev => ({ ...prev, xp: prev.xp + 30 }));
          spawnXpFloat('+30 XP');
          showToast('Hoàn thành phiên Focus! +30 XP');
        }}
      />

      <div className="app-shell">
        <Sidebar
          activeTab={activeTab}
          collapsed={sidebarCollapsed}
          mistakeCount={progress.mistakes.length}
          dailyQuote={dailyQuote}
          onSelectTab={handleSelectTab}
          onToggleCollapse={handleToggleSidebar}
          onResetProgress={handleResetProgress}
        />

        <main className="main-content">
          {activeTab === 'dashboard' && (
            <DashboardView progress={progress} onJump={handleSelectTab} />
          )}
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
          {activeTab === 'library' && <LibraryView />}
        </main>
      </div>

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>

      {xpFloats.map(f => (
        <div key={f.id} className="xp-floater">
          {f.label}
        </div>
      ))}
    </div>
  );
}
