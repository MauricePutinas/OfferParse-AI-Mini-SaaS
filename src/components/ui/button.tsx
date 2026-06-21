import * as React from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'subtle';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-br from-brand-400 to-brand-500 text-ink-950 font-semibold hover:from-brand-300 hover:to-brand-400 shadow-glow-sm hover:shadow-glow',
  secondary: 'bg-slate-800 text-slate-100 hover:bg-slate-700 border border-slate-700',
  outline: 'border border-slate-700 text-slate-200 hover:bg-slate-800/60 hover:border-slate-600',
  ghost: 'text-slate-300 hover:bg-slate-800/60 hover:text-white',
  subtle: 'bg-brand-500/10 text-brand-300 hover:bg-brand-500/20 border border-brand-500/20',
  danger: 'bg-red-500/90 text-white hover:bg-red-500 border border-red-500/40',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  icon: 'h-9 w-9 p-0',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 btn-focus disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonVariants({ variant, size, className })}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
