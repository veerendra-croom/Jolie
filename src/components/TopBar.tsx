import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { MaterialIcon } from './MaterialIcon';
import { Settings, ArrowLeft, Cloud, CloudOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface TopBarProps {
  onNavigate?: (view: any, params?: any) => void;
  title?: string;
  avatar?: string | null;
  showBack?: boolean;
  backView?: any;
}

export function TopBar({ onNavigate, title = 'Jolie', avatar, showBack, backView }: TopBarProps) {
  const isOnline = useOnlineStatus();

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 w-full bg-[#FDFBF7]/80 dark:bg-stone-900/80 border-b border-amber-900/5 dark:border-stone-800 shadow-[0_2px_20px_rgba(127,86,20,0.03)] backdrop-blur-xl"
    >
      <div className="max-w-screen-md mx-auto flex justify-between items-center px-margin-screen py-4 sm:py-5">
        <div className="flex items-center gap-4">
          {showBack && onNavigate && (
            <motion.button 
              whileHover={{ scale: 1.1, x: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigate(backView || 'discovery')}
              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-amber-100/50 shadow-sm transition-colors text-amber-950"
            >
              <ArrowLeft size={18} />
            </motion.button>
          )}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate?.('profile')}
            className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-white shadow-[0_4px_12px_rgba(127,86,20,0.1)] cursor-pointer ring-1 ring-amber-900/5"
          >
            <img 
              src={avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2"} 
              alt="Profile" 
              className="w-full h-full object-cover" 
            />
          </motion.div>
          <div className="flex flex-col">
            <span className="text-2xl font-serif italic text-amber-950 dark:text-amber-100 leading-none tracking-tight">{title}</span>
            <div className="flex items-center gap-1 mt-1 opacity-30">
               <div className="w-1 h-1 rounded-full bg-amber-900" />
               <span className="text-[8px] font-bold tracking-[0.2em] uppercase font-sans">Paris, FR</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-full border border-amber-100/50 mr-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[9px] font-bold tracking-widest text-amber-900/40 uppercase">VIBE: STEADY</span>
          </div>
          {onNavigate && (
            <motion.button 
              whileHover={{ rotate: 15, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigate('settings')}
              className="w-10 h-10 flex items-center justify-center text-amber-950/40 hover:text-amber-950 transition-colors bg-white rounded-2xl border border-amber-100/50 shadow-sm"
            >
              <Settings size={18} />
            </motion.button>
          )}
          <div className="w-8 h-8 flex items-center justify-center transition-colors">
            {isOnline ? (
              <Cloud className="w-5 h-5 text-emerald-500/40" />
            ) : (
              <CloudOff className="w-5 h-5 text-rose-500" />
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
