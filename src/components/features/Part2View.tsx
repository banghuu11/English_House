'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ListeningQuestion, UserProgress } from '@/types/toeic';
import { LISTENING_DATA } from '@/data/listening';
import { addMistakeUnique, shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { Icon } from '@/components/Icons';

interface Part2ViewProps {
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onToast: (msg: string) => void;
  onXpFloat: (label: string) => void;
}

export function Part2View({ onUpdateProgress, onToast, onXpFloat }: Part2ViewProps) {
  const [filterType, setFilterType] = useState('Tất cả');
  const [deck, setDeck] = useState<ListeningQuestion[]>(() => shuffle(LISTENING_DATA));
  const [idx, setIdx] = useState(0);
  const [speed, setSpeed] = useState(0.95);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('Nhấn PHÁT AUDIO để nghe câu hỏi và 3 đáp án A, B, C (ẩn chữ như thi thật)');
  const [chosen, setChosen] = useState<number | null>(null);
  const playTokenRef = useRef(0);

  const types = useMemo(
    () => ['Tất cả', ...Array.from(new Set(LISTENING_DATA.map(l => l.type)))],
    []
  );

  const q = deck[idx % deck.length] || LISTENING_DATA[0];
  const locked = chosen !== null;

  useEffect(() => {
    return () => {
      playTokenRef.current++;
      cancelSpeech();
    };
  }, []);

  const playSequence = async (questionOnly = false) => {
    const token = ++playTokenRef.current;
    setPlaying(true);
    setStatus('Đang đọc câu hỏi...');
    await speakText(q.question, speed);
    if (token !== playTokenRef.current) return;

    if (!questionOnly) {
      const labels = ['A', 'B', 'C'];
      for (let i = 0; i < q.options.length; i++) {
        await new Promise(r => setTimeout(r, 420));
        if (token !== playTokenRef.current) return;
        setStatus(`Đang đọc đáp án ${labels[i]}...`);
        await speakText(q.options[i], speed);
        if (token !== playTokenRef.current) return;
      }
    }

    setPlaying(false);
    setStatus('Đã phát xong! Hãy chọn A, B hoặc C.');
  };

  const handleAnswer = (optIdx: number) => {
    if (locked) return;
    playTokenRef.current++;
    cancelSpeech();
    setPlaying(false);
    setChosen(optIdx);

    const isCorrect = optIdx === q.answer;
    if (isCorrect) {
      playBeep(780, 0.12);
      onXpFloat('+15 XP');
      onUpdateProgress(prev => ({
        ...prev,
        xp: prev.xp + 15,
        p2Answered: prev.p2Answered + 1,
        p2Correct: prev.p2Correct + 1,
        daily: { ...prev.daily, p2: prev.daily.p2 + 1 }
      }));
    } else {
      playBeep(240, 0.18);
      onUpdateProgress(prev => ({
        ...prev,
        p2Answered: prev.p2Answered + 1,
        daily: { ...prev.daily, p2: prev.daily.p2 + 1 },
        mistakes: addMistakeUnique(prev.mistakes, {
          id: q.id,
          question: `[Part 2] ${q.question}`,
          correctText: q.options[q.answer],
          hack: q.tip
        })
      }));
    }
  };

  const resetQuestion = (nextIdx: number) => {
    playTokenRef.current++;
    cancelSpeech();
    setPlaying(false);
    setChosen(null);
    setIdx(nextIdx);
    setStatus('Nhấn PHÁT AUDIO để nghe câu hỏi và 3 đáp án A, B, C (ẩn chữ như thi thật)');
  };

  return (
    <section className="tab-panel active">
      <div className="panel-header">
        <div>
          <div className="mono-label cyan">MODULE 04 // NGHE MÙ KHÔNG CẦN NHÌN CHỮ</div>
          <h2>PHẢN XẠ NGHE PART 2</h2>
        </div>
        <div className="audio-controls">
          <button
            className="chip-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setDeck(d => shuffle(d));
              resetQuestion(0);
              onToast(`Đã trộn ngẫu nhiên ${deck.length} câu Part 2!`);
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
              setSpeed(s => (s === 0.95 ? 0.8 : 0.95));
            }}
          >
            <Icon name="gauge" />
            <span>TỐC ĐỘ: {speed.toFixed(2)}x</span>
          </button>
          <span className="mono-label">
            CÂU {(idx % deck.length) + 1} / {deck.length}
          </span>
        </div>
      </div>

      <div className="filter-bar">
        {types.map(t => (
          <button
            key={t}
            type="button"
            className={`filter-pill ${filterType === t ? 'active' : ''}`}
            onClick={() => {
              setFilterType(t);
              setDeck(t === 'Tất cả' ? shuffle(LISTENING_DATA) : shuffle(LISTENING_DATA.filter(l => l.type === t)));
              resetQuestion(0);
            }}
          >
            {t}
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
            <button className="btn-cyan" type="button" onClick={() => playSequence(false)}>
              <Icon name="play" /> PHÁT CÂU HỎI + A, B, C
            </button>
            <button className="btn-secondary" type="button" onClick={() => playSequence(true)}>
              <Icon name="rotate" /> NGHE LẠI CÂU HỎI
            </button>
          </div>
        </div>

        <div className="blind-options">
          {['CHỌN ĐÁP ÁN A', 'CHỌN ĐÁP ÁN B', 'CHỌN ĐÁP ÁN C'].map((label, i) => {
            const cls = locked
              ? i === q.answer
                ? 'correct'
                : i === chosen
                  ? 'wrong anim-shake'
                  : ''
              : '';
            return (
              <button
                key={label}
                type="button"
                disabled={locked}
                className={`opt-btn blind-btn ${cls}`}
                onClick={() => handleAnswer(i)}
              >
                {label}
              </button>
            );
          })}
        </div>

        {locked && (
          <div className="explanation-box">
            <div
              className="explain-title"
              style={{ color: chosen === q.answer ? 'var(--accent)' : 'var(--crimson)' }}
            >
              {chosen === q.answer ? (
                <>
                  <Icon name="check" /> NGHE CHUẨN! ({q.type}) +15 XP
                </>
              ) : (
                <>
                  <Icon name="x" /> CHƯA ĐÚNG ({q.type}) — XEM SCRIPT &amp; BẪY NGHE
                </>
              )}
            </div>
            <div className="script-reveal">
              <div>
                <strong>Q:</strong> {q.question} <span className="script-vi">({q.viQuestion})</span>
              </div>
              {q.options.map((opt, i) => (
                <div
                  key={opt}
                  style={i === q.answer ? { color: 'var(--accent)', fontWeight: 700 } : undefined}
                >
                  {opt} <span className="script-vi">({q.viOptions[i]})</span>
                </div>
              ))}
            </div>
            <p className="tip-text">
              <Icon name="lightbulb" className="accent" /> <strong>Mẹo:</strong> {q.tip}
            </p>
            <button
              className="btn-primary"
              type="button"
              onClick={() => resetQuestion((idx + 1) % deck.length)}
            >
              CÂU NGHE TIẾP THEO <Icon name="arrow-right" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
