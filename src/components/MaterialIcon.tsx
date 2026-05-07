import { cn } from '../lib/utils';

interface MaterialIconProps {
  icon: string;
  className?: string;
  fill?: boolean;
  size?: number;
}

export function MaterialIcon({ icon, className, fill = false, size }: MaterialIconProps) {
  return (
    <span 
      className={cn("material-symbols-outlined", className)}
      style={{ 
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
        fontSize: size ? `${size}px` : undefined
      }}
    >
      {icon}
    </span>
  );
}
