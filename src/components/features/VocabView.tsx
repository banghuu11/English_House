'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UserProgress, VocabItem } from '@/types/toeic';
import { VOCAB_DATA } from '@/data/vocab';
import { shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { annotateSentence, formatPosBadge, isMeaningCorrect } from '@/lib/matching';
import { Icon } from '@/components/Icons';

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

      setIdx(prev => (prev + 1) % deck.length);
      resetCardState();
    },
    [idx, current, deck.length, onToast, onUpdateProgress, onXpFloat, resetCardState]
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
          setIdx(prev => (prev + 1) % deck.length);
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
        setIdx(prev => (prev + 1) % deck.length);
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
      <div className="panel-header">
        <div>
          <div className="mono-label accent">MODULE 02 // FLASHCARD TỐC ĐỘ CAO</div>
          <h2>TỪ VỰNG CỐT LÕI 450</h2>
        </div>
        <div className="filter-bar">
          {topics.map(t => (
            <button
              key={t}
              type="button"
              className={`filter-pill ${topic === t ? 'active' : ''}`}
              onClick={() => selectTopic(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="vocab-workspace">
        <div className="vocab-progress-row">
          <span className="mono-label">
            THẺ {(idx % deck.length) + 1} / {deck.length}
            {isMastered ? ' • ✓ ĐÃ THUỘC' : ''}
          </span>
          <div className="audio-controls">
            <button
              className="chip-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setDeck(d => shuffle(d));
                setIdx(0);
                resetCardState();
                onToast(`Đã trộn ngẫu nhiên ${deck.length} thẻ!`);
              }}
            >
              <Icon name="shuffle" />
              <span>TRỘN THẺ</span>
            </button>
            <button
              className="chip-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setSpeed(s => (s === 1.0 ? 0.8 : 1.0));
              }}
            >
              <Icon name="gauge" />
              <span>TỐC ĐỘ: {speed.toFixed(1)}x</span>
            </button>
            <button
              className="chip-btn cyan-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                speakCurrentFace();
              }}
            >
              <Icon name="volume" />
              <span>NGHE (R)</span>
            </button>
          </div>
        </div>

        <div
          className="flashcard-stage"
          onClick={e => {
            const el = e.target as HTMLElement;
            if (el.closest('button') || el.closest('form') || el.closest('input')) return;
            flipCard();
          }}
        >
          <div className={`flashcard ${flipped ? 'flipped' : ''}`}>
            <div className="flashcard-face flashcard-front">
              <span className="topic-tag">{current.topic}</span>
              <div className="fc-word">{current.word}</div>
              <div className="fc-ipa">{current.ipa}</div>
              <div className={`fc-type ${pos.cls}`}>{pos.label}</div>

              <form className="fc-input-row" onSubmit={handleCheck} autoComplete="off">
                <input
                  ref={inputRef}
                  type="text"
                  className={`fc-input ${status === 'ok' ? 'is-correct' : ''} ${status === 'err' ? 'is-wrong' : ''} ${shake ? 'anim-shake' : ''}`}
                  value={inputVal}
                  disabled={checked}
                  onChange={e => setInputVal(e.target.value)}
                  placeholder="Gõ nghĩa tiếng Việt (có hoặc không dấu)..."
                />
                <button type="submit" className="btn-primary fc-submit-btn">
                  KIỂM TRA
                </button>
              </form>

              <div className={`fc-feedback ${status === 'ok' ? 'ok' : status === 'err' ? 'err' : ''}`}>
                {status === 'ok' && (
                  <>
                    <Icon name="check" /> CHUẨN XÁC! &quot;{current.meaning}&quot; (+10 XP)
                  </>
                )}
                {status === 'err' && (
                  <>
                    <Icon name="x" /> Chưa khớp! Đáp án: <strong>{current.meaning}</strong>{' '}
                    <button type="button" className="override-btn" onClick={handleOverride}>
                      Nghĩa tương đương
                    </button>
                  </>
                )}
              </div>
              <div className="fc-hint">
                Nhấn <kbd>Enter</kbd> để chấm / nghe • <kbd>Space</kbd> hoặc chạm thẻ để lật nghĩa
              </div>
            </div>

            <div className="flashcard-face flashcard-back">
              <span className="topic-tag">{current.topic}</span>
              <div className="fc-meaning">{current.meaning}</div>
              <div className="fc-example-box">
                <div className="fc-en">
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
                <div className="pos-legend">
                  <span><i style={{ background: '#c8ff00' }} />Động từ</span>
                  <span><i style={{ background: '#38bdf8' }} />Danh từ</span>
                  <span><i style={{ background: '#fbbf24' }} />Tính từ</span>
                  <span><i style={{ background: '#c084fc' }} />Trạng từ</span>
                  <span><i style={{ background: '#fb923c' }} />Giới/Liên từ</span>
                </div>
                <p className="fc-vi">{current.viExample}</p>
              </div>
              <button
                className="chip-btn cyan-btn"
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  speakText(current.example, speed);
                }}
              >
                <Icon name="volume" />
                <span>NGHE CÂU VÍ DỤ (ENTER)</span>
              </button>
              <div className="fc-hint">
                Nhấn <kbd>Enter</kbd> để nghe ví dụ • <kbd>→</kbd> hoặc <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> để qua từ tiếp
              </div>
            </div>
          </div>
        </div>

        <div className="srs-actions">
          <button className="srs-btn srs-hard" type="button" onClick={() => rateVocab('hard')}>
            <kbd>1</kbd> QUÊN / KHÓ
            <span>Ôn lại sớm</span>
          </button>
          <button className="srs-btn srs-good" type="button" onClick={() => rateVocab('good')}>
            <kbd>2</kbd> HƠI NHỚ
            <span>+5 XP</span>
          </button>
          <button className="srs-btn srs-easy" type="button" onClick={() => rateVocab('easy')}>
            <kbd>3</kbd> THUỘC LÀU
            <span>Đánh dấu xong (+10 XP)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
