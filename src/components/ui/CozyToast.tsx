'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Info, Sparkles } from 'lucide-react';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

interface CozyToastProps {
  message: string;
  variant?: ToastVariant;
}

function ToastIcon({ variant }: { variant: ToastVariant }) {
  switch (variant) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#111827]" strokeWidth={2} />;
    case 'warning':
    case 'error':
      return <AlertCircle className="h-4 w-4 shrink-0 text-[#111827]" strokeWidth={2} />;
    default:
      return <Sparkles className="h-4 w-4 shrink-0 text-[#111827]" strokeWidth={2} />;
  }
}

/**
 * Minimalist floating white pill Toast with smooth slide-up entrance.
 */
export function CozyToast({ message, variant = 'info' }: CozyToastProps) {
  const visible = Boolean(message);
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-[100] flex max-w-[340px] items-center gap-2.5 rounded-full bg-white/95 px-4 py-2.5 text-[13px] font-medium text-[#111827] shadow-[0_14px_36px_rgba(15,23,42,0.14)] ring-1 ring-black/5 backdrop-blur-md transition-all duration-250 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      {variant === 'info' && !message.includes('+') ? (
        <Info className="h-4 w-4 shrink-0 text-[#52525b]" />
      ) : (
        <ToastIcon variant={variant} />
      )}
      <span className="truncate">{message}</span>
    </div>
  );
}
