import * as React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  markerPercent?: number;
}

export function Progress({ value, markerPercent, className, ...props }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        'relative h-2.5 w-full overflow-visible rounded-full border border-[var(--border)] bg-[var(--bg)]',
        className
      )}
      {...props}
    >
      <div
        className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
        style={{ width: `${clamped}%` }}
      />
      {typeof markerPercent === 'number' && (
        <div
          className="absolute -top-1 -bottom-1 w-[3px] bg-white shadow-[0_0_8px_#fff]"
          style={{ left: `${markerPercent}%` }}
          title="Mốc mục tiêu"
        />
      )}
    </div>
  );
}
