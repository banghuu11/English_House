'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UserProgress } from '@/types/toeic';
import { LISTENING_DATA } from '@/data/listening';
import { VOCAB_DATA } from '@/data/vocab';
import { shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { evaluateDictation, type DictationWordDiff } from '@/lib/matching';
import { Icon } from '@/components/Icons';
import { CozySelect } from '@/components/ui/CozySelect';

interface DictItem {
  id: string;
  group: string;
  en: string;
  vi: string;
}

const DICTATION_BANK: DictItem[] = [
  ...LISTENING_DATA.map(l => ({ id: `d_${l.id}`, group: 'Câu hỏi Part 2', en: l.question, vi: l.viQuestion })),
  ...VOCAB_DATA.map(v => ({
    id: `d_${v.id}`,
    group: v.topic === 'Part 1 Tả tranh' ? 'Part 1 Tả tranh' : 'Câu TOEIC Thực chiến',
    en: v.example,
    vi: v.viExample
  }))
];

const SPEEDS = [0.9, 0.75, 1.05];
const FILTERS = ['Tất cả', 'Ngắn dễ (Khởi động)', 'Part 1 Tả tranh', 'Câu hỏi Part 2', 'Câu TOEIC Thực chiến'];

interface DictationViewProps {
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onToast: (msg: string) => void;
  onXpFloat: (label: string) => void;
}

export function DictationView({ onUpdateProgress, onToast, onXpFloat }: DictationViewProps) {
  const [filter, setFilter] = useState('Tất cả');
  const [deck, setDeck] = useState<DictItem[]>(() => shuffle(DICTATION_BANK));
  const [idx, setIdx] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('Nhấn Phát (hoặc phím Tab) để nghe và gõ lại câu tiếng Anh');
  const [hint, setHint] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [result, setResult] = useState<{
    diffs: DictationWordDiff[];
    correctCount: number;
    total: number;
    pct: number;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const current = deck[idx % deck.length] || DICTATION_BANK[0];

  const playAudio = useCallback(async (item: DictItem, spd: number) => {
    setPlaying(true);
    setStatus('Đang phát câu tiếng Anh...');
    await speakText(item.en, spd);
    setPlaying(false);
    setStatus('Gõ lại câu nghe được rồi nhấn Enter để chấm (Tab để nghe lại).');
  }, []);

  const goTo = useCallback(
    (nextIdx: number, nextDeck: DictItem[], autoPlay = false) => {
      cancelSpeech();
      setPlaying(false);
      setResult(null);
      setHint('');
      setInputVal('');
      let activeDeck = nextDeck;
      let targetIdx = nextIdx;
      if (nextIdx >= nextDeck.length) {
        activeDeck = shuffle(nextDeck);
        setDeck(activeDeck);
        targetIdx = 0;
      }
      setIdx(targetIdx);
      const item = activeDeck[targetIdx % activeDeck.length];
      setStatus(`${item.group} — Nhấn Phát (hoặc Tab) để nghe`);
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      if (autoPlay) playAudio(item, SPEEDS[speedIdx]);
    },
    [playAudio, speedIdx]
  );

  useEffect(() => {
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => cancelSpeech();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        playAudio(current, SPEEDS[speedIdx]);
      } else if (e.key === 'Enter' && result) {
        e.preventDefault();
        goTo(idx + 1, deck, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, deck, goTo, idx, playAudio, result, speedIdx]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (result) {
      goTo(idx + 1, deck, true);
      return;
    }
    if (!inputVal.trim()) {
      playAudio(current, SPEEDS[speedIdx]);
      return;
    }

    const evalRes = evaluateDictation(current.en, inputVal);
    setResult(evalRes);
    inputRef.current?.blur();

    const passed = evalRes.pct >= 80;
    const gained = passed ? 15 : 5;
    if (passed) {
      playBeep(780, 0.14);
      onXpFloat(`${evalRes.pct}% • +15 XP`);
    } else {
      playBeep(260, 0.18);
    }

    onUpdateProgress(prev => ({
      ...prev,
      xp: prev.xp + gained,
      dictationDone: (prev.dictationDone || 0) + 1,
      daily: { ...prev.daily, dictation: (prev.daily.dictation || 0) + 1 }
    }));
  };

  const maskedHint = useMemo(
    () =>
      current.en
        .split(/\s+/)
        .map(w => {
          const clean = w.replace(/[^a-zA-Z0-9]/g, '');
          return clean.length <= 2 ? w : w[0] + '_'.repeat(Math.min(clean.length - 1, 5));
        })
        .join('  '),
    [current.en]
  );

  return (
    <section className="tab-panel active">
      <div className="cozy-compact-wrap">
        <div className="cozy-flashcard-box">
          <div className="mb-3 flex items-center justify-between gap-2 pb-2.5 border-b border-black/[0.05]">
            <CozySelect
              ariaLabel="Chọn nhóm câu chép chính tả"
              value={filter}
              options={FILTERS}
              onChange={f => {
                setFilter(f);
                const nextDeck =
                  f === 'Tất cả'
                    ? shuffle(DICTATION_BANK)
                    : f === 'Ngắn dễ (Khởi động)'
                      ? shuffle(DICTATION_BANK.filter(d => d.en.split(/\s+/).length <= 8))
                      : shuffle(DICTATION_BANK.filter(d => d.group === f));
                setDeck(nextDeck);
                goTo(0, nextDeck, false);
              }}
            />
            <button
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f4f5f7] px-3 py-1.5 text-[12px] font-semibold text-[#111827] transition-colors hover:bg-[#e9ecef]"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setSpeedIdx(i => (i + 1) % SPEEDS.length);
              }}
            >
              <Icon name="gauge" className="ico-sm" />
              <span>{SPEEDS[speedIdx].toFixed(2)}x</span>
            </button>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className={`visualizer !mb-0 !h-7 ${playing ? 'playing' : ''}`}>
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>

            <p className="text-[13px] text-[#52525b]">{status}</p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  playAudio(current, SPEEDS[speedIdx]);
                  inputRef.current?.focus();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#eef0f3] px-4 py-2 text-[12.5px] font-semibold text-[#111827] hover:bg-[#e2e6eb]"
              >
                <Icon name="play" className="ico-sm" />
                <span>Phát Audio (Tab)</span>
              </button>
              <button
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  setHint(maskedHint);
                  inputRef.current?.focus();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f4f5f7] px-4 py-2 text-[12.5px] font-medium text-[#52525b] hover:bg-[#e9ecef] hover:text-[#111827]"
              >
                <Icon name="lightbulb" className="ico-sm" />
                <span>Gợi ý chữ đầu</span>
              </button>
            </div>

            {hint && (
              <div className="rounded-xl bg-[#f4f5f7] px-4 py-2 text-[13px] font-medium tracking-wide text-[#18181b]">
                {hint}
              </div>
            )}

            <form
              className={`mt-0.5 flex w-full max-w-[540px] items-center rounded-full bg-[#f4f5f7] p-1.5 pl-4 transition-all focus-within:bg-[#eef0f3] ${
                result ? (result.pct >= 80 ? 'bg-emerald-50 ring-2 ring-emerald-400/50' : 'bg-red-50 ring-2 ring-red-400/50 anim-shake') : ''
              }`}
              onSubmit={handleSubmit}
              autoComplete="off"
            >
              <input
                ref={inputRef}
                type="text"
                className="w-full bg-transparent text-[13.5px] text-[#111827] placeholder:text-[#9ca3af] outline-none disabled:opacity-70"
                value={inputVal}
                disabled={!!result}
                onChange={e => setInputVal(e.target.value)}
                placeholder="Gõ lại câu tiếng Anh nghe được..."
                spellCheck={false}
              />
              <button
                type="submit"
                className="shrink-0 cursor-pointer rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.06)] hover:bg-[#fafafa]"
              >
                {result ? 'Câu tiếp' : 'Chấm điểm'}
              </button>
            </form>

            {result && (
              <div className="w-full rounded-2xl bg-[#f4f5f7] px-4 py-3 text-left text-[12.5px]">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className={`font-bold ${result.pct >= 80 ? 'text-[#111827]' : 'text-red-600'}`}>
                    {result.pct >= 80
                      ? `Xuất sắc! ${result.pct}% (${result.correctCount}/${result.total} từ) · +15 XP`
                      : `Đạt ${result.pct}% (${result.correctCount}/${result.total} từ) · +5 XP`}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.diffs.map((d, i) => (
                    <span
                      key={`${d.refWord}-${i}`}
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                        d.matched ? 'bg-white text-[#111827]' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {!d.matched && d.wrongTyped && (
                        <span className="mr-1 line-through opacity-60">{d.wrongTyped}</span>
                      )}
                      {d.refWord}
                    </span>
                  ))}
                </div>
                <p className="mt-1.5 text-[12px] text-[#52525b]">Dịch nghĩa: {current.vi}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
