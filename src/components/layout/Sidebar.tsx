'use client';

import React from 'react';
import {
  BookOpen,
  Headphones,
  Keyboard,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Target,
  Trophy
} from 'lucide-react';
import type { TabId } from '@/types/toeic';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'vocab', label: 'Từ vựng 450', icon: BookOpen },
  { id: 'part5', label: 'Luyện Part 5', icon: Target },
  { id: 'part2', label: 'Nghe Part 2', icon: Headphones },
  { id: 'dictation', label: 'Chép chính tả', icon: Keyboard },
  { id: 'boss', label: 'Thử thách', icon: Trophy }
];

interface SidebarProps {
  activeTab: TabId;
  collapsed: boolean;
  mistakeCount: number;
  onSelectTab: (tab: TabId) => void;
  onToggleCollapse: () => void;
  onResetProgress: () => void;
}

export function Sidebar({
  activeTab,
  collapsed,
  mistakeCount,
  onSelectTab,
  onToggleCollapse,
  onResetProgress
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className={`mb-2 flex items-center ${collapsed ? 'justify-center' : 'justify-end'}`}>
          <button
            className={`cloud-nav-btn ${collapsed ? '!h-10 !w-10 !justify-center !p-0' : '!w-auto !px-2.5 !py-2'}`}
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onToggleCollapse();
            }}
            title={collapsed ? 'Mở rộng menu (Phím B)' : 'Thu gọn menu (Phím B)'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className={`nav-list ${collapsed ? 'items-center' : ''}`}>
          {NAV_ITEMS.map(item => {
            const NavIcon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`cloud-nav-btn ${active ? 'active' : ''} ${
                  collapsed ? '!h-10 !w-10 !justify-center !p-0' : ''
                }`}
                title={item.label}
                onClick={() => onSelectTab(item.id)}
              >
                <NavIcon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="nav-label">{item.label}</span>}
                {item.id === 'boss' && mistakeCount > 0 && (
                  <span className="mistake-badge">{mistakeCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {!collapsed && (
        <div className="mt-3 flex justify-center">
          <button
            className="cloud-nav-btn !w-auto !px-3 !py-1.5 text-[11px] opacity-80 hover:opacity-100"
            type="button"
            onClick={onResetProgress}
            title="Đặt lại tiến độ"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại</span>
          </button>
        </div>
      )}
    </aside>
  );
}
