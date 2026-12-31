import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-colors shadow-[0_2px_8px_rgba(0,0,0,0.06)]',
  {
    variants: {
      variant: {
        default: 'bg-white/95 text-[#18181b]',
        secondary: 'bg-[#f4f5f7] text-[#52525b]',
        cyan: 'bg-[#eef0f3] text-[#18181b]',
        destructive: 'bg-red-50 text-red-600',
        outline: 'bg-white/90 text-[#52525b]'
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
