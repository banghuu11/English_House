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
import { WelcomePopup } from '@/components/ui/WelcomePopup';
import { CozyLoadingOverlay } from '@/components/ui/CozyLoading';
import { CozyToast, type ToastVariant } from '@/components/ui/CozyToast';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import type { TimeOfDay, WeatherType, WorldMode } from '@/world/types';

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
  const [toast, setToast] = useState<{ msg: string; variant: ToastVariant }>({ msg: '', variant: 'info' });
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [xpFloats, setXpFloats] = useState<{ id: number; label: string }[]>([]);
  const [worldMode, setWorldMode] = useState<WorldMode>('idle');
  const [worldTime, setWorldTime] = useState<TimeOfDay>('morning');
  const [weather, setWeather] = useState<WeatherType>('day_sunny');
  const [gameTimeText, setGameTimeText] = useState('07:00');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [autoStartSignal, setAutoStartSignal] = useState(0);

  const worldRef = useRef<WorldBackgroundHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const floatIdRef = useRef(0);

  const showToast = useCallback((msg: string, variant?: ToastVariant) => {
    const inferred: ToastVariant =
      variant ??
      (msg.includes('+') || msg.includes('Chuẩn xác') || msg.includes('thuộc làu') || msg.includes('Hoàn thành')
        ? 'success'
        : msg.includes('lỗi') || msg.includes('xóa')
          ? 'warning'
          : 'info');
    setToast({ msg, variant: inferred });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(prev => ({ ...prev, msg: '' })), 2400);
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

  const handleResetProgress = useCallback(() => {
    setConfirmResetOpen(true);
  }, []);

  const handleConfirmReset = useCallback(async () => {
    setConfirmResetOpen(false);
    await resetAllProgress();
    showToast('Đã đặt lại tiến độ học tập', 'warning');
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
        soundEnabled={soundEnabled}
        focusBlur={false}
        onSnapshot={snap => {
          if (snap.weather) setWeather(snap.weather);
          if (snap.gameTimeText) setGameTimeText(snap.gameTimeText);
        }}
      />
      {!hydrated && <CozyLoadingOverlay message="Đang chuẩn bị khu vườn..." />}
      {hydrated && !hasStarted && (
        <WelcomePopup
          onStart={() => {
            setHasStarted(true);
            setWorldMode('working');
            setAutoStartSignal(prev => prev + 1);
            worldRef.current?.unlockAudio();
            showToast('Chúc bạn học thật hiệu quả! +1 tinh thần', 'success');
          }}
        />
      )}
      <div
        className={`app-root cozy-world-active ${sidebarCollapsed ? 'sidebar-hidden' : ''}`}
        style={{
          opacity: hydrated && hasStarted ? 1 : 0,
          pointerEvents: hasStarted ? 'auto' : 'none',
          transition: 'opacity 0.3s ease'
        }}
      >
      <Topbar
        user={user}
        estScore={estScore}
        streak={progress.streak}
        weather={weather}
        gameTimeText={gameTimeText}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          setSoundEnabled(prev => {
            const next = !prev;
            if (next) worldRef.current?.unlockAudio();
            showToast(next ? 'Đã bật âm thanh khu vườn' : 'Đã tắt âm thanh khu vườn', 'info');
            return next;
          });
        }}
        autoStartSignal={autoStartSignal}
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

      <CozyToast message={toast.msg} variant={toast.variant} />

      <ConfirmModal
        open={confirmResetOpen}
        title="Đặt lại tiến độ học?"
        description="Toàn bộ XP, chuỗi Streak và danh sách từ đã thuộc sẽ được đưa về ban đầu."
        confirmLabel="Đặt lại"
        cancelLabel="Giữ nguyên"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />

      {xpFloats.map(f => (
        <div key={f.id} className="xp-floater">
          {f.label}
        </div>
      ))}
      </div>
    </>
  );
}
