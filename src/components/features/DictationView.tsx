'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UserProgress } from '@/types/toeic';
import { LISTENING_DATA } from '@/data/listening';
import { VOCAB_DATA } from '@/data/vocab';
import { shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { evaluateDictation, type DictationWordDiff } from '@/lib/matching';
import { Icon } from '@/components/Icons';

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
  const [status, setStatus] = useState('Nhấn PHÁT AUDIO (hoặc phím Tab) để nghe câu tiếng Anh và gõ lại');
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
    setStatus('Đã phát xong! Gõ lại câu nghe được rồi nhấn Enter để chấm (Tab để nghe lại).');
  }, []);

  const goTo = useCallback(
    (nextIdx: number, nextDeck: DictItem[], autoPlay = false) => {
      cancelSpeech();
      setPlaying(false);
      setResult(null);
      setHint('');
      setInputVal('');
      setIdx(nextIdx);
      const item = nextDeck[nextIdx % nextDeck.length];
      setStatus(`Nhóm: ${item.group} — Nhấn PHÁT AUDIO (hoặc Tab) để nghe`);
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
        goTo((idx + 1) % deck.length, deck, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, deck, goTo, idx, playAudio, result, speedIdx]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (result) {
      goTo((idx + 1) % deck.length, deck, true);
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
      <div className="panel-header">
        <div>
          <div className="mono-label cyan">MODULE 05 // LUYỆN TAI NGHE CHÉP CHÍNH TẢ</div>
          <h2>CHÉP CHÍNH TẢ TOEIC</h2>
        </div>
        <div className="audio-controls">
          <button
            className="chip-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              const nextDeck = shuffle(deck);
              setDeck(nextDeck);
              goTo(0, nextDeck, false);
              onToast(`Đã trộn ngẫu nhiên ${nextDeck.length} câu chép chính tả!`);
            }}
          >
            <Icon name="shuffle" />
            <span>TRỘN CÂU</span>
          </button>
          <button
            className="chip-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setSpeedIdx(i => (i + 1) % SPEEDS.length);
            }}
          >
            <Icon name="gauge" />
            <span>TỐC ĐỘ: {SPEEDS[speedIdx].toFixed(2)}x</span>
          </button>
          <span className="mono-label">
            CÂU {(idx % deck.length) + 1} / {deck.length}
          </span>
        </div>
      </div>

      <div className="filter-bar">
        {FILTERS.map(f => (
          <button
            key={f}
            type="button"
            className={`filter-pill ${filter === f ? 'active' : ''}`}
            onClick={() => {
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
          >
            {f}
          </button>
        ))}
      </div>

      <div className="listening-card">
        <div className="audio-stage">
          <div className={`visualizer ${playing ? 'playing' : ''}`}>
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className="audio-status">{status}</div>
          <div className="audio-btn-group">
            <button
              className="btn-cyan"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                playAudio(current, SPEEDS[speedIdx]);
                inputRef.current?.focus();
              }}
            >
              <Icon name="play" /> PHÁT AUDIO (TAB)
            </button>
            <button
              className="btn-secondary"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setHint(maskedHint);
                inputRef.current?.focus();
              }}
            >
              <Icon name="lightbulb" /> GỢI Ý CHỮ CÁI ĐẦU
            </button>
          </div>
          {hint && <div className="dict-hint-line">{hint}</div>}
        </div>

        <form className="dict-form" onSubmit={handleSubmit} autoComplete="off">
          <input
            ref={inputRef}
            type="text"
            className={`fc-input dict-input ${result ? (result.pct >= 80 ? 'is-correct' : 'is-wrong anim-shake') : ''}`}
            value={inputVal}
            disabled={!!result}
            onChange={e => setInputVal(e.target.value)}
            placeholder="Gõ lại câu tiếng Anh bạn nghe được (Tab để nghe lại, Enter để chấm)..."
            spellCheck={false}
          />
          <button type="submit" className="btn-primary fc-submit-btn">
            CHẤM ĐIỂM
          </button>
        </form>

        {result && (
          <div className="explanation-box">
            <div
              className="explain-title"
              style={{ color: result.pct >= 80 ? 'var(--accent)' : 'var(--crimson)' }}
            >
              {result.pct >= 80 ? (
                <>
                  <Icon name="check" /> XUẤT SẮC! CHÍNH XÁC {result.pct}% ({result.correctCount}/{result.total} từ) • +15 XP
                </>
              ) : (
                <>
                  <Icon name="x" /> ĐẠT {result.pct}% ({result.correctCount}/{result.total} từ) — NGHE LẠI CÁC TỪ MÀU ĐỎ (+5 XP)
                </>
              )}
            </div>
            <div className="dict-diff-box">
              {result.diffs.map((d, i) => (
                <span key={`${d.refWord}-${i}`} className={`d-word ${d.matched ? 'ok' : 'miss'}`}>
                  {!d.matched && d.wrongTyped && <span className="d-wrong">{d.wrongTyped}</span>}
                  {d.refWord}
                </span>
              ))}
            </div>
            <p className="dict-vi">Dịch nghĩa: {current.vi}</p>
            <div className="audio-btn-group" style={{ justifyContent: 'flex-start' }}>
              <button
                className="btn-primary"
                type="button"
                onClick={() => goTo((idx + 1) % deck.length, deck, true)}
              >
                CÂU TIẾP THEO (ENTER) <Icon name="arrow-right" />
              </button>
              <button
                className="btn-secondary"
                type="button"
                onClick={() => playAudio(current, SPEEDS[speedIdx])}
              >
                <Icon name="rotate" /> NGHE LẠI (TAB)
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
