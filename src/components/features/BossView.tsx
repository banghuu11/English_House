'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { UserProgress } from '@/types/toeic';
import { GRAMMAR_DATA } from '@/data/grammar';
import { LISTENING_DATA } from '@/data/listening';
import { addMistakeUnique, shuffle } from '@/lib/storage';
import { cancelSpeech, playBeep, speakText } from '@/lib/audio';
import { Icon } from '@/components/Icons';

interface BossQuestion {
  id: string;
  kind: 'part5' | 'part2';
  question: string;
  options: string[];
  answer: number;
  hack: string;
  spokenQuestion?: string;
  spokenOptions?: string[];
  correctText?: string;
  mistakeTitle?: string;
}

function buildBossQuestions(count: number): BossQuestion[] {
  const gCount = count === 20 ? 12 : 6;
  const lCount = count - gCount;

  const gQs: BossQuestion[] = shuffle(GRAMMAR_DATA)
    .slice(0, gCount)
    .map(g => ({
      id: g.id,
      kind: 'part5',
      question: `[Part 5] ${g.question}`,
      options: g.options,
      answer: g.answer,
      hack: g.hack
    }));

  const lQs: BossQuestion[] = shuffle(LISTENING_DATA)
    .slice(0, lCount)
    .map(l => ({
      id: l.id,
      kind: 'part2',
      question: `[Nghe Part 2 — ${l.type}] Nghe câu hỏi và 3 đáp án A, B, C rồi chọn đáp án đúng:`,
      spokenQuestion: l.question,
      spokenOptions: l.options,
      options: ['CHỌN ĐÁP ÁN A', 'CHỌN ĐÁP ÁN B', 'CHỌN ĐÁP ÁN C'],
      correctText: l.options[l.answer],
      mistakeTitle: `[Part 2] ${l.question}`,
      answer: l.answer,
      hack: `${l.viQuestion} — ${l.tip}`
    }));

  return shuffle([...gQs, ...lQs]);
}

interface BossViewProps {
  progress: UserProgress;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onToast: (msg: string) => void;
}

