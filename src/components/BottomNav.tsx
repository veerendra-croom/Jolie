import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { MaterialIcon } from './MaterialIcon';

interface BottomNavProps {
  active: string;
  onNavigate: (view: any) => void;
  role?: string;
}

export function BottomNav({ active, onNavigate, role }: BottomNavProps) {
  const guideItems = [
    { id: 'guide-dashboard', icon: 'home', label: 'Home' },
    { id: 'drafts', icon: 'auto_stories', label: 'Stories' },
    { id: 'capture', icon: 'add_a_photo', label: 'Capture', isAction: true },
    { id: 'bookings', icon: 'event', label: 'Bookings' },
    { id: 'profile', icon: 'person', label: 'Profile' },
  ];

  const travelerItems = [
    { id: 'discovery', icon: 'explore', label: 'Explore' },
    { id: 'journal', icon: 'bookmarks', label: 'Journal' },
    { id: 'concierge', icon: 'chat', label: 'Jolie', isAction: true },
    { id: 'itinerary', icon: 'event', label: 'Trips' },
    { id: 'profile', icon: 'person', label: 'Profile' },
  ];

  const items = role === 'admin' 
    ? [...guideItems]
    : role === 'guide' 
      ? guideItems 
      : travelerItems;

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 flex justify-center px-4 pb-[env(safe-area-inset-bottom,1rem)]">
      <motion.nav 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
        className="w-full max-w-screen-md flex justify-around items-center px-2 sm:px-6 py-2 bg-[#FDFBF7]/90 dark:bg-stone-950/90 backdrop-blur-3xl border border-white dark:border-stone-800 shadow-[0_40px_80px_-15px_rgba(127,86,20,0.15)] rounded-[32px] mb-2 sm:mb-8 ring-1 ring-amber-950/5"
      >
        {items.map((item, idx) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + (idx * 0.05) }}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "relative flex flex-col items-center justify-center transition-all duration-500 min-w-[64px]",
              item.isAction 
                ? "bg-amber-950 text-white rounded-[24px] w-14 h-14 -mt-12 shadow-[0_20px_40px_rgba(69,39,10,0.3)] hover:shadow-[0_25px_50px_rgba(69,39,10,0.4)] hover:-translate-y-2 active:scale-90 ring-4 ring-[#FDFBF7] dark:ring-stone-900 transition-all after:content-[''] after:absolute after:inset-0 after:rounded-[24px] after:animate-ping-slow after:bg-amber-950/20 after:-z-10" 
                : "h-14 active:scale-95 group",
              active === item.id && !item.isAction ? "text-amber-950 dark:text-amber-400" : "text-stone-400 dark:text-stone-500 hover:text-amber-950"
            )}
          >
            <motion.div 
              whileHover={!item.isAction ? { y: -2 } : { scale: 1.05 }}
              className="flex flex-col items-center"
            >
              <MaterialIcon icon={item.icon} size={item.isAction ? 26 : 24} />
              {!item.isAction && (
                <span className={cn(
                  "font-sans text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.2em] mt-1.5 transition-all",
                  active === item.id ? "opacity-100" : "opacity-30 group-hover:opacity-100"
                )}>
                  {item.label}
                </span>
              )}
            </motion.div>
            
            {active === item.id && !item.isAction && (
              <motion.div 
                layoutId="nav-dot"
                className="absolute -bottom-1 w-1.5 h-1.5 bg-amber-950 dark:bg-amber-400 rounded-full shadow-[0_0_10px_rgba(127,86,20,0.3)]" 
                transition={{ type: 'spring', damping: 15, stiffness: 150 }}
              />
            )}
          </motion.button>
        ))}
      </motion.nav>
    </div>
  );
}
