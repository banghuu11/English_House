import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-mono text-xs font-extrabold tracking-wide transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--accent)] text-[var(--accent-text)] hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.4)]',
        secondary:
          'bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border-bright)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
        outline:
          'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-bright)] hover:bg-[var(--surface-2)]',
        cyan:
          'bg-[var(--cyan)] text-[#061014] hover:shadow-[0_0_18px_rgba(0,229,255,0.35)]',
        cyanOutline:
          'bg-[var(--surface)] text-[var(--cyan)] border border-[rgba(0,229,255,0.4)] hover:bg-[var(--cyan-dim)] hover:border-[var(--cyan)]',
        ghost:
          'bg-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]',
        destructive:
          'bg-[var(--crimson-dim)] text-red-300 border border-[var(--crimson)] hover:bg-[var(--crimson)] hover:text-white'
      },
      size: {
        default: 'px-4 py-2.5',
        sm: 'px-3 py-1.5 text-[11px]',
        lg: 'px-5 py-3 text-sm',
        icon: 'h-8 w-8 p-0'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export { buttonVariants };
