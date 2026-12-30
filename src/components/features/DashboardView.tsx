'use client';

import React from 'react';
import type { TabId, UserProgress } from '@/types/toeic';
import { VOCAB_DATA } from '@/data/vocab';
import { calcEstimatedScore } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '@/components/Icons';

interface DashboardViewProps {
  progress: UserProgress;
  dbConnected: boolean;
  onJump: (tab: TabId) => void;
}

export function DashboardView({ progress, dbConnected, onJump }: DashboardViewProps) {
  const score = calcEstimatedScore(progress);
  const pct = Math.min(100, Math.round((score / 600) * 100));
  const diff = 450 - score;
  const p5Acc = progress.p5Answered ? Math.round((progress.p5Correct / progress.p5Answered) * 100) : 0;
  const p2Acc = progress.p2Answered ? Math.round((progress.p2Correct / progress.p2Answered) * 100) : 0;

  const missions = [
    { title: 'Ôn 10 thẻ Từ vựng 450', cur: progress.daily.vocab, target: 10 },
    { title: 'Bắn tỉa 8 câu Part 5', cur: progress.daily.p5, target: 8 },
    { title: 'Luyện nghe 4 câu Part 2', cur: progress.daily.p2, target: 4 },
    { title: 'Chép chính tả 5 câu Listening', cur: progress.daily.dictation || 0, target: 5 },
    { title: 'Thắng 1 trận Đấu Boss 450', cur: progress.daily.boss, target: 1 }
  ];

  return (
    <section className="tab-panel active">
      <Card className="hero-card">
        <div className="hero-info">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="mono-label accent">MISSION // CHINH PHỤC TOEIC 450</span>
            <Badge variant={dbConnected ? 'default' : 'outline'}>
              <Icon name="database" className="ico-sm" />
              {dbConnected ? 'PostgreSQL Synced' : 'Local Cache'}
            </Badge>
          </div>
          <h1>
            KHÔNG XAO NHÃNG.
            <br />
            CÀY ĐÚNG TRỌNG TÂM.
          </h1>
          <p className="hero-sub">
            Để vượt <strong>450 TOEIC</strong> nhanh nhất: ăn trọn <strong>Từ vựng cốt lõi</strong>,{' '}
            <strong>Part 5 (Từ loại / Thì / Giới từ)</strong> và <strong>Part 2 (Nghe câu hỏi Wh-)</strong>. Không lan man.
          </p>
          <div className="hero-actions">
            <Button onClick={() => onJump('vocab')}>
              <Icon name="zap" /> CÀY TỪ VỰNG NGAY
            </Button>
            <Button variant="secondary" onClick={() => onJump('part5')}>
              <Icon name="target" /> BẮN TỈA PART 5
            </Button>
            <Button variant="secondary" onClick={() => onJump('part2')}>
              <Icon name="headphones" /> NGHE PART 2
            </Button>
          </div>
        </div>

        <div className="score-panel">
          <div className="mono-label">ƯỚC LƯỢNG ĐIỂM HIỆN TẠI</div>
          <div className="score-big">{score}</div>
          <div className="score-target-row">
            <span>0</span>
            <span className="accent">MỤC TIÊU: 450</span>
            <span>600</span>
          </div>
          <Progress value={pct} markerPercent={75} />
          <div className="score-meta">
            {diff <= 0
              ? 'ĐÃ ĐẠT CHUẨN 450 TOEIC! Tiếp tục giữ phong độ và làm Boss Fight.'
              : `Còn cách mục tiêu ${diff} điểm — Bật Zen Mode lên và cày đúng trọng tâm!`}
          </div>
        </div>
      </Card>

      <div className="grid-3">
        <Card className="metric-card" onClick={() => onJump('vocab')} role="button" tabIndex={0}>
          <div className="mono-label">TỪ VỰNG ĐÃ THUỘC</div>
          <div className="metric-val">
            {progress.masteredVocab.length} / {VOCAB_DATA.length}
          </div>
          <div className="metric-sub">250 từ &amp; cụm từ chuẩn ETS / 600 Essential</div>
        </Card>
        <Card className="metric-card" onClick={() => onJump('part5')} role="button" tabIndex={0}>
          <div className="mono-label">ĐỘ CHÍNH XÁC PART 5</div>
          <div className="metric-val">{p5Acc}%</div>
          <div className="metric-sub">{progress.p5Answered} câu đã giải</div>
        </Card>
        <Card className="metric-card" onClick={() => onJump('part2')} role="button" tabIndex={0}>
          <div className="mono-label">PHẢN XẠ NGHE PART 2</div>
          <div className="metric-val">{p2Acc}%</div>
          <div className="metric-sub">{progress.p2Answered} câu đã nghe</div>
        </Card>
      </div>

      <Card className="missions-card">
        <div className="card-header">
          <div>
            <div className="mono-label accent">DAILY PROTOCOL</div>
            <h2>NHIỆM VỤ HÔM NAY</h2>
          </div>
          <Badge variant="secondary">{progress.xp} XP</Badge>
        </div>
        <div className="mission-list">
          {missions.map(m => {
            const done = m.cur >= m.target;
            return (
              <div key={m.title} className={`mission-item ${done ? 'done' : ''}`}>
                <span className="mission-title stat-inline">
                  <Icon name={done ? 'check' : 'circle'} className={done ? 'accent' : ''} /> {m.title}
                </span>
                <span className="mission-prog">
                  {Math.min(m.cur, m.target)} / {m.target}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
