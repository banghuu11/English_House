import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex w-full rounded-xl bg-[#f4f5f7] px-4 py-2.5 text-[14px] text-[#111827] placeholder:text-[#9ca3af] outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/10 disabled:cursor-not-allowed disabled:opacity-65',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
