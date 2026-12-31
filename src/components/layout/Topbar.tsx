'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogIn, LogOut, User } from 'lucide-react';
import type { ThemeKey } from '@/types/toeic';
import type { AuthUser } from '@/lib/auth';
import { playBeep } from '@/lib/audio';
import { Icon } from '@/components/Icons';
import { CloudPill } from '@/components/ui/CloudPill';

const POMO_MODES = [25, 15, 5];

const THEMES: { key: ThemeKey; title: string; swatch: string }[] = [
  { key: 'cyber', title: 'Vườn Sáng (Kem ấm - Xanh lá dịu)', swatch: '#3b8c5c' },
  { key: 'samurai', title: 'Hoàng Hôn (Cam đất - Đào ấm)', swatch: '#c96a4b' },
  { key: 'matrix', title: 'Hồ Xanh (Xanh biển dịu - Cát sáng)', swatch: '#2a859e' },
  { key: 'synthwave', title: 'Đêm Sao (Chàm tối - Đèn lồng vàng)', swatch: '#f4c26b' }
];

interface TopbarProps {
  user: AuthUser | null;
  estScore: number;
  streak: number;
  theme: ThemeKey;
  onChangeTheme: (t: ThemeKey) => void;
  onPomoToggle?: (running: boolean) => void;
  onPomoComplete: () => void;
  onLogout: () => void;
}

export function Topbar({
  user,
  estScore,
  streak,
  theme,
  onChangeTheme,
  onPomoToggle,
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
        onPomoToggle?.(false);
        playBeep(880, 0.3);
        onPomoComplete();
        return 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, onPomoComplete, onPomoToggle]);

  const mins = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
  const secs = String(pomoSeconds % 60).padStart(2, '0');

  return (
    <header className="topbar">
      <div className="topbar-left">
        <CloudPill>
          <div className="brand">
            <span className="brand-title">
              ENGLISH <span className="accent">HOUSE</span>
            </span>
          </div>
        </CloudPill>
      </div>

      <div className="topbar-center">
        <CloudPill>
          <div className="pomodoro-widget" title="Đồng hồ học tập">
            <span className="mono-label">HỌC</span>
            <span className="pomo-time">
              {mins}:{secs}
            </span>
            <button
              className="icon-btn"
              type="button"
              onClick={() => {
                const next = !pomoRunning;
                setPomoRunning(next);
                onPomoToggle?.(next);
              }}
              title="Bắt đầu / Tạm dừng"
            >
              <Icon name={pomoRunning ? 'pause' : 'play'} className="ico-sm" />
            </button>
            <button
              className="icon-btn"
              type="button"
              onClick={() => {
                setPomoRunning(false);
                onPomoToggle?.(false);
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
                onPomoToggle?.(false);
                setPomoSeconds(POMO_MODES[next] * 60);
              }}
              title="Đổi 25p / 15p / 5p"
            >
              {POMO_MODES[pomoModeIdx]}m
            </button>
          </div>
        </CloudPill>

        <CloudPill>
          <div className="theme-switcher" title="Đổi màu giao diện & bầu trời">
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
        </CloudPill>
      </div>

      <div className="topbar-right">
        <CloudPill>
          <div className="stat-pill">
            <span className="stat-k">TARGET</span>
            <span className="stat-v accent">
              {estScore} / {user?.targetScore ?? 450}
            </span>
          </div>
          <div className="stat-pill border-l border-[var(--border)] pl-3">
            <span className="stat-k">STREAK</span>
            <span className="stat-v stat-inline">
              <Icon name="flame" className="accent" /> {streak}
            </span>
          </div>
        </CloudPill>

        {user ? (
          <CloudPill>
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
          </CloudPill>
        ) : (
          <CloudPill>
            <Link href="/login" className="chip-btn no-underline">
              <LogIn className="ico ico-sm" />
              <span>ĐĂNG NHẬP</span>
            </Link>
            <Link href="/register" className="btn-primary py-1.5 px-3 text-[11px] no-underline">
              ĐĂNG KÝ
            </Link>
          </CloudPill>
        )}
      </div>
    </header>
  );
}
