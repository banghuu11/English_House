'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ListeningQuestion, UserProgress } from '@/types/toeic';
import { LISTENING_DATA } from '@/data/listening';
import { addMistakeUnique, shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { Icon } from '@/components/Icons';
import { CozySelect } from '@/components/ui/CozySelect';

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
  const [status, setStatus] = useState('Nhấn Phát để nghe câu hỏi và 3 đáp án A, B, C (ẩn chữ)');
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
    setStatus('Đã phát xong! Chọn đáp án A, B hoặc C bên dưới.');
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
    if (nextIdx >= deck.length) {
      setDeck(d => shuffle(d));
      setIdx(0);
    } else {
      setIdx(nextIdx);
    }
    setStatus('Nhấn Phát để nghe câu hỏi và 3 đáp án A, B, C (ẩn chữ)');
  };

  return (
    <section className="tab-panel active">
      <div className="cozy-compact-wrap">
        {/* Single unified cloud card */}
        <div className="cozy-flashcard-box">
          <div className="mb-3 flex items-center justify-between gap-2 pb-2.5 border-b border-black/[0.05]">
            <CozySelect
              ariaLabel="Chọn dạng câu hỏi Part 2"
              value={filterType}
              options={types}
              onChange={t => {
                setFilterType(t);
                setDeck(
                  t === 'Tất cả'
                    ? shuffle(LISTENING_DATA)
                    : shuffle(LISTENING_DATA.filter(l => l.type === t))
                );
                resetQuestion(0);
              }}
            />
            <button
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f4f5f7] px-3 py-1.5 text-[12px] font-semibold text-[#111827] transition-colors hover:bg-[#e9ecef]"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setSpeed(s => (s === 0.95 ? 0.8 : 0.95));
              }}
            >
              <Icon name="gauge" className="ico-sm" />
              <span>{speed.toFixed(2)}x</span>
            </button>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className={`visualizer !mb-0 !h-8 ${playing ? 'playing' : ''}`}>
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>

            <p className="text-[13px] text-[#52525b]">{status}</p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => playSequence(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#eef0f3] px-5 py-2 text-[13px] font-semibold text-[#111827] transition-all hover:bg-[#e2e6eb] active:scale-[0.98]"
              >
                <Icon name="play" className="ico-sm" />
                <span>Phát câu hỏi + A, B, C</span>
              </button>
              <button
                type="button"
                onClick={() => playSequence(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f4f5f7] px-4 py-2 text-[13px] font-medium text-[#52525b] transition-all hover:bg-[#e9ecef] hover:text-[#111827] active:scale-[0.98]"
              >
                <Icon name="rotate" className="ico-sm" />
                <span>Nghe lại câu hỏi</span>
              </button>
            </div>

            {locked && (
              <div className="mt-1 w-full rounded-2xl bg-[#f4f5f7] px-4 py-3 text-left text-[12.5px] leading-relaxed text-[#18181b]">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      chosen === q.answer ? 'text-[#111827]' : 'text-red-600'
                    }`}
                  >
                    <Icon name={chosen === q.answer ? 'check' : 'x'} className="ico-sm" />
                    {chosen === q.answer ? `Nghe chuẩn! (${q.type}) +15 XP` : `Chưa đúng (${q.type})`}
                  </span>
                  <button
                    type="button"
                    onClick={() => resetQuestion(idx + 1)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1 text-[12px] font-semibold text-[#111827] shadow-xs hover:bg-[#fafafa]"
                  >
                    <span>Câu tiếp</span>
                    <Icon name="arrow-right" className="ico-sm" />
                  </button>
                </div>
                <div className="space-y-0.5 text-[#3f3f46]">
                  <div>
                    <strong>Q:</strong> {q.question}{' '}
                    <span className="text-[#71717a]">({q.viQuestion})</span>
                  </div>
                  {q.options.map((opt, i) => (
                    <div key={opt} className={i === q.answer ? 'font-bold text-[#111827]' : ''}>
                      {opt} <span className="text-[#71717a]">({q.viOptions[i]})</span>
                    </div>
                  ))}
                </div>
                <p className="mt-1.5 text-[12px] text-[#52525b]">
                  <strong>Mẹo:</strong> {q.tip}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Clean 3-pill answer row */}
        <div className="cozy-srs-row">
          {['A', 'B', 'C'].map((letter, i) => {
            const isCorrect = locked && i === q.answer;
            const isWrong = locked && i === chosen && i !== q.answer;
            return (
              <button
                key={letter}
                type="button"
                disabled={locked}
                onClick={() => handleAnswer(i)}
                className={`cozy-srs-pill ${
                  isCorrect ? '!bg-emerald-50 !text-emerald-800 ring-2 ring-emerald-400/50' : ''
                } ${isWrong ? '!bg-red-50 !text-red-700 ring-2 ring-red-400/50 anim-shake' : ''}`}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f3f5] text-[11px] font-bold text-[#111827]">
                  {letter}
                </span>
                <span>Đáp án {letter}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
