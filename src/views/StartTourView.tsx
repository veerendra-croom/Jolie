import { useState } from 'react';
import { Compass, ArrowRight, X, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { tourService } from '../services/dataService';
import { useAuth } from '../services/authService';
import { Button } from '../components/Button';

interface StartTourViewProps {
  onBack: () => void;
  onTourStarted: (tourId: string) => void;
}

export function StartTourView({ onBack, onTourStarted }: StartTourViewProps) {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  const handleStart = async () => {
    if (!profile || !title) return;
    setIsStarting(true);
    try {
      const tourId = await tourService.startTour(profile.uid, title);
      onTourStarted(tourId);
    } catch (error) {
      console.error(error);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="h-screen bg-[#FDFBF7] flex flex-col px-margin-screen py-12">
      <header className="mb-12 flex justify-between items-center">
        <button onClick={onBack} className="p-2 hover:bg-amber-50 rounded-full transition-colors">
          <X className="text-amber-900" size={24} />
        </button>
        <span className="font-serif italic text-2xl text-amber-900">New Journey</span>
        <div className="w-10" />
      </header>

      <main className="flex-1 flex flex-col justify-center space-y-12 max-w-sm mx-auto w-full">
         <div className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
               <Compass size={32} />
            </div>
            <h1 className="font-display-md text-4xl text-amber-900 leading-tight">Where shall we explore today?</h1>
            <p className="font-body-md text-on-surface-variant italic opacity-60">Every great narrative begins with a single step and a meaningful title.</p>
         </div>

         <div className="space-y-6">
            <div className="space-y-2">
               <label className="font-label-caps text-[10px] tracking-widest text-primary uppercase ml-1">JOURNEY TITLE</label>
               <input 
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Hidden Alleys of Hanoi"
                  className="w-full bg-white border-b-2 border-amber-100 py-4 px-1 text-xl font-serif italic text-amber-900 focus:border-primary outline-none transition-colors placeholder:text-amber-900/10"
               />
            </div>

            <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex items-start gap-4">
               <Sparkles className="text-primary mt-1" size={20} />
               <p className="text-xs text-amber-900/60 leading-relaxed font-body-md">
                  Jolie will monitor your fragments and weave them into a story once you finish. Stay present, capture the essence.
               </p>
            </div>
         </div>

         <Button 
            size="xl" 
            className="w-full bg-amber-900 text-white rounded-full shadow-2xl flex items-center justify-center gap-3"
            onClick={handleStart}
            disabled={!title || isStarting}
         >
            {isStarting ? "Initializing..." : "Begin Exploration"}
            <ArrowRight size={18} />
         </Button>
      </main>
    </div>
  );
}