export function BossView({ progress, onUpdateProgress, onToast }: BossViewProps) {
  const [phase, setPhase] = useState<'intro' | 'active' | 'result'>('intro');
  const [totalCount, setTotalCount] = useState(10);
  const [questions, setQuestions] = useState<BossQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [stats, setStats] = useState({ part5: { ok: 0, total: 0 }, part2: { ok: 0, total: 0 } });
  const [timeLeft, setTimeLeft] = useState(210);
  const [audioStatus, setAudioStatus] = useState('');
  const playTokenRef = useRef(0);

  const playPart2 = useCallback(async (q: BossQuestion) => {
    if (!q.spokenQuestion || !q.spokenOptions) return;
    const token = ++playTokenRef.current;
    setAudioStatus('Đang đọc câu hỏi...');
    await speakText(q.spokenQuestion, 0.95);
    if (token !== playTokenRef.current) return;
    const labels = ['A', 'B', 'C'];
    for (let i = 0; i < q.spokenOptions.length; i++) {
      await new Promise(r => setTimeout(r, 380));
      if (token !== playTokenRef.current) return;
      setAudioStatus(`Đang đọc đáp án ${labels[i]}...`);
      await speakText(q.spokenOptions[i], 0.95);
      if (token !== playTokenRef.current) return;
    }
    setAudioStatus('Đã phát xong — Chọn A, B hoặc C!');
  }, []);

  const finishFight = useCallback(
    (finalScore: number, qLen: number, count: number) => {
      playTokenRef.current++;
      cancelSpeech();
      setPhase('result');
      const passed = qLen > 0 && finalScore / qLen >= 0.7;
      if (passed) {
        const bonusXp = count === 20 ? 100 : 50;
        playBeep(880, 0.25);
        onUpdateProgress(prev => ({
          ...prev,
          xp: prev.xp + bonusXp,
          daily: { ...prev.daily, boss: prev.daily.boss + 1 }
        }));
      } else {
        playBeep(220, 0.25);
      }
    },
    [onUpdateProgress]
  );

  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev > 1) return prev - 1;
        finishFight(score, questions.length, totalCount);
        return 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, finishFight, score, questions.length, totalCount]);

  useEffect(() => {
    return () => {
      playTokenRef.current++;
      cancelSpeech();
    };
  }, []);

  const startFight = (count: number) => {
    const qs = buildBossQuestions(count);
    setTotalCount(count);
    setQuestions(qs);
    setIdx(0);
    setScore(0);
    setStats({ part5: { ok: 0, total: 0 }, part2: { ok: 0, total: 0 } });
    setTimeLeft(count === 20 ? 420 : 210);
    setPhase('active');
    if (qs[0]?.kind === 'part2') playPart2(qs[0]);
  };

  const handleChoose = (chosenIdx: number) => {
    playTokenRef.current++;
    cancelSpeech();
    const q = questions[idx];
    const isCorrect = chosenIdx === q.answer;
    const nextScore = isCorrect ? score + 1 : score;

    setScore(nextScore);
    setStats(prev => ({
      ...prev,
      [q.kind]: {
        ok: prev[q.kind].ok + (isCorrect ? 1 : 0),
        total: prev[q.kind].total + 1
      }
    }));

    if (!isCorrect) {
      onUpdateProgress(prev => ({
        ...prev,
        mistakes: addMistakeUnique(prev.mistakes, {
          id: q.id,
          question: q.mistakeTitle || q.question,
          correctText: q.correctText || q.options[q.answer],
          hack: q.hack
        })
      }));
    }

    const nextIdx = idx + 1;
    if (nextIdx < questions.length) {
      setIdx(nextIdx);
      if (questions[nextIdx].kind === 'part2') playPart2(questions[nextIdx]);
    } else {
      finishFight(nextScore, questions.length, totalCount);
    }
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const currentQ = questions[idx];
  const passed = questions.length > 0 && score / questions.length >= 0.7;

  return (
    <section className="tab-panel active">
      <div className="panel-header">
        <div>
          <div className="mono-label accent">MODULE 06 // ĐÁNH GIÁ NGHE &amp; ĐỌC CHUẨN ETS</div>
          <h2>ĐẤU BOSS 450 &amp; SỔ TAY LỖI SAI</h2>
        </div>
      </div>

      <div className="boss-grid">
        <div className="boss-card">
          {phase === 'intro' && (
            <div>
              <div className="mono-label accent">MIXED ASSESSMENT // CHUẨN ĐỀ THI PART 5 + NGHE PART 2</div>
              <h3>ĐÁNH GIÁ TỔNG HỢP VƯỢT MỐC 450</h3>
              <p className="muted-text">
                Bốc ngẫu nhiên từ kho chuẩn ETS: <strong>140 câu Đọc Part 5 + 80 câu Nghe Part 2</strong> (đúng format thi thật). Đạt từ <strong>70%</strong> trở lên để hạ Boss!
              </p>
              <div className="hero-actions">
                <button className="btn-primary" type="button" onClick={() => startFight(10)}>
                  <Icon name="swords" /> SPRINT 10 CÂU (3.5 PHÚT)
                </button>
                <button className="btn-secondary" type="button" onClick={() => startFight(20)}>
                  <Icon name="flame" /> MINI-TEST 20 CÂU (7 PHÚT)
                </button>
              </div>
            </div>
          )}

          {phase === 'active' && currentQ && (
            <div>
              <div className="boss-hud">
                <span className="mono-label">
                  CÂU {idx + 1} / {questions.length}
                </span>
                <span className="boss-timer">
                  {mins}:{secs}
                </span>
              </div>

              {currentQ.kind === 'part2' && (
                <div className="mb-3 flex flex-wrap items-center gap-3 rounded-2xl bg-[#f4f5f7] px-4 py-2.5">
                  <button
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-[#111827] shadow-xs hover:bg-[#fafafa]"
                    type="button"
                    onClick={() => playPart2(currentQ)}
                  >
                    <Icon name="volume" className="ico-sm" /> Nghe lại câu hỏi + A, B, C
                  </button>
                  <span className="text-[12px] font-medium text-[#52525b]">{audioStatus}</span>
                </div>
              )}

              <p className="quiz-question">{currentQ.question}</p>
              <div className="options-grid">
                {currentQ.options.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    className={`opt-btn ${currentQ.kind === 'part2' ? 'blind-btn' : ''}`}
                    onClick={() => handleChoose(i)}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'result' && (
            <div>
              <div className="mono-label accent">KẾT QUẢ ĐÁNH GIÁ NGHE &amp; ĐỌC</div>
              <div className="score-big">
                {score} / {questions.length}
              </div>
              <div className="boss-breakdown">
                <div className="boss-stat-chip">
                  <span className="k">PART 5 (ĐỌC)</span>
                  <span className="v">
                    {stats.part5.ok}/{stats.part5.total}
                  </span>
                </div>
                <div className="boss-stat-chip">
                  <span className="k">PART 2 (NGHE)</span>
                  <span className="v">
                    {stats.part2.ok}/{stats.part2.total}
                  </span>
                </div>
              </div>
              <p className="hero-sub">
                {passed ? (
                  <>
                    <strong>HẠ GỤC BOSS!</strong> Cả Nghe lẫn Đọc đều ổn định, đủ sức vượt mốc 450 TOEIC. +{totalCount === 20 ? 100 : 50} XP!
                  </>
                ) : (
                  <>
                    <strong>CHƯA ĐỦ ĐÔ!</strong> Xem kỹ kỹ năng nào đang yếu ở bảng trên và ôn lại các câu sai trong Sổ Tay Lỗi Sai bên cạnh nhé!
                  </>
                )}
              </p>
              <button className="btn-primary" type="button" onClick={() => startFight(totalCount)}>
                <Icon name="rotate" /> ĐÁNH LẠI
              </button>
            </div>
          )}
        </div>

        <div className="vault-card">
          <div className="card-header">
            <div>
              <div className="mono-label crimson">SỔ TAY LỖI SAI</div>
              <h3>CÂU LÀM SAI GẦN ĐÂY</h3>
            </div>
            <button
              className="chip-btn"
              type="button"
              onClick={() => {
                onUpdateProgress(prev => ({ ...prev, mistakes: [] }));
                onToast('Đã dọn sạch Sổ Tay Lỗi Sai');
              }}
            >
              Xóa tất cả
            </button>
          </div>

          <div className="mistake-list">
            {progress.mistakes.length === 0 ? (
              <p className="muted-text">Chưa có lỗi sai nào. Quá sạch sẽ!</p>
            ) : (
              progress.mistakes.map(m => (
                <div key={m.id} className="mistake-item">
                  <div className="mistake-q">{m.question}</div>
                  <div className="mistake-ans">Đáp án đúng: {m.correctText}</div>
                  <div className="mistake-hack">
                    <Icon name="lightbulb" className="accent" /> {m.hack}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
