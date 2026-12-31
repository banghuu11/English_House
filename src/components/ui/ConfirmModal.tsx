'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Cozy minimalist confirmation modal replacing native window.confirm().
 */
export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  danger = false,
  onConfirm,
  onCancel
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center px-4"
      style={{
        background: 'rgba(15, 23, 42, 0.22)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)'
      }}
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="relative w-full max-w-[360px] rounded-[28px] bg-white/95 p-7 text-center shadow-[0_24px_60px_rgba(15,23,42,0.16)] ring-1 ring-white/80"
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Đóng"
          className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition-colors hover:bg-[#f4f5f7] hover:text-[#111827]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4f5f7] text-[#111827]">
          <AlertTriangle className="h-5 w-5" strokeWidth={2} />
        </div>

        <h2 id="confirm-modal-title" className="text-[17px] font-bold text-[#111827]">
          {title}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#6b7280]">{description}</p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full bg-[#f4f5f7] px-4 py-2.5 text-[13px] font-semibold text-[#52525b] transition-colors hover:bg-[#e9ecef] hover:text-[#111827]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`cursor-pointer rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors ${
              danger
                ? 'bg-[#eef0f3] text-[#111827] hover:bg-[#e2e6eb]'
                : 'bg-[#eef0f3] text-[#111827] hover:bg-[#e2e6eb]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
