'use client';

import React, { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';

interface WelcomePopupProps {
  onStart: () => void;
}

/**
 * Cozy, minimalist white-and-black welcome popup shown on entry.
 * Properly crops & centers the Sprout Lands character sprite inside a soft garden badge.
 */
export function WelcomePopup({ onStart }: WelcomePopupProps) {
  const [closing, setClosing] = useState(false);

  const handleClick = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onStart();
    }, 240);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 transition-all duration-300 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: 'rgba(255, 255, 255, 0.24)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)'
      }}
    >
      <div
        className={`relative flex w-full max-w-[340px] flex-col items-center rounded-[32px] bg-white/95 px-8 py-9 text-center shadow-[0_24px_64px_rgba(15,23,42,0.14)] ring-1 ring-white/80 transition-all duration-300 ${
          closing ? 'scale-95 translate-y-2 opacity-0' : 'scale-100 translate-y-0 opacity-100'
        }`}
      >
        

        {/* Properly centered 16x16 crop of the 48x48 Sprout Lands character cell */}
        <div
          className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-[#eef7e6] to-[#e0efd0] shadow-[inset_0_2px_6px_rgba(255,255,255,0.85)]"
          aria-hidden="true"
        >
          <div
            className="animate-bounce"
            style={{
              width: 16,
              height: 16,
              backgroundImage: "url('/assets/world/sprout/Characters/Basic%20Charakter%20Spritesheet.png')",
              backgroundPosition: '-16px -16px',
              backgroundSize: '192px 192px',
              backgroundRepeat: 'no-repeat',
              imageRendering: 'pixelated',
              transform: 'scale(3.1)',
              animationDuration: '2.4s'
            }}
          />
        </div>

        <h1 className="text-[22px] font-extrabold tracking-[0.06em] text-[#111827]">
          ENGLISH HOUSE
        </h1>
        <p className="mt-2 max-w-[240px] text-[13px] leading-relaxed text-[#6b7280]">
          Bắt đầu phiên học để nhân vật thức dậy chăm vườn, nấu ăn cùng bạn nhé.
        </p>

        <button
          type="button"
          onClick={handleClick}
          className="group mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#eef0f3] px-6 py-3.5 text-[14px] font-semibold text-[#111827] shadow-[0_2px_10px_rgba(15,23,42,0.06)] transition-all duration-150 hover:bg-[#e3e7ec] hover:shadow-[0_6px_18px_rgba(15,23,42,0.09)] active:scale-[0.98]"
        >
          <Play className="h-4 w-4 fill-current transition-transform duration-150 group-hover:translate-x-0.5" />
          <span>Bắt đầu</span>
        </button>
      </div>
    </div>
  );
}
