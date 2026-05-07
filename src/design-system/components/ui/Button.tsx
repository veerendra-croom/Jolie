import { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { cn } from '../../../lib/utils';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'glass' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl' | 'icon';

interface ButtonProps extends Omit<HTMLMotionProps<"button">, 'children'> {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  ...props
}: ButtonProps) => {
  const baseStyles = "relative inline-flex items-center justify-center font-sans font-bold uppercase tracking-[0.12em] text-[10px] transition-all focus:outline-none disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";
  
  const variants = {
    primary: "bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-dark",
    outline: "bg-transparent border border-primary/20 text-primary hover:bg-primary/5",
    ghost: "bg-transparent text-primary hover:bg-stone-100",
    glass: "glass-surface text-stone-900 border-white/40 hover:bg-white/60",
    accent: "bg-accent text-white hover:bg-accent/90"
  };

  const sizes = {
    sm: "h-9 px-4 rounded-full",
    md: "h-11 px-6 rounded-full",
    lg: "h-14 px-8 rounded-2xl",
    xl: "h-16 px-10 rounded-3xl",
    icon: "h-11 w-11 rounded-full p-0"
  };

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin" size={16} />
      ) : (
        children
      )}
    </motion.button>
  );
};
