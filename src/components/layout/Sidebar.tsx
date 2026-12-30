'use client';

import React from 'react';
import type { TabId } from '@/types/toeic';
import { Icon } from '@/components/Icons';

const NAV_ITEMS: { id: TabId; code: string; label: string }[] = [
  { id: 'dashboard', code: '01', label: 'TỔNG QUAN' },
  { id: 'vocab', code: '02', label: 'TỪ VỰNG 450' },
  { id: 'part5', code: '03', label: 'BẮN TỈA PART 5' },
  { id: 'part2', code: '04', label: 'PHẢN XẠ PART 2' },
  { id: 'dictation', code: '05', label: 'CHÉP CHÍNH TẢ' },
  { id: 'boss', code: '06', label: 'ĐẤU BOSS & LỖI SAI' },
  { id: 'library', code: '07', label: 'BÍ KÍP & TÀI LIỆU' }
];

interface SidebarProps {
  activeTab: TabId;
  collapsed: boolean;
  mistakeCount: number;
  dailyQuote: string;
  onSelectTab: (tab: TabId) => void;
  onToggleCollapse: () => void;
  onResetProgress: () => void;
}

export function Sidebar({
  activeTab,
  collapsed,
  mistakeCount,
  dailyQuote,
  onSelectTab,
  onToggleCollapse,
  onResetProgress
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-head">
          <span className="mono-label sidebar-title">ĐIỀU HƯỚNG</span>
          <button
            className="icon-btn nav-close-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onToggleCollapse();
            }}
            title={collapsed ? 'Mở rộng thanh điều hướng (Phím B)' : 'Thu gọn thanh điều hướng (Phím B)'}
          >
            <Icon name={collapsed ? 'panel-open' : 'panel-close'} />
          </button>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              title={`${item.code}. ${item.label}`}
              onClick={() => onSelectTab(item.id)}
            >
              <span className="nav-code">{item.code}</span>
              <span className="nav-label">{item.label}</span>
              {item.id === 'boss' && mistakeCount > 0 && (
                <span className="mistake-badge">{mistakeCount}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="quote-box">
          <div className="mono-label accent">// CHÂM NGÔN CHIẾN</div>
          <p>{dailyQuote}</p>
        </div>
        <button className="danger-link" type="button" onClick={onResetProgress}>
          Đặt lại tiến độ
        </button>
      </div>
    </aside>
  );
}
