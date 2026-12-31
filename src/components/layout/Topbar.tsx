'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CloudLightning, CloudRain, LogIn, LogOut, Moon, Sun, User, Volume2, VolumeX } from 'lucide-react';
import type { AuthUser } from '@/lib/auth';
import { playBeep } from '@/lib/audio';
import { Icon } from '@/components/Icons';
import { CloudPill } from '@/components/ui/CloudPill';
import { WEATHER_LABELS, WEATHER_TEMPS, type WeatherType } from '@/world/types';

const POMO_MODES = [25, 15, 5];

function WeatherIcon({ weather }: { weather: WeatherType }) {
  switch (weather) {
    case 'day_rain':
      return <CloudRain className="h-3.5 w-3.5 text-[#3b82f6]" />;
    case 'day_storm':
      return <CloudLightning className="h-3.5 w-3.5 text-[#d97706]" />;
    case 'night_clear':
      return <Moon className="h-3.5 w-3.5 text-[#4f46e5]" />;
    case 'night_storm':
      return <CloudLightning className="h-3.5 w-3.5 text-[#6366f1]" />;
    default:
      return <Sun className="h-3.5 w-3.5 text-[#eab308]" />;
  }
}

interface TopbarProps {
  user: AuthUser | null;
  estScore: number;
  streak: number;
  weather?: WeatherType;
  gameTimeText?: string;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  autoStartSignal?: number;
  onPomoToggle?: (running: boolean) => void;
  onPomoComplete: () => void;
  onLogout: () => void;
}

export function Topbar({
  user,
  estScore,
  streak,
  weather = 'day_sunny',
  gameTimeText = '07:00',
  soundEnabled = true,
  onToggleSound,
  autoStartSignal = 0,
  onPomoToggle,
  onPomoComplete,
  onLogout
}: TopbarProps) {
  const [pomoModeIdx, setPomoModeIdx] = useState(0);
  const [pomoSeconds, setPomoSeconds] = useState(POMO_MODES[0] * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    if (autoStartSignal > 0) {
      setPomoRunning(true);
    }
  }, [autoStartSignal]);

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
          <div
            className="inline-flex items-center gap-1.5 px-1 text-[12px] font-semibold text-[#111827] select-none"
            title="Giờ & thời tiết tự động trong khu vườn (12 phút = 1 ngày đêm)"
          >
            <WeatherIcon weather={weather} />
            <span className="tabular-nums">{gameTimeText}</span>
            <span className="text-[#9ca3af]">·</span>
            <span>{WEATHER_LABELS[weather]}</span>
            <span className="text-[#9ca3af]">·</span>
            <span className="font-medium text-[#52525b]">{WEATHER_TEMPS[weather]}</span>
            {onToggleSound && (
              <button
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  onToggleSound();
                }}
                className="ml-1 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#111827] transition-colors hover:bg-[#eef0f3]"
                title={soundEnabled ? 'Tắt âm thanh khu vườn' : 'Bật âm thanh khu vườn'}
                aria-label={soundEnabled ? 'Tắt âm thanh khu vườn' : 'Bật âm thanh khu vườn'}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-[#9ca3af]" strokeWidth={2} />
                )}
              </button>
            )}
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
            <div className="inline-flex items-center gap-1.5">
              <Link
                href="/login"
                className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold text-[#18181b] no-underline transition-colors hover:bg-[#f4f5f7]"
              >
                <LogIn className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Đăng nhập</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex h-7 items-center rounded-full bg-[#eef0f3] px-3.5 text-[12px] font-semibold text-[#111827] no-underline transition-colors hover:bg-[#e2e6eb]"
              >
                Đăng ký
              </Link>
            </div>
          </CloudPill>
        )}
      </div>
    </header>
  );
}
