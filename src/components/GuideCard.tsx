import { motion } from 'motion/react';
import { ShieldCheck, Star, Languages, MessageSquare } from 'lucide-react';
import { UserProfile } from '../types';
import { Button } from './Button';
import { cn } from '../lib/utils';
import { MaterialIcon } from './MaterialIcon';

interface GuideCardProps {
  guide: UserProfile;
  onClick: () => void;
  onBook: (e: React.MouseEvent) => void;
  variant?: 'compact' | 'expanded';
}

export function GuideCard({ guide, onClick, onBook, variant = 'compact' }: GuideCardProps) {
  const specialties = guide.specialties || ['Heritage Curator', 'Local Historian'];
  
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={cn(
        "group relative bg-white border border-stone-200 rounded-[40px] overflow-hidden cursor-pointer transition-all hover:shadow-2xl",
        variant === 'expanded' ? "w-full" : "w-80 flex-shrink-0"
      )}
    >
      <div className="p-8 space-y-6">
        <div className="flex items-start justify-between">
          <div className="relative">
            <img 
              src={guide.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${guide.uid}`} 
              className="w-20 h-20 rounded-3xl object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700" 
            />
            {guide.isVerified && (
              <div className="absolute -top-2 -right-2 bg-primary text-white p-1.5 rounded-xl shadow-lg ring-4 ring-white">
                <ShieldCheck size={14} />
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
             <div className="flex items-center gap-1 text-amber-500">
                <Star size={12} fill="currentColor" />
                <span className="text-[10px] font-bold">{guide.rating || '4.9'}</span>
             </div>
             <span className="text-[8px] font-bold text-stone-300 uppercase tracking-widest">{guide.reviewCount || '120+'} Reviews</span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-serif italic text-2xl text-stone-950">{guide.displayName}</h3>
          <p className="text-xs text-stone-400 font-medium leading-relaxed line-clamp-2 italic">
            {guide.bio || "Crafting cinematic journeys through the forgotten layers of history."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {specialties.slice(0, 2).map((s, idx) => (
            <span key={idx} className="px-3 py-1 bg-stone-50 border border-stone-100 rounded-full text-[8px] font-bold text-stone-500 uppercase tracking-widest">
              {s}
            </span>
          ))}
        </div>

        <div className="pt-6 border-t border-stone-50 flex items-center justify-between">
          <div className="flex flex-col">
             <span className="text-[8px] font-bold text-stone-300 uppercase tracking-widest">Pricing</span>
             <span className="text-xs font-bold text-stone-950">{guide.pricing || 'From $80/hr'}</span>
          </div>
          <Button size="sm" onClick={onBook}>
             Connect
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
