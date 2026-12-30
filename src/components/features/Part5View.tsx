'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { GrammarQuestion, UserProgress } from '@/types/toeic';
import { GRAMMAR_DATA } from '@/data/grammar';
import { addMistakeUnique, shuffle } from '@/lib/storage';
import { playBeep, speakText } from '@/lib/audio';
import { Icon } from '@/components/Icons';

const P5_CATEGORY_TIPS: Record<string, string> = {
  'Từ loại (Word Form)':
    '<strong>Đuôi nhanh:</strong> Danh từ (<code>-tion, -sion, -ment, -ity, -ance, -ence, -ness</code>) • Tính từ (<code>-able, -ible, -ive, -ous, -ful, -ic</code>) • Trạng từ (<code>-ly</code>).<br/><strong>Ngoại lệ bẫy ETS:</strong> <code>proposal, approval, arrival, renewal, manual</code> (đuôi <code>-al</code> là <strong>DANH TỪ</strong>) • <code>timely, costly, friendly, monthly, daily</code> (đuôi <code>-ly</code> là <strong>TÍNH TỪ</strong>).<br/><strong>Vị trí vàng:</strong> <code>a/an/the/your + N</code> • <code>Động từ thường + Adv</code> • <code>Adv + Adj</code> • <code>be/become + Adj</code> (hoặc <code>be + Adv + V3</code>).',
  'Thì & Bị động':
    '<strong>Dấu hiệu thì chuẩn ETS:</strong> <code>since/for/over the past...</code> → HTHT (<code>has/have V3</code>) • <code>yesterday/ago/last</code> → QKĐ (<code>V2/ed</code>) • <code>next/tomorrow</code> → <code>will V</code> • <code>right now/currently</code> → HTTD (<code>is/are V-ing</code>) • <code>by + tương lai</code> → <code>will have V3</code> • <code>by the time + V2/ed</code> → QKHT (<code>had V3</code>).<br/><strong>Mẹo Bị động:</strong> Chủ ngữ là VẬT + sau chỗ trống KHÔNG có tân ngữ (hoặc có <code>by...</code>) → chốt <code>be + V3/ed</code>.',
  'Giới từ (Prepositions)':
    '<strong>Thời gian:</strong> <code>AT + giờ</code> • <code>ON + Thứ/Ngày</code> (kể cả <code>on Monday morning</code>) • <code>IN + Tháng/Năm/Mùa</code> • <code>BY + hạn chót</code> vs <code>UNTIL + kéo dài</code> • <code>WITHIN + khoảng thời gian</code> (trong vòng) • <code>DURING + Danh từ</code>.<br/><strong>Địa điểm & Email:</strong> <code>between A and B</code> (2 vật) • <code>among</code> (≥3 vật) • <code>across from</code> (đối diện) • <code>throughout</code> (khắp nơi) • <code>regarding</code> (= about) • <code>without + V-ing</code>.',
  'Đại từ (Pronouns)':
    '<strong>Vị trí chuẩn:</strong> Trước Danh từ → Tính từ sở hữu (<code>my/their/its</code> — lưu ý <code>it’s</code> = it is!) • Sau Động từ/Giới từ → Tân ngữ (<code>me/us/him</code>) • Tự làm hoặc câu đã đủ S+V+O → Phản thân (<code>by himself/itself</code>) • So sánh không lặp N → <code>yours/mine/ones</code>.<br/><strong>Mẹo ETS:</strong> <code>Anyone who + V ít</code> vs <code>Those who + V nhiều</code> • <code>Whoever + V ít</code> • 2 đối tượng qua lại → <code>each other</code>.',
  'Liên từ (Conjunctions)':
    '<strong>Sau chỗ trống là Cụm Danh từ:</strong> dùng <code>Despite / In spite of / Because of / Due to / During</code>.<br/><strong>Sau chỗ trống là Mệnh đề (S+V):</strong> dùng <code>Although / Even though / Because / If / Unless / Once / In case / Whether / Provided that / As long as</code>.<br/><strong>Cặp song song:</strong> <code>Both...and</code> • <code>Not only...but also</code> • <code>Either...or</code> • <code>Neither...nor</code>.',
  'Động từ (Verbs)':
    '<strong>Đi với TO V:</strong> <code>be required to, decide to, fail to, encourage O to, plan to, agree to</code>.<br/><strong>Đi với V-ing:</strong> Sau mọi <strong>giới từ</strong> (<code>for, without, by</code>), <code>avoid / suggest / consider + V-ing</code>.<br/><strong>Bẫy tủ ETS:</strong> <code>look forward to + V-ing</code> và <code>be committed to + V-ing</code>! • <code>help + O + V nguyên mẫu</code>.',
  'So sánh & MĐQH':
    '<strong>So sánh:</strong> Có <code>than</code> → hơn (<code>-er / more</code>, nhấn mạnh bằng <code>much/far</code>) • Có <code>the ... ever</code> → nhất (<code>-est / most</code>) • <code>as + Adj/Adv nguyên mẫu + as</code> • So sánh kép: <code>The + hơn..., the + hơn...</code>.<br/><strong>MĐQH:</strong> Người + V → <code>who</code> • Vật → <code>which</code> • Giữa 2 Danh từ (sở hữu) → <code>whose</code> • Nơi chốn + đủ S+V → <code>where</code>.',
  'Cụm từ & Từ vựng ETS':
    '<strong>Cụm giới từ tủ ETS:</strong> <code>comply WITH</code> • <code>prior TO</code> • <code>due TO</code> • <code>in charge OF</code> • <code>take advantage OF</code> • <code>regardless OF</code> • <code>in spite OF</code> • <code>subject TO change</code> • <code>on behalf OF</code> • <code>in addition TO</code> • <code>in accordance WITH</code> • <code>compatible WITH</code> • <code>result IN (+ hậu quả)</code> • <code>eligible FOR</code> • <code>familiar WITH</code> • <code>carry OUT</code>.',
  'Lượng từ & S-V':
    '<strong>Luôn chia V số ít:</strong> <code>Every/Each + N</code> (kể cả <code>Every A and B</code>) • <code>The number of + N nhiều</code> • <code>Neither of the two</code> • Danh từ không đếm được (<code>equipment, information, assistance</code>).<br/><strong>Chia V số nhiều:</strong> <code>A number of + N nhiều</code> • <code>Several + N nhiều</code> • <code>Either A or B / Neither A nor B</code> chia theo <strong>B</strong>.<br/><strong>Đếm được vs Không đếm được:</strong> <code>few/many/several + N nhiều</code> • <code>little/much + N không đếm được</code> • <code>another + N ít</code>.'
};

