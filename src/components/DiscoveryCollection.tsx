import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { MaterialIcon } from './MaterialIcon';
import { Sparkles } from 'lucide-react';

interface DiscoveryCollectionProps {
  title: string;
  count: number;
  image: string;
  isAICurated?: boolean;
  onClick: () => void;
  className?: string;
}

export function DiscoveryCollection({ title, count, image, isAICurated, onClick, className }: DiscoveryCollectionProps) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative h-[500px] w-[340px] flex-shrink-0 rounded-[56px] overflow-hidden cursor-pointer group shadow-2xl",
        className
      )}
    >
      <motion.img 
        src={image} 
        className="absolute inset-0 w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-1000"
        whileHover={{ scale: 1.1 }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent opacity-90" />
      
      {isAICurated && (
        <div className="absolute top-8 left-8 flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-2 rounded-full">
           <Sparkles size={12} className="text-primary" />
           <span className="text-[9px] font-bold text-white tracking-[0.2em] uppercase">AI Curated</span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-10 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-8 h-[1px] bg-primary" />
             <span className="text-[10px] font-bold text-primary tracking-[0.4em] uppercase">Collection</span>
          </div>
          <h3 className="font-serif italic text-4xl text-white leading-[1.1]">{title}</h3>
        </div>
        
        <div className="flex items-center justify-between pt-6 border-t border-white/10">
          <div className="flex items-center gap-2">
             <MaterialIcon icon="library_books" size={14} className="text-white/40" />
             <span className="text-[9px] font-bold text-white/40 tracking-[0.3em] uppercase">{count} Narratives</span>
          </div>
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-stone-950 shadow-xl group-hover:bg-primary group-hover:text-white transition-colors duration-500">
             <MaterialIcon icon="arrow_forward" size={20} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
