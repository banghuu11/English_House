import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider border transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]',
        secondary: 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]',
        cyan: 'border-[rgba(0,229,255,0.45)] bg-[var(--cyan-dim)] text-[var(--cyan)]',
        destructive: 'border-[var(--crimson)] bg-[var(--crimson)] text-white',
        outline: 'border-[var(--border-bright)] bg-transparent text-[var(--muted)]'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
