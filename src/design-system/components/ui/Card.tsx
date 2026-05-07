import { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { cn } from '../../../lib/utils';
import { VARIANTS } from '../../motion/transitions';

interface CardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  variant?: 'elevated' | 'outline' | 'glass' | 'minimal';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export const Card = ({
  children,
  className,
  variant = 'elevated',
  padding = 'md',
  interactive = false,
  ...props
}: CardProps) => {
  const baseStyles = "relative rounded-card transition-all overflow-hidden";
  
  const variants = {
    elevated: "bg-white shadow- editorial border border-stone-100",
    outline: "bg-transparent border border-stone-200",
    glass: "glass-surface",
    minimal: "bg-stone-50 border-none"
  };

  const paddings = {
    none: "p-0",
    sm: "p-4",
    md: "p-6",
    lg: "p-8"
  };

  return (
    <motion.div
      variants={VARIANTS.focalEntrance}
      initial="initial"
      animate="animate"
      whileHover={interactive ? { y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.05)" } : undefined}
      className={cn(
        baseStyles,
        variants[variant],
        paddings[padding],
        interactive && "cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const CardMedia = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <div className={cn("aspect-[4/3] w-full overflow-hidden grain", className)}>
    <img 
      src={src} 
      alt={alt} 
      className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
    />
  </div>
);
