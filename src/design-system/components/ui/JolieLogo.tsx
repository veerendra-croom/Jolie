import { cn } from '../../../lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'primary';
}

export const JolieLogo = ({ className, variant = 'primary' }: LogoProps) => {
  const colors = {
    light: "text-white",
    dark: "text-stone-950",
    primary: "text-primary"
  };

  return (
    <div className={cn("inline-flex flex-col items-center", className)}>
      <span className={cn("font-serif italic text-4xl tracking-tighter", colors[variant])}>
        Jolie
      </span>
      <div className={cn("h-px w-8 mt-2 opacity-40", variant === 'light' ? "bg-white" : "bg-primary")} />
    </div>
  );
};
