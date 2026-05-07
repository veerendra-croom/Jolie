import React from 'react';
import { cn } from '../lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'rectangular' | 'circular' | 'text';
}

export function Skeleton({ className, variant = 'rectangular' }: SkeletonProps) {
  return (
    <div 
      className={cn(
        "animate-pulse bg-amber-900/5",
        variant === 'circular' ? "rounded-full" : "rounded-xl",
        className
      )} 
    />
  );
}

export function StorySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="w-full aspect-[4/5] rounded-[32px]" />
      <div className="space-y-3 px-2">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex items-center gap-3 pt-2">
          <Skeleton variant="circular" className="w-8 h-8" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
    </div>
  );
}
