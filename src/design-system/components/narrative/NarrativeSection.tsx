import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../../lib/utils';
import { Display, Headline, Label } from '../ui/Typography';
import { VARIANTS } from '../../motion/transitions';

interface NarrativeSectionProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  variant?: 'full' | 'split' | 'minimal';
}

export const NarrativeSection = ({ 
  title, 
  subtitle, 
  children, 
  className,
  variant = 'minimal' 
}: NarrativeSectionProps) => {
  return (
    <motion.section 
      variants={VARIANTS.staggerContainer}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, margin: "-100px" }}
      className={cn(
        "py-16 px- margin-screen",
        variant === 'full' && "bg-stone-50",
        className
      )}
    >
      {(title || subtitle) && (
        <header className="mb-12 space-y-4">
          {subtitle && <Label className="text-primary">{subtitle}</Label>}
          {title && <Headline className="text-4xl">{title}</Headline>}
          <div className="h-px w-12 bg-primary/20" />
        </header>
      )}
      
      <div className="relative">
        {children}
      </div>
    </motion.section>
  );
};

export const NarrativeHero = ({ title, subtitle, image }: { title: string; subtitle: string; image?: string }) => (
  <section className="relative h-[80vh] flex flex-col justify-end p-8 pb-16 overflow-hidden bg-stone-900">
    {image && (
      <motion.img 
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 10, ease: 'linear' }}
        src={image} 
        className="absolute inset-0 w-full h-full object-cover opacity-60" 
      />
    )}
    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
    
    <div className="relative z-10 space-y-6">
      <Label className="text-white/40 tracking-[0.4em]">{subtitle}</Label>
      <Display className="text-white text-6xl leading-[0.9]">{title}</Display>
    </div>
  </section>
);