interface Part5ViewProps {
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onToast: (msg: string) => void;
  onXpFloat: (label: string) => void;
}

export function Part5View({ onUpdateProgress, onToast, onXpFloat }: Part5ViewProps) {
  const [category, setCategory] = useState('Tất cả');
  const [deck, setDeck] = useState<GrammarQuestion[]>(() => shuffle(GRAMMAR_DATA));
  const [idx, setIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [comboPop, setComboPop] = useState(false);

  const categories = useMemo(
    () => ['Tất cả', ...Array.from(new Set(GRAMMAR_DATA.map(g => g.category)))],
    []
  );

  const q = deck[idx % deck.length] || GRAMMAR_DATA[0];
  const locked = chosen !== null;

  const nextQuestion = useCallback(() => {
    setChosen(null);
    setIdx(prev => (prev + 1) % deck.length);
  }, [deck.length]);

  const answer = useCallback(
    (optIdx: number) => {
      if (chosen !== null) return;
      setChosen(optIdx);
      const isCorrect = optIdx === q.answer;

      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setComboPop(true);
        window.setTimeout(() => setComboPop(false), 320);
        const gained = 10 + Math.min(nextCombo * 2, 10);
        playBeep(740, 0.1);
        onXpFloat(nextCombo >= 2 ? `COMBO x${nextCombo} • +${gained} XP` : `+${gained} XP`);
        if (nextCombo >= 3) onToast(`COMBO x${nextCombo}! Đang vào form!`);
        onUpdateProgress(prev => ({
          ...prev,
          xp: prev.xp + gained,
          p5Answered: prev.p5Answered + 1,
          p5Correct: prev.p5Correct + 1,
          daily: { ...prev.daily, p5: prev.daily.p5 + 1 }
        }));
      } else {
        setCombo(0);
        playBeep(240, 0.18);
        onUpdateProgress(prev => ({
          ...prev,
          p5Answered: prev.p5Answered + 1,
          daily: { ...prev.daily, p5: prev.daily.p5 + 1 },
          mistakes: addMistakeUnique(prev.mistakes, {
            id: q.id,
            question: q.question,
            correctText: q.options[q.answer],
            hack: q.hack
          })
        }));
      }
    },
    [chosen, combo, onToast, onUpdateProgress, onXpFloat, q]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (!locked) {
        if (k === '1' || k === 'a') answer(0);
        else if (k === '2' || k === 'b') answer(1);
        else if (k === '3' || k === 'c') answer(2);
        else if (k === '4' || k === 'd') answer(3);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        nextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locked, answer, nextQuestion]);

  const correctWord = q.options[q.answer].replace(/^[A-D]\.\s*/, '');
  const filledHtml = useMemo(() => {
    if (correctWord.includes(' / ') && (q.question.match(/_____/g) || []).length >= 2) {
      const parts = correctWord.split(' / ');
      return q.question
        .replace('_____', `<span class="p5-ans-hl">${parts[0]}</span>`)
        .replace('_____', `<span class="p5-ans-hl">${parts[1]}</span>`);
    }
    if (q.question.includes('_____')) {
      return q.question.replace('_____', `<span class="p5-ans-hl">${correctWord}</span>`);
    }
    return `${q.question} → <span class="p5-ans-hl">${correctWord}</span>`;
  }, [q.question, correctWord]);

  const speakCorrectSentence = () => {
    const clean = correctWord.replace(/\s*\/\s*/g, ' ');
    const fullText = q.question.replace('_____', clean).replace('_____', '');
    speakText(fullText, 0.95);
  };

  return (
    <section className="tab-panel active">
      <div className="panel-header">
        <div>
          <div className="mono-label accent">MODULE 03 // ĂN ĐIỂM NHANH 5 GIÂY</div>
          <h2>BẮN TỈA PART 5</h2>
        </div>
        <div className="audio-controls">
          <button
            className="chip-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setDeck(d => shuffle(d));
              setIdx(0);
              setChosen(null);
              onToast(`Đã trộn ngẫu nhiên ${deck.length} câu Part 5!`);
            }}
          >
            <Icon name="shuffle" />
            <span>TRỘN CÂU</span>
          </button>
          <div className="combo-box">
            <span className="mono-label">COMBO</span>
            <span className={`combo-val ${comboPop ? 'anim-pop' : ''}`}>x{combo}</span>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        {categories.map(c => (
          <button
            key={c}
            type="button"
            className={`filter-pill ${category === c ? 'active' : ''}`}
            onClick={() => {
              setCategory(c);
              setDeck(c === 'Tất cả' ? shuffle(GRAMMAR_DATA) : shuffle(GRAMMAR_DATA.filter(g => g.category === c)));
              setIdx(0);
              setChosen(null);
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="quiz-card">
        <div className="quiz-meta">
          <span className="topic-tag">{q.category}</span>
          <span className="mono-label">
            CÂU {(idx % deck.length) + 1} / {deck.length}
          </span>
        </div>

        <p className="quiz-question">{q.question}</p>

        <div className="options-grid">
          {q.options.map((opt, i) => {
            const cls = locked
              ? i === q.answer
                ? 'correct'
                : i === chosen
                  ? 'wrong anim-shake'
                  : ''
              : '';
            return (
              <button
                key={opt}
                type="button"
                disabled={locked}
                className={`opt-btn ${cls}`}
                onClick={() => answer(i)}
              >
                {opt}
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
                  <Icon name="check" /> CHUẨN XÁC! (COMBO x{combo}) — MẸO GIẢI 5 GIÂY
                </>
              ) : (
                <>
                  <Icon name="x" /> DÍNH BẪY RỒI — ĐÃ LƯU VÀO SỔ TAY LỖI SAI
                </>
              )}
            </div>
            <div className="p5-filled-sentence">
              <span className="mono-label" style={{ display: 'block', marginBottom: 4 }}>
                CÂU HOÀN CHỈNH
              </span>
              <span dangerouslySetInnerHTML={{ __html: filledHtml }} />
            </div>
            <p className="p5-explain-body">
              <strong style={{ color: 'var(--accent)' }}>Giải thích dễ hiểu:</strong> {q.hack}
            </p>
            <div className="audio-btn-group" style={{ justifyContent: 'flex-start' }}>
              <button className="btn-primary" type="button" onClick={nextQuestion}>
                CÂU TIẾP THEO (ENTER) <Icon name="arrow-right" />
              </button>
              <button
                className="chip-btn cyan-btn"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  speakCorrectSentence();
                }}
              >
                <Icon name="volume" /> NGHE CÂU ĐÚNG
              </button>
            </div>
          </div>
        )}

        <div className="p5-tip-card">
          <div className="p5-tip-head">
            <span className="mono-label stat-inline">
              <Icon name="lightbulb" /> BÍ KÍP CHUYÊN ĐỀ
            </span>
            <span className="mono-label">{q.category}</span>
          </div>
          <div
            className="p5-tip-body"
            dangerouslySetInnerHTML={{
              __html:
                P5_CATEGORY_TIPS[q.category] ||
                'Đọc kỹ từ đứng ngay trước và ngay sau chỗ trống để xác định cấu trúc câu.'
            }}
          />
        </div>
      </div>
    </section>
  );
}
