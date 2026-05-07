import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  children?: React.ReactNode;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-primary-container text-white shadow-lg shadow-primary-container/30 active:scale-95',
    secondary: 'bg-tertiary text-white shadow-lg shadow-tertiary/30 active:scale-95',
    outline: 'bg-white border-2 border-primary/20 text-primary hover:bg-primary/5 active:scale-95',
    ghost: 'text-on-surface-variant hover:bg-surface-container transition-colors',
  };

  const sizes = {
    sm: 'px-6 py-2 text-[10px] font-label-caps',
    md: 'px-8 py-3 text-[12px] font-label-caps',
    lg: 'px-10 py-4 text-[14px] font-title-sm',
    xl: 'px-12 py-5 text-[16px] font-title-sm',
  };

  return (
    <button
      className={cn(
        'rounded-full transition-all duration-200 flex items-center justify-center gap-2 uppercase tracking-widest',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {Icon && iconPosition === 'left' && <Icon size={size === 'sm' ? 14 : 18} />}
      {children}
      {Icon && iconPosition === 'right' && <Icon size={size === 'sm' ? 14 : 18} />}
    </button>
  );
}
