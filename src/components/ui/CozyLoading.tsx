'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface CozyLoadingOverlayProps {
  message?: string;
}

/** Full-screen cozy loading card while hydrating state or initializing the world */
export function CozyLoadingOverlay({ message = 'Đang chuẩn bị khu vườn...' }: CozyLoadingOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{
        background: 'rgba(248, 250, 246, 0.72)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)'
      }}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center rounded-[28px] bg-white/95 px-8 py-7 text-center shadow-[0_20px_50px_rgba(15,23,42,0.10)] ring-1 ring-white/80">
        <div className="mb-3.5 flex h-14 w-14 items-center justify-center rounded-full bg-[#eef7e6]">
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
              transform: 'scale(2.4)',
              animationDuration: '1.4s'
            }}
          />
        </div>
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111827]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6b7280]" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  );
}

/** Compact inline spinner for buttons & panels */
export function CozySpinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <Loader2 className={`animate-spin text-current ${className}`} aria-hidden="true" />;
}
