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
    <aside className="sidebar" aria-label="Menu học tập">
      <div className="flex flex-col items-start gap-2">
        {/* Toggle button — icon stays locked in exact same X/Y position */}
        <button
          type="button"
          onClick={e => {
            e.currentTarget.blur();
            onToggleCollapse();
          }}
          title={collapsed ? 'Mở rộng menu (Phím B)' : 'Thu gọn menu (Phím B)'}
          className={`cloud-nav-btn !h-10 !justify-start !gap-0 !p-0 overflow-hidden transition-[width,background-color,transform] duration-250 ease-out ${
            collapsed ? '!w-10' : '!w-[164px]'
          }`}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center">
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={2} />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={2} />
            )}
          </span>
          <span
            className={`whitespace-nowrap pr-3 text-[12px] font-semibold text-[#52525b] transition-all duration-200 ${
              collapsed ? 'max-w-0 opacity-0' : 'max-w-[120px] opacity-100'
            }`}
          >
            Thu gọn
          </span>
        </button>

        {/* Navigation items — every icon stays locked at fixed 40x40 left slot */}
        <nav className="flex flex-col items-start gap-2">
          {NAV_ITEMS.map(item => {
            const NavIcon = item.icon;
            const active = activeTab === item.id;
            return (
              <div key={item.id} className="relative">
                <button
                  type="button"
                  title={item.label}
                  onClick={() => onSelectTab(item.id)}
                  className={`cloud-nav-btn !h-10 !justify-start !gap-0 !p-0 overflow-hidden transition-[width,background-color,transform] duration-250 ease-out ${
                    active ? 'active' : ''
                  } ${collapsed ? '!w-10' : '!w-[164px]'}`}
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center">
                    <NavIcon className="h-4 w-4" />
                  </span>
                  <span
                    className={`whitespace-nowrap pr-3 text-[13px] font-semibold transition-all duration-200 ${
                      collapsed ? 'max-w-0 opacity-0' : 'max-w-[120px] opacity-100'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
                {item.id === 'boss' && mistakeCount > 0 && (
                  <span className="pointer-events-none absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#111827] px-1 text-[10px] font-bold text-white shadow-xs">
                    {mistakeCount}
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        {/* Reset button — stays smoothly in the same column so height never jumps */}
        <button
          type="button"
          onClick={onResetProgress}
          title="Đặt lại tiến độ"
          className={`cloud-nav-btn !h-10 !justify-start !gap-0 !p-0 overflow-hidden opacity-85 transition-[width,opacity,background-color,transform] duration-250 ease-out hover:opacity-100 ${
            collapsed ? '!w-10' : '!w-[164px]'
          }`}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center">
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <span
            className={`whitespace-nowrap pr-3 text-[12px] font-semibold text-[#52525b] transition-all duration-200 ${
              collapsed ? 'max-w-0 opacity-0' : 'max-w-[120px] opacity-100'
            }`}
          >
            Đặt lại
          </span>
        </button>
      </div>
    </aside>
  );
}
