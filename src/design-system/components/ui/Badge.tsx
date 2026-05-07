import { ReactNode } from 'react';
import { cn } from '../../../lib/utils';

interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'accent' | 'status';
  className?: string;
}

export const Badge = ({ children, variant = 'primary', className }: BadgeProps) => {
  const variants = {
    primary: "bg-primary/10 text-primary border-primary/10",
    secondary: "bg-stone-100 text-stone-600 border-stone-200",
    outline: "bg-transparent border border-stone-200 text-stone-500",
    accent: "bg-accent/10 text-accent border-accent/10",
    status: "bg-emerald-100 text-emerald-700 border-emerald-200"
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase border",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
};
