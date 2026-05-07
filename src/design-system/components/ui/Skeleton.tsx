import { cn } from '../../../lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'rect' | 'circle' | 'text';
}

export const Skeleton = ({ className, variant = 'rect' }: SkeletonProps) => {
  return (
    <div 
      className={cn(
        "animate-pulse bg-stone-200",
        variant === 'circle' ? "rounded-full" : "rounded-lg",
        variant === 'text' ? "h-3 w-3/4 rounded-sm" : "",
        className
      )} 
    />
  );
};
