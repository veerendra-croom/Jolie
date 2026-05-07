import React from 'react';
import { Camera, FileText, Mic, Video, Star, EyeOff, Trash2, Edit2, Tag, GripVertical, MapPin, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Fragment } from '../types';
import { cn } from '../../lib/utils';

interface TimelineFragmentCardProps {
  fragment: Fragment;
  isReordering: boolean;
  selectionMode: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDelete: (fragment: Fragment) => void;
  onToggleFlag: (id: string, field: 'isImportant' | 'isSkipped') => void;
  onEdit: (fragment: Fragment) => void;
  onToggleTag: (id: string, tag: string) => void;
  onShowTags: (id: string) => void;
}

export const TimelineFragmentCard = React.memo(({
  fragment,
  isReordering,
  selectionMode,
  isSelected,
  onSelect,
  onDelete,
  onToggleFlag,
  onEdit,
  onToggleTag,
  onShowTags
}: TimelineFragmentCardProps) => {
  const { 
    attributes, 
    listeners, 
    setNodeRef, 
    transform, 
    transition,
    isDragging
  } = useSortable({ id: fragment.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  const momentTypeInfo = {
    photo: { icon: <Camera size={14} />, label: 'Visual Capture', color: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
    note: { icon: <FileText size={14} />, label: 'Textual Insight', color: 'bg-amber-50 text-amber-700 border-amber-100' },
    voice: { icon: <Mic size={14} />, label: 'Vocal Resonance', color: 'bg-rose-50 text-rose-700 border-rose-100' },
    video: { icon: <Video size={14} />, label: 'Live Sequence', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' }
  };

  const typeData = momentTypeInfo[fragment.type] || momentTypeInfo.note;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={cn(
        "relative pl-12 transition-all duration-300",
        isDragging && "opacity-60 scale-[1.02]",
        fragment.isSkipped && "opacity-40"
      )}
    >
      {/* Connector Line */}
      <div className="absolute left-[20px] top-4 w-3.5 h-3.5 rounded-full border-4 border-white shadow-md ring-1 ring-amber-100 bg-primary" />
      
      <div 
        className={cn(
          "bg-white rounded-3xl border p-5 shadow-sm transition-all relative group overflow-hidden",
          isSelected ? "border-amber-500 ring-1 ring-amber-200" : "border-amber-100",
          fragment.isImportant && "bg-amber-50/20 border-amber-200"
        )}
      >
        {/* Selection Overlay */}
        {selectionMode && (
           <button 
             onClick={() => onSelect(fragment.id)}
             className="absolute inset-0 z-10 flex items-center justify-center bg-white/20"
           >
              <div className={cn(
                "absolute top-4 left-4 w-6 h-6 rounded-lg flex items-center justify-center transition-colors shadow-sm",
                isSelected ? "bg-amber-500 text-stone-950" : "bg-white border-2 border-amber-100 text-transparent"
              )}>
                 <Check size={16} strokeWidth={3} />
              </div>
           </button>
        )}

        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            {isReordering ? (
               <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 text-amber-900/20 hover:text-amber-900 transition-colors">
                  <GripVertical size={18} />
               </div>
            ) : (
               <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center border", typeData.color)}>
                  {typeData.icon}
               </div>
            )}
            <div>
               <div className="flex items-center gap-2">
                  <p className="text-[8px] font-bold text-amber-900/60 tracking-wider uppercase">{typeData.label}</p>
                  {fragment.isImportant && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-500 rounded-full text-[6px] font-black text-stone-950 uppercase tracking-tighter shadow-sm">
                       <Star size={6} fill="currentColor" /> IMPORTANT
                    </span>
                  )}
               </div>
               <p className="text-[10px] text-on-surface-variant/40 flex items-center gap-1">
                  <MapPin size={8} /> Captured locally
               </p>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => onToggleFlag(fragment.id, 'isImportant')}
              className={cn("p-1.5 rounded-lg transition-colors", fragment.isImportant ? "text-amber-500 bg-amber-50" : "text-amber-900/20 hover:bg-amber-50")}
            >
               <Star size={14} fill={fragment.isImportant ? "currentColor" : "none"} />
            </button>
            <button 
              onClick={() => onToggleFlag(fragment.id, 'isSkipped')}
              className={cn("p-1.5 rounded-lg transition-colors", fragment.isSkipped ? "text-rose-500 bg-rose-50" : "text-amber-900/20 hover:bg-amber-50")}
            >
               <EyeOff size={14} />
            </button>
            <button 
              onClick={() => onDelete(fragment)}
              className="p-1.5 rounded-lg text-amber-900/20 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
               <Trash2 size={14} />
            </button>
          </div>
        </div>

        {fragment.type === 'photo' ? (
          <div className="rounded-2xl overflow-hidden aspect-video border border-amber-50 mb-4 group/image relative bg-stone-50">
             <img src={fragment.content} className="w-full h-full object-cover" alt="Captured Moment" loading="lazy" />
          </div>
        ) : (
          <div className="relative group/note mb-4">
             <p className="font-serif italic text-amber-900 leading-relaxed text-lg">"{fragment.content}"</p>
             <button 
               onClick={() => onEdit(fragment)}
               className="absolute -right-2 -top-2 w-8 h-8 rounded-full bg-amber-900 text-white opacity-0 group-hover/note:opacity-100 transition-opacity shadow-lg flex items-center justify-center p-0"
             >
                <Edit2 size={12} />
             </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-4">
           {fragment.tags?.map(tag => (
             <span key={tag} className="px-2 py-0.5 rounded-full bg-amber-100/50 border border-amber-200 text-amber-900 text-[8px] font-bold tracking-widest uppercase flex items-center gap-1">
                {tag}
                <button onClick={() => onToggleTag(fragment.id, tag)} className="hover:text-red-500">
                   <Check size={8} />
                </button>
             </span>
           ))}
           <button 
              onClick={() => onShowTags(fragment.id)}
              className="w-8 h-5 rounded-full border border-dashed border-amber-200 flex items-center justify-center text-amber-900/40 hover:bg-amber-50/50 transition-colors"
           >
              <Tag size={10} />
           </button>
        </div>
      </div>
    </div>
  );
});

TimelineFragmentCard.displayName = 'TimelineFragmentCard';
