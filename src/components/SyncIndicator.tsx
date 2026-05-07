import { motion, AnimatePresence } from 'motion/react';
import { useSync } from '../context/SyncContext';
import { Cloud, CloudOff, RefreshCcw, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';

export function SyncIndicator() {
  const { isOnline, isSaving } = useSync();
  const [showSaved, setShowSaved] = useState(false);

  // Briefly show "Saved" after isSaving turns from true to false
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (isSaving) {
      setShowSaved(false);
    } else {
      setShowSaved(true);
      timeout = setTimeout(() => setShowSaved(false), 2000);
    }
    return () => clearTimeout(timeout);
  }, [isSaving]);

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col items-end gap-2 pointer-events-none">
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-900/90 backdrop-blur-md text-white text-[10px] font-bold tracking-widest uppercase border border-white/10 shadow-2xl"
          >
            <CloudOff size={12} className="text-red-400" />
            <span>Offline</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSaving && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-stone-900 text-[10px] font-bold tracking-widest uppercase border border-stone-200 shadow-2xl"
          >
            <RefreshCcw size={12} className="animate-spin text-amber-600" />
            <span>Saving...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSaved && !isSaving && isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50/50 backdrop-blur-md text-green-700 text-[10px] font-bold tracking-widest uppercase border border-green-100 shadow-sm"
          >
            <CheckCircle2 size={12} />
            <span>Saved</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
