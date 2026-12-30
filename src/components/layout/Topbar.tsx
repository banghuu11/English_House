'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogIn, LogOut, User } from 'lucide-react';
import type { AmbientModeId, ThemeKey } from '@/types/toeic';
import type { AuthUser } from '@/lib/auth';
import { AMBIENT_MODES, playBeep } from '@/lib/audio';
import { Icon } from '@/components/Icons';

const POMO_MODES = [25, 15, 5];

const THEMES: { key: ThemeKey; title: string; swatch: string }[] = [
  { key: 'cyber', title: 'Cyber Lime (Đen - Xanh Neon)', swatch: '#c8ff00' },
  { key: 'samurai', title: 'Blood Samurai (Đen - Đỏ Rực)', swatch: '#ff2a4b' },
  { key: 'matrix', title: 'Matrix Hacker (Xanh Lá Hacker)', swatch: '#00ff66' },
  { key: 'synthwave', title: 'Synthwave (Tím - Hồng Neon)', swatch: '#ff2cdf' }
];

interface TopbarProps {
  user: AuthUser | null;
  rank: string;
  estScore: number;
  streak: number;
  theme: ThemeKey;
  ambientMode: AmbientModeId;
  mechSoundOn: boolean;
  zenMode: boolean;
  onChangeTheme: (t: ThemeKey) => void;
  onCycleAmbient: () => void;
  onToggleMech: () => void;
  onToggleZen: () => void;
  onPomoComplete: () => void;
  onLogout: () => void;
}

export function Topbar({
  user,
  rank,
  estScore,
  streak,
  theme,
  ambientMode,
  mechSoundOn,
  zenMode,
  onChangeTheme,
  onCycleAmbient,
  onToggleMech,
  onToggleZen,
  onPomoComplete,
  onLogout
}: TopbarProps) {
  const [pomoModeIdx, setPomoModeIdx] = useState(0);
  const [pomoSeconds, setPomoSeconds] = useState(POMO_MODES[0] * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    if (!pomoRunning) return;
    const id = window.setInterval(() => {
      setPomoSeconds(prev => {
        if (prev > 1) return prev - 1;
        setPomoRunning(false);
        playBeep(880, 0.3);
        onPomoComplete();
        return 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, onPomoComplete]);

  const mins = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
  const secs = String(pomoSeconds % 60).padStart(2, '0');
  const activeAmbient = AMBIENT_MODES.find(m => m.id === ambientMode) || AMBIENT_MODES[0];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-title">
            ENGLISH <span className="accent">HOUSE</span>
          </span>
        </div>
        <span className="rank-pill">{rank}</span>
      </div>

      <div className="topbar-center">
        <div className="pomodoro-widget" title="Đồng hồ tập trung Pomodoro">
          <span className="mono-label">FOCUS</span>
          <span className="pomo-time">
            {mins}:{secs}
          </span>
          <button
            className="icon-btn"
            type="button"
            onClick={() => setPomoRunning(r => !r)}
            title="Bắt đầu / Tạm dừng"
          >
            <Icon name={pomoRunning ? 'pause' : 'play'} className="ico-sm" />
          </button>
          <button
            className="icon-btn"
            type="button"
            onClick={() => {
              setPomoRunning(false);
              setPomoSeconds(POMO_MODES[pomoModeIdx] * 60);
            }}
            title="Đặt lại"
          >
            <Icon name="rotate" className="ico-sm" />
          </button>
          <button
            className="icon-btn mode-btn"
            type="button"
            onClick={() => {
              const next = (pomoModeIdx + 1) % POMO_MODES.length;
              setPomoModeIdx(next);
              setPomoRunning(false);
              setPomoSeconds(POMO_MODES[next] * 60);
            }}
            title="Đổi 25p / 15p / 5p"
          >
            {POMO_MODES[pomoModeIdx]}m
          </button>
        </div>

        <button
          className={`chip-btn ${ambientMode !== 'off' ? 'active' : ''}`}
          type="button"
          onClick={e => {
            e.currentTarget.blur();
            onCycleAmbient();
          }}
          title="Đổi âm thanh tập trung: Brown Noise / Mưa rơi / Không gian / Sóng Alpha / Lò sưởi"
        >
          <span className="dot-indicator" />
          <span>{activeAmbient.label}</span>
        </button>

        <button
          className={`chip-btn ${mechSoundOn ? 'active' : ''}`}
          type="button"
          onClick={e => {
            e.currentTarget.blur();
            onToggleMech();
          }}
          title="Bật/tắt âm thanh gõ phím cơ"
        >
          <Icon name="keyboard" />
          <span>PHÍM CƠ</span>
        </button>

        <div className="theme-switcher" title="Đổi giao diện tức thì">
          {THEMES.map(t => (
            <button
              key={t.key}
              type="button"
              className={`theme-dot ${theme === t.key ? 'active' : ''}`}
              title={t.title}
              style={{ ['--swatch' as string]: t.swatch }}
              onClick={e => {
                e.currentTarget.blur();
                onChangeTheme(t.key);
              }}
            />
          ))}
        </div>

        <button
          className={`chip-btn zen-btn ${zenMode ? 'active' : ''}`}
          type="button"
          onClick={e => {
            e.currentTarget.blur();
            onToggleZen();
          }}
          title="Ẩn mọi thứ thừa để tập trung tuyệt đối (Phím Z)"
        >
          <Icon name="zap" />
          <span>ZEN MODE</span>
        </button>
      </div>

      <div className="topbar-right">
        <div className="stat-pill">
          <span className="stat-k">TARGET</span>
          <span className="stat-v accent">
            {estScore} / {user?.targetScore ?? 450}
          </span>
        </div>
        <div className="stat-pill">
          <span className="stat-k">STREAK</span>
          <span className="stat-v stat-inline">
            <Icon name="flame" className="accent" /> {streak}
          </span>
        </div>

        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-[var(--border)]">
            <span className="chip-btn active cursor-default" title={user.email}>
              <User className="ico ico-sm" />
              <span className="max-w-[110px] truncate">{user.displayName}</span>
            </span>
            <button
              className="icon-btn"
              type="button"
              onClick={onLogout}
              title="Đăng xuất"
            >
              <LogOut className="ico ico-sm" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 pl-2 border-l border-[var(--border)]">
            <Link href="/login" className="chip-btn no-underline">
              <LogIn className="ico ico-sm" />
              <span>ĐĂNG NHẬP</span>
            </Link>
            <Link href="/register" className="btn-primary py-1.5 px-3 text-[11px] no-underline">
              ĐĂNG KÝ
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
