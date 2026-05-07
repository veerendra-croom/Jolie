import { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface PWAContainerProps {
  children: ReactNode;
  className?: string;
  withHeaderOffset?: boolean;
}

/**
 * Standardizes the mobile-first viewpoint while allowing elegant desktop centering.
 */
export const PWAContainer = ({ children, className, withHeaderOffset = false }: PWAContainerProps) => {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center">
      <main 
        className={cn(
          "w-full max-w-[500px] min-h-screen bg-white shadow-2xl relative overflow-x-hidden flex flex-col",
          withHeaderOffset && "pt-20",
          className
        )}
      >
        {/* Subtle texture for luxury feel */}
        <div className="absolute inset-0 grain opacity-[0.03] pointer-events-none z-0" />
        
        <div className="relative z-10 flex-1 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
};

/**
 * Navigation Bar (Bottom)
 */
export const PWANav = ({ children, className }: { children: ReactNode; className?: string }) => (
  <nav className={cn(
    "fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] p-6 pb-8 bg-gradient-to-t from-white via-white to-transparent z-50",
    className
  )}>
    {children}
  </nav>
);
