'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UserProgress, VocabItem } from '@/types/toeic';
import { VOCAB_DATA } from '@/data/vocab';
import { shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { annotateSentence, formatPosBadge, isMeaningCorrect } from '@/lib/matching';
import { Icon } from '@/components/Icons';
import { CozySelect } from '@/components/ui/CozySelect';

interface VocabViewProps {
  progress: UserProgress;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onToast: (msg: string) => void;
  onXpFloat: (label: string) => void;
}

export function VocabView({ progress, onUpdateProgress, onToast, onXpFloat }: VocabViewProps) {
  const [topic, setTopic] = useState('Tất cả');
  const [deck, setDeck] = useState<VocabItem[]>(() => shuffle(VOCAB_DATA));
  const [idx, setIdx] = useState(0);
  const [speed, setSpeed] = useState(1.0);
  const [flipped, setFlipped] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [shake, setShake] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const flipTimerRef = useRef<number | null>(null);

  const topics = useMemo(
    () => ['Tất cả', 'Chưa thuộc', ...Array.from(new Set(VOCAB_DATA.map(v => v.topic)))],
    []
  );

  const current = deck[idx % deck.length] || VOCAB_DATA[0];
  const isMastered = progress.masteredVocab.includes(current.id);
  const pos = formatPosBadge(current.type);
  const annotatedTokens = useMemo(
    () => annotateSentence(current.example, current.word),
    [current.example, current.word]
  );

  const clearFlipTimer = useCallback(() => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  }, []);

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => {
      if (inputRef.current && !inputRef.current.disabled) {
        inputRef.current.focus({ preventScroll: true });
      }
    });
  }, []);

  const resetCardState = useCallback(() => {
    clearFlipTimer();
    cancelSpeech();
    setFlipped(false);
    setChecked(false);
    setStatus('idle');
    setInputVal('');
    setShake(false);
    focusInput();
  }, [clearFlipTimer, focusInput]);

  useEffect(() => {
    focusInput();
    return () => {
      clearFlipTimer();
      cancelSpeech();
    };
  }, [clearFlipTimer, focusInput]);

  const speakCurrentFace = useCallback(() => {
    speakText(flipped ? current.example : current.word, speed);
  }, [flipped, current, speed]);

  const flipCard = useCallback(
    (force?: boolean) => {
      clearFlipTimer();
      setFlipped(prev => {
        const next = typeof force === 'boolean' ? force : !prev;
        if (next) inputRef.current?.blur();
        else focusInput();
        return next;
      });
    },
    [clearFlipTimer, focusInput]
  );

  const advanceNextCard = useCallback(() => {
    setIdx(prev => {
      if (prev + 1 >= deck.length) {
        setDeck(d => shuffle(d));
        return 0;
      }
      return prev + 1;
    });
  }, [deck.length]);

  const selectTopic = (t: string) => {
    setTopic(t);
    let nextDeck: VocabItem[];
    if (t === 'Tất cả') {
      nextDeck = shuffle(VOCAB_DATA);
    } else if (t === 'Chưa thuộc') {
      const unmastered = VOCAB_DATA.filter(v => !progress.masteredVocab.includes(v.id));
      if (!unmastered.length) {
        onToast('Quá đỉnh! Bạn đã thuộc hết toàn bộ 250 từ!');
        setTopic('Tất cả');
        nextDeck = shuffle(VOCAB_DATA);
      } else {
        nextDeck = shuffle(unmastered);
      }
    } else {
      nextDeck = shuffle(VOCAB_DATA.filter(v => v.topic === t));
    }
    setDeck(nextDeck);
    setIdx(0);
    resetCardState();
  };

  const rateVocab = useCallback(
    (level: 'hard' | 'good' | 'easy') => {
      if (level === 'hard') {
        setDeck(prev => {
          const copy = [...prev];
          const insertPos = Math.min((idx % copy.length) + 3, copy.length);
          copy.splice(insertPos, 0, current);
          return copy;
        });
        onToast('Đã ghim ôn lại sớm!');
      } else if (level === 'good') {
        onUpdateProgress(prev => ({
          ...prev,
          xp: prev.xp + 5,
          daily: { ...prev.daily, vocab: prev.daily.vocab + 1 }
        }));
        onToast('+5 XP — Tiếp tục giữ nhịp!');
      } else {
        onUpdateProgress(prev => ({
          ...prev,
          xp: prev.xp + 10,
          masteredVocab: prev.masteredVocab.includes(current.id)
            ? prev.masteredVocab
            : [...prev.masteredVocab, current.id],
          daily: { ...prev.daily, vocab: prev.daily.vocab + 1 }
        }));
        onXpFloat('+10 XP');
        onToast('Đã thuộc làu! +10 XP');
      }

      if (level === 'hard') {
        onUpdateProgress(prev => ({
          ...prev,
          daily: { ...prev.daily, vocab: prev.daily.vocab + 1 }
        }));
      }

      advanceNextCard();
      resetCardState();
    },
    [idx, current, onToast, onUpdateProgress, onXpFloat, resetCardState, advanceNextCard]
  );

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (checked) {
      speakCurrentFace();
      return;
    }
    const raw = inputVal.trim();
    if (!raw) {
      speakCurrentFace();
      return;
    }

    const ok = isMeaningCorrect(raw, current.meaning);
    setChecked(true);
    inputRef.current?.blur();

    if (ok) {
      setStatus('ok');
      playBeep(760, 0.12);
      onXpFloat('+10 XP');
      onToast('Chuẩn xác! +10 XP');
      onUpdateProgress(prev => ({
        ...prev,
        xp: prev.xp + 10,
        masteredVocab: prev.masteredVocab.includes(current.id)
          ? prev.masteredVocab
          : [...prev.masteredVocab, current.id],
        daily: { ...prev.daily, vocab: prev.daily.vocab + 1 }
      }));
      clearFlipTimer();
      flipTimerRef.current = window.setTimeout(() => flipCard(true), 550);
    } else {
      setStatus('err');
      setShake(true);
      playBeep(240, 0.18);
      setDeck(prev => {
        const copy = [...prev];
        copy.splice(Math.min((idx % copy.length) + 3, copy.length), 0, current);
        return copy;
      });
      onUpdateProgress(prev => ({
        ...prev,
        daily: { ...prev.daily, vocab: prev.daily.vocab + 1 }
      }));
      clearFlipTimer();
      flipTimerRef.current = window.setTimeout(() => flipCard(true), 1100);
    }
  };

  const handleOverride = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStatus('ok');
    setShake(false);
    playBeep(760, 0.12);
    onXpFloat('+10 XP');
    onUpdateProgress(prev => ({
      ...prev,
      xp: prev.xp + 10,
      masteredVocab: prev.masteredVocab.includes(current.id)
        ? prev.masteredVocab
        : [...prev.masteredVocab, current.id]
    }));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target === inputRef.current;

      if (inInput) {
        if (['1', '2', '3'].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          if (e.key === '1') rateVocab('hard');
          else if (e.key === '2') rateVocab('good');
          else rateVocab('easy');
          return;
        }
        if (e.code === 'Space' && inputVal.trim() === '') {
          e.preventDefault();
          flipCard();
          return;
        }
        if (e.key === 'ArrowRight' && inputVal.trim() === '') {
          e.preventDefault();
          advanceNextCard();
          resetCardState();
          return;
        }
        return;
      }

      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();

      if (e.key === 'Enter') {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
        speakCurrentFace();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
        flipCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        advanceNextCard();
        resetCardState();
      } else if (k === '1') {
        rateVocab('hard');
      } else if (k === '2') {
        rateVocab('good');
      } else if (k === '3') {
        rateVocab('easy');
      } else if (k === 'r') {
        e.preventDefault();
        speakCurrentFace();
      } else if (
        !checked &&
        !flipped &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.length === 1 &&
        !['1', '2', '3', 'z', 'b'].includes(k)
      ) {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checked, flipped, inputVal, deck.length, flipCard, rateVocab, resetCardState, speakCurrentFace]);

  return (
    <section className="tab-panel active">
      <div className="cozy-compact-wrap">
        {/* Single unified cloud flashcard (toolbar integrated cleanly at top) */}
        <div
          className="cozy-flashcard-box"
          onClick={e => {
            const el = e.target as HTMLElement;
            if (el.closest('button') || el.closest('form') || el.closest('input') || el.closest('[role="listbox"]')) return;
            flipCard();
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2 pb-2.5 border-b border-black/[0.05]">
            <div className="flex items-center gap-2">
              <CozySelect
                ariaLabel="Chọn chủ đề từ vựng"
                value={topic}
                options={topics}
                onChange={selectTopic}
              />
              {isMastered && (
                <span className="inline-flex items-center rounded-full bg-[#f4f5f7] px-2.5 py-1 text-[11px] font-semibold text-[#52525b]">
                  ✓ Đã thuộc
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f4f5f7] px-3 py-1.5 text-[12px] font-semibold text-[#111827] transition-colors hover:bg-[#e9ecef]"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  setSpeed(s => (s === 1.0 ? 0.8 : 1.0));
                }}
                title="Đổi tốc độ đọc"
              >
                <Icon name="gauge" className="ico-sm" />
                <span>{speed.toFixed(1)}x</span>
              </button>
              <button
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#eef0f3] px-3.5 py-1.5 text-[12px] font-semibold text-[#111827] transition-colors hover:bg-[#e2e6eb]"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  speakCurrentFace();
                }}
                title="Nghe phát âm (R)"
              >
                <Icon name="volume" className="ico-sm" />
                <span>Nghe</span>
              </button>
            </div>
          </div>
          {!flipped ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#f4f5f7] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#52525b]">
                  {current.topic}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#eef0f3] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#18181b]">
                  {pos.label}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-center gap-2.5">
                <span className="text-[26px] font-extrabold tracking-tight text-[#111827]">
                  {current.word}
                </span>
                <span className="text-[13px] font-normal text-[#6b7280]">{current.ipa}</span>
              </div>

              <form
                className={`mt-0.5 flex w-full max-w-[440px] items-center rounded-full bg-[#f4f5f7] p-1.5 pl-4 transition-all focus-within:bg-[#eef0f3] ${
                  status === 'ok' ? 'bg-emerald-50 ring-2 ring-emerald-400/50' : ''
                } ${status === 'err' ? 'bg-red-50 ring-2 ring-red-400/50' : ''} ${
                  shake ? 'anim-shake' : ''
                }`}
                onSubmit={handleCheck}
                autoComplete="off"
              >
                <input
                  ref={inputRef}
                  type="text"
                  className="w-full bg-transparent text-[14px] text-[#111827] placeholder:text-[#9ca3af] outline-none disabled:opacity-70"
                  value={inputVal}
                  disabled={checked}
                  onChange={e => setInputVal(e.target.value)}
                  placeholder="Gõ nghĩa tiếng Việt..."
                />
                <button
                  type="submit"
                  className="shrink-0 cursor-pointer rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.06)] transition-all hover:bg-[#fafafa] active:scale-[0.97]"
                >
                  Kiểm tra
                </button>
              </form>

              {status !== 'idle' && (
                <div className={`fc-feedback !min-h-0 !mt-0 text-xs ${status === 'ok' ? 'ok' : 'err'}`}>
                  {status === 'ok' ? (
                    <>
                      <Icon name="check" className="ico-sm" /> Chuẩn xác! &quot;{current.meaning}&quot; (+10 XP)
                    </>
                  ) : (
                    <>
                      <Icon name="x" className="ico-sm" /> Đáp án: <strong>{current.meaning}</strong>{' '}
                      <button type="button" className="override-btn" onClick={handleOverride}>
                        Đúng nghĩa
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-lg font-extrabold text-[#111827]">{current.meaning}</span>
                <span className="text-xs font-medium text-[#6b7280]">({current.word})</span>
              </div>

              <div className="fc-en !text-sm">
                {annotatedTokens.map((tok, i) => (
                  <span
                    key={`${tok.word}-${i}`}
                    className={`w-tok ${tok.cls} ${tok.isTarget ? 'is-target' : ''}`}
                  >
                    <span className="w-txt">{tok.word}</span>
                    <span className="w-pos">{tok.tag}</span>
                  </span>
                ))}
              </div>
              <p className="text-xs italic text-[#6b7280]">{current.viExample}</p>
            </div>
          )}
        </div>

        {/* Compact SRS pills */}
        <div className="cozy-srs-row">
          <button className="cozy-srs-pill is-hard" type="button" onClick={() => rateVocab('hard')}>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f3f5] text-[11px] font-semibold text-[#52525b]">
              1
            </span>
            <span>Quên / Khó</span>
          </button>
          <button className="cozy-srs-pill is-good" type="button" onClick={() => rateVocab('good')}>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f3f5] text-[11px] font-semibold text-[#52525b]">
              2
            </span>
            <span>Hơi nhớ (+5)</span>
          </button>
          <button className="cozy-srs-pill is-easy" type="button" onClick={() => rateVocab('easy')}>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f3f5] text-[11px] font-semibold text-[#52525b]">
              3
            </span>
            <span>Thuộc làu (+10)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
