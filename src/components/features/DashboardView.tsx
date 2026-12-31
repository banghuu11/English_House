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
    { title: 'Ôn 10 thẻ Từ vựng cốt lõi', cur: progress.daily.vocab, target: 10 },
    { title: 'Luyện 8 câu ngữ pháp Part 5', cur: progress.daily.p5, target: 8 },
    { title: 'Nghe phản xạ 4 câu Part 2', cur: progress.daily.p2, target: 4 },
    { title: 'Chép chính tả 5 câu Listening', cur: progress.daily.dictation || 0, target: 5 },
    { title: 'Hoàn thành 1 thử thách Tổng hợp', cur: progress.daily.boss, target: 1 }
  ];

  return (
    <section className="tab-panel active">
      <Card className="hero-card">
        <div className="hero-info">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="mono-label accent">HÀNH TRÌNH // TOEIC 450 NHẸ NHÀNG</span>
            <Badge variant={dbConnected ? 'default' : 'outline'}>
              <Icon name="database" className="ico-sm" />
              {dbConnected ? 'Đã đồng bộ Cloud' : 'Lưu cục bộ'}
            </Badge>
          </div>
          <h1>
            HỌC NHẸ NHÀNG.
            <br />
            TIẾN BỘ MỖI NGÀY.
          </h1>
          <p className="hero-sub">
            Mỗi khi bạn bắt đầu học <strong>Từ vựng</strong>, <strong>Part 5</strong> hay{' '}
            <strong>Nghe Part 2</strong>, người bạn nhỏ phía sau sẽ tự chèo thuyền trồng cây, câu cá &amp; hái lượm cùng bạn.
          </p>
          <div className="hero-actions">
            <Button onClick={() => onJump('vocab')}>
              <Icon name="zap" /> HỌC TỪ VỰNG NGAY
            </Button>
            <Button variant="secondary" onClick={() => onJump('part5')}>
              <Icon name="target" /> LUYỆN PART 5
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
              ? 'Tuyệt vời! Bạn đã đạt mốc 450 TOEIC — tiếp tục giữ chuỗi ngày học thật vui nhé.'
              : `Còn cách mục tiêu ${diff} điểm — cứ học chậm rãi mỗi ngày một chút là tới nơi!`}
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
