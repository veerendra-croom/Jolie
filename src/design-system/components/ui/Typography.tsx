import { ReactNode, ElementType } from 'react';
import { cn } from '../../../lib/utils';

interface TextProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
}

/**
 * Editorial Headline - Large focal typography
 */
export const Display = ({ children, className, as: Component = 'h1' }: TextProps) => (
  <Component className={cn("display-lg text-primary", className)}>
    {children}
  </Component>
);

/**
 * Section Header - Informative display type
 */
export const Headline = ({ children, className, as: Component = 'h2' }: TextProps) => (
  <Component className={cn("headline-sm text-stone-900", className)}>
    {children}
  </Component>
);

/**
 * Lead Paragraph - Narrative storytelling
 */
export const Lead = ({ children, className, as: Component = 'p' }: TextProps) => (
  <Component className={cn("body-lead", className)}>
    {children}
  </Component>
);

/**
 * System Label - Functional micro-copy
 */
export const Label = ({ children, className, as: Component = 'span' }: TextProps) => (
  <Component className={cn("label-nano text-stone-900/40", className)}>
    {children}
  </Component>
);

/**
 * Metadata - Small captions and info
 */
export const Caption = ({ children, className, as: Component = 'p' }: TextProps) => (
  <Component className={cn("text-[11px] font-medium text-stone-900/60 leading-normal", className)}>
    {children}
  </Component>
);
