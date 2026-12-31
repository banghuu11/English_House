'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Apple,
  ArrowLeft,
  Eye,
  EyeOff,
  Fish,
  Leaf,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
  Sunrise,
  Trees
} from 'lucide-react';
import { WorldBackground, type WorldBackgroundHandle } from '@/components/world/WorldBackground';
import type { TimeOfDay, WorldMode, WorldSnapshot } from '@/world/types';

const SAMPLE_CARDS = [
  {
    word: 'accommodate',
    ipa: '/əˈkɒm.ə.deɪt/',
    meaning: 'đáp ứng, chứa được (phòng/khách sạn)',
    example: 'The conference room can accommodate up to 80 guests.'
  },
  {
    word: 'itinerary',
    ipa: '/aɪˈtɪn.ər.ər.i/',
    meaning: 'lịch trình chuyến đi',
    example: 'Please review the attached travel itinerary before Friday.'
  },
  {
    word: 'complimentary',
    ipa: '/ˌkɒm.plɪˈmen.tər.i/',
    meaning: 'miễn phí (quà tặng, bữa sáng kèm theo)',
    example: 'All hotel guests receive complimentary breakfast.'
  }
];

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function CozyWorldPreviewPage() {
  const worldRef = useRef<WorldBackgroundHandle | null>(null);
  const [mode, setMode] = useState<WorldMode>('idle');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [focusBlur, setFocusBlur] = useState(false);
  const [gardenView, setGardenView] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [snapshot, setSnapshot] = useState<WorldSnapshot>({
    mode: 'idle',
    timeOfDay: 'morning',
    activity: 'resting',
    activityLabel: 'Đang thư giãn trên thuyền, ngắm mây trời',
    rendererType: 'Init',
    inventory: { fruit: 0, fish: 0, wood: 0, herb: 0 },
    sessionSeconds: 0
  });

  const card = SAMPLE_CARDS[cardIndex];

  const handleToggleWork = () => {
    setMode(prev => (prev === 'working' ? 'idle' : 'working'));
  };

  const handleMasterWord = () => {
    if (mode !== 'working') setMode('working');
    worldRef.current?.triggerReward();
    setRevealed(false);
    setCardIndex(prev => (prev + 1) % SAMPLE_CARDS.length);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden font-sans text-slate-800">
      {/* Layer 0: PixiJS v8 (WebGPU/WebGL) 2.5D Parallax Cozy World */}
      <WorldBackground
        ref={worldRef}
        mode={mode}
        timeOfDay={timeOfDay}
        focusBlur={focusBlur && !gardenView}
        onSnapshot={setSnapshot}
      />

      {/* Top HUD Bar */}
      <header className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4">
        {/* Left: Back + Inventory */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-white/60 bg-white/75 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:bg-white/95"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về English House
          </Link>

          <div className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-[#fffaf0]/85 px-3.5 py-2 text-xs font-bold text-amber-950 shadow-sm backdrop-blur-md">
            <span className="inline-flex items-center gap-1" title="Trái cây">
              <Apple className="h-3.5 w-3.5 text-rose-500" />
              {snapshot.inventory.fruit}
            </span>
            <span className="inline-flex items-center gap-1" title="Cá tươi">
              <Fish className="h-3.5 w-3.5 text-sky-500" />
              {snapshot.inventory.fish}
            </span>
            <span className="inline-flex items-center gap-1" title="Gỗ ấm">
              <Trees className="h-3.5 w-3.5 text-amber-700" />
              {snapshot.inventory.wood}
            </span>
            <span className="inline-flex items-center gap-1" title="Thảo mộc">
              <Leaf className="h-3.5 w-3.5 text-emerald-600" />
              {snapshot.inventory.herb}
            </span>
          </div>
        </div>

        {/* Right: Sky Time + Focus + Garden View + GPU Badge */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-2xl border border-white/60 bg-white/75 p-1 shadow-sm backdrop-blur-md">
            {(
              [
                { id: 'morning', icon: Sun, label: 'Sáng' },
                { id: 'sunset', icon: Sunrise, label: 'Chiều' },
                { id: 'night', icon: Moon, label: 'Đêm' }
              ] as const
            ).map(item => {
              const Icon = item.icon;
              const active = timeOfDay === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTimeOfDay(item.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setFocusBlur(prev => !prev)}
            className={`rounded-2xl border px-3 py-2 text-xs font-semibold shadow-sm backdrop-blur-md transition ${
              focusBlur
                ? 'border-emerald-300 bg-emerald-600 text-white'
                : 'border-white/60 bg-white/75 text-slate-700 hover:bg-white/95'
            }`}
          >
            {focusBlur ? 'Đang làm mờ nền' : 'Chế độ Tập trung'}
          </button>

          <button
            type="button"
            onClick={() => setGardenView(prev => !prev)}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-white/60 bg-white/75 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:bg-white/95"
          >
            {gardenView ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {gardenView ? 'Hiện thẻ học' : 'Ngắm thế giới'}
          </button>

          <span className="rounded-full border border-white/60 bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
            PixiJS v8 · {snapshot.rendererType}
          </span>
        </div>
      </header>

      {/* Center Foreground Study Card (Glassmorphism, hidden in Garden View) */}
      {!gardenView && (
        <main className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-4 pt-10">
          <div className="w-full rounded-3xl border border-white/70 bg-[#fffdf8]/82 p-6 shadow-xl backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Khung học thử · Cozy Study
              </span>
              <span className="font-mono text-xs font-semibold text-slate-500">
                Phiên học: {formatDuration(snapshot.sessionSeconds)}
              </span>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-white/80 p-5 text-center">
              <p className="text-2xl font-extrabold tracking-tight text-slate-800">{card.word}</p>
              <p className="mt-1 font-mono text-xs text-slate-500">{card.ipa}</p>

              {revealed ? (
                <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                  <p className="text-sm font-bold text-emerald-700">{card.meaning}</p>
                  <p className="text-xs italic text-slate-600">&ldquo;{card.example}&rdquo;</p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="mt-4 rounded-xl bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                  Xem nghĩa & ví dụ
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleToggleWork}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition ${
                  mode === 'working'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {mode === 'working' ? (
                  <>
                    <Pause className="h-4 w-4" />
                    Tạm dừng (Cho bé nghỉ)
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Bắt đầu học (Bé đi làm việc)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleMasterWord}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                Đã thuộc (+1 Thu hoạch)
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Bottom Live Companion Status Pill */}
      <footer className="fixed bottom-4 left-1/2 z-10 -translate-x-1/2 px-4">
        <div className="flex items-center gap-2.5 rounded-full border border-white/70 bg-[#fffaf0]/88 px-4 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur-md">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              mode === 'working' ? 'animate-pulse bg-emerald-500' : 'bg-amber-400'
            }`}
          />
          <span>{snapshot.activityLabel}</span>
        </div>
      </footer>
    </div>
  );
}
