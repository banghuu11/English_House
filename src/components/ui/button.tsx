import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[#eef0f3] text-[#111827] hover:bg-[#e2e6eb] shadow-xs',
        secondary:
          'bg-[#f5f6f8] text-[#18181b] hover:bg-[#e9ecef]',
        outline:
          'bg-white text-[#52525b] hover:bg-[#f4f5f7] hover:text-[#111827] shadow-[0_1px_4px_rgba(0,0,0,0.06)]',
        cyan:
          'bg-[#eef0f3] text-[#111827] hover:bg-[#e2e6eb]',
        cyanOutline:
          'bg-white text-[#18181b] hover:bg-[#f4f5f7] shadow-[0_1px_4px_rgba(0,0,0,0.06)]',
        ghost:
          'bg-transparent text-[#52525b] hover:bg-[#f4f5f7] hover:text-[#111827]',
        destructive:
          'bg-red-50 text-red-600 hover:bg-red-100'
      },
      size: {
        default: 'px-4 py-2.5',
        sm: 'px-3.5 py-2 text-[12px]',
        lg: 'px-6 py-3 text-[13px]',
        icon: 'h-9 w-9 p-0'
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
