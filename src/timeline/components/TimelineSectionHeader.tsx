import React from 'react';
import { FolderPlus, X, ChevronDown, ChevronRight, Edit3 } from 'lucide-react';
import { TimelineSection } from '../types';
import { cn } from '../../lib/utils';

interface TimelineSectionHeaderProps {
  section: TimelineSection;
  onToggleCollapse: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newTitle: string) => void;
}

export const TimelineSectionHeader = React.memo(({
  section,
  onToggleCollapse,
  onDelete,
  onRename
}: TimelineSectionHeaderProps) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [title, setTitle] = React.useState(section.title);

  const handleSubmit = () => {
    onRename(section.id, title);
    setIsEditing(false);
  };

  return (
    <div className="py-4 flex items-center gap-4 sticky top-16 bg-[#FDFBF7]/90 backdrop-blur-sm z-20">
      <button 
        onClick={() => onToggleCollapse(section.id)}
        className="w-8 h-8 rounded-full bg-amber-50 text-amber-900 flex items-center justify-center hover:bg-amber-100 transition-colors"
      >
        {section.isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
      </button>

      {isEditing ? (
        <div className="flex items-center gap-2 flex-1">
          <input 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            autoFocus
            className="flex-1 bg-white border border-amber-200 rounded-lg px-3 py-1 text-amber-900 font-serif italic outline-none focus:border-amber-500"
          />
        </div>
      ) : (
        <h4 className="font-serif italic text-lg text-amber-900 flex items-center gap-2 group flex-1">
          <FolderPlus size={16} className="text-amber-500" />
          {section.title}
          <button 
            onClick={() => setIsEditing(true)}
            className="opacity-0 group-hover:opacity-100 p-1 text-amber-900/20 hover:text-amber-900 transition-all"
          >
            <Edit3 size={14} />
          </button>
        </h4>
      )}

      <div className="h-px bg-amber-100 flex-1 hidden md:block" />
      
      <button 
        onClick={() => onDelete(section.id)}
        className="p-2 text-amber-900/20 hover:text-red-500 transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  );
});

TimelineSectionHeader.displayName = 'TimelineSectionHeader';
