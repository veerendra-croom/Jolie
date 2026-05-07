import { motion } from 'motion/react';
import { Star, Heart } from 'lucide-react';
import { cn } from '../lib/utils';

interface MagazineCardProps {
  title: string;
  category: string;
  image: string;
  rating?: number;
  guide?: {
    id?: string;
    name: string;
    avatar: string;
  };
  duration?: string;
  resonanceCount?: number;
  onGuideClick?: (e: React.MouseEvent) => void;
  className?: string;
  variant?: 'portrait' | 'landscape' | 'mini';
  index?: number;
}

export function MagazineCard({
  title,
  category,
  image,
  rating,
  guide,
  duration,
  resonanceCount,
  onGuideClick,
  className,
  variant = 'portrait',
  index = 0,
}: MagazineCardProps) {
  const cardVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1, 
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: [0.21, 0.47, 0.32, 0.98]
      }
    }),
    hover: {
      y: -8,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.article
      custom={index}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      variants={cardVariants}
      className={cn(
        'group relative bg-surface-container-lowest overflow-hidden transition-all duration-300',
        variant === 'portrait' ? 'rounded-[32px] shadow-sm hover:shadow-[0_20px_50px_rgba(127,86,20,0.12)] aspect-[4/5]' : '',
        variant === 'landscape' ? 'rounded-[28px] magazine-shadow border border-outline-variant/20 flex gap-4 p-4 items-center bg-white' : '',
        className
      )}
    >
      {variant === 'portrait' && (
        <>
          <div className="absolute inset-0 overflow-hidden">
            <motion.img
              src={image}
              alt={title}
              initial={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.7 }}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
          </div>
          
          <div className="absolute bottom-0 left-0 p-8 w-full z-10 flex flex-col items-start translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-white/20 backdrop-blur-md text-white border border-white/20 px-4 py-1.5 rounded-full text-[10px] font-label-caps tracking-[0.15em]">
                {category}
              </span>
              {rating && (
                <div className="flex items-center gap-1.5 text-white bg-amber-900/40 backdrop-blur-md border border-amber-500/20 px-3 py-1.5 rounded-full">
                  <Star size={10} fill="#f59e0b" className="text-amber-500" />
                  <span className="text-[10px] font-bold tracking-widest">{rating.toFixed(1)}</span>
                </div>
              )}
              {resonanceCount !== undefined && resonanceCount > 0 && (
                 <div className="flex items-center gap-1.5 text-white bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full">
                    <Heart size={10} className="text-red-400 fill-red-400" />
                    <span className="text-[10px] font-bold tracking-widest">{resonanceCount}</span>
                 </div>
              )}
            </div>
            
            <h4 className="font-headline-md text-white text-3xl mb-4 leading-[1.1] tracking-tight">
              {title}
            </h4>
            
            {guide && (
              <motion.div 
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 mt-1 cursor-pointer group/guide" 
                onClick={(e) => {
                  e.stopPropagation();
                  onGuideClick?.(e);
                }}
              >
                <div className="w-10 h-10 rounded-full border border-white/40 p-0.5 overflow-hidden ring-4 ring-white/10">
                  <img src={guide.avatar} alt={guide.name} className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex flex-col">
                  <span className="text-white/60 text-[9px] font-label-caps tracking-widest leading-none mb-1">YOUR GUIDE</span>
                  <span className="text-white text-sm font-sans font-medium">{guide.name}</span>
                </div>
              </motion.div>
            )}
          </div>
        </>
      )}

      {variant === 'landscape' && (
        <>
          <div className="w-32 h-24 rounded-2xl overflow-hidden shrink-0 shadow-lg">
            <motion.img 
              whileHover={{ scale: 1.1 }}
              src={image} 
              alt={title} 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer" 
            />
          </div>
          <div className="flex-1 flex flex-col justify-center pr-2">
            <div className="mb-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-label-caps text-primary/60 text-[9px] tracking-widest">
                  {duration ? `${duration} • ` : ''} {category}
                </span>
                {rating && (
                  <span className="flex items-center gap-0.5 text-amber-600 font-bold text-[10px]">
                    <Star size={8} fill="currentColor" /> {rating}
                  </span>
                )}
                {resonanceCount !== undefined && resonanceCount > 0 && (
                   <span className="flex items-center gap-0.5 text-red-500 font-bold text-[10px]">
                    <Heart size={8} fill="currentColor" /> {resonanceCount}
                  </span>
                )}
              </div>
              <h4 className="font-serif text-xl text-amber-950 leading-tight font-semibold">
                {title}
              </h4>
            </div>
            {guide && (
              <div className="flex items-center gap-2 opacity-60">
                 <img src={guide.avatar} alt={guide.name} className="w-5 h-5 rounded-full object-cover grayscale" referrerPolicy="no-referrer" />
                 <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">{guide.name}</span>
              </div>
            )}
          </div>
          <div className="p-2">
            <div className="w-10 h-10 rounded-full bg-stone-50 flex items-center justify-center text-stone-300 group-hover:bg-amber-900 group-hover:text-white transition-all duration-500">
               <Star size={16} />
            </div>
          </div>
        </>
      )}
    </motion.article>
  );
}
