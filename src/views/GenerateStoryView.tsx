import { useState, useEffect } from 'react';
import { Sparkles, Loader2, CheckCircle2, ChevronRight, X, Feather, BookOpen, Newspaper, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { tourService, aiService, MomentDraft } from '../services/dataService';
import { useAuth } from '../services/authService';
import { useSync } from '../context/SyncContext';
import { Button, Display, Label, Headline, Card } from '../design-system';
import { StoryOrchestrator } from '../ai/orchestrators/StoryOrchestrator';
import { NarrativeStyle } from '../ai/types';

interface GenerateStoryViewProps {
  tourId: string;
  onBack: () => void;
  onNavigate: (view: any) => void;
}

const STYLES: { id: NarrativeStyle; name: string; icon: any; desc: string }[] = [
  { id: 'editorial', name: 'Editorial', icon: Newspaper, desc: 'Sophisticated, modern travel magazine style.' },
  { id: 'poetic', name: 'Poetic', icon: Feather, desc: 'Lyrical, sensory-focused narrative.' },
  { id: 'documentary', name: 'Documentary', icon: BookOpen, desc: 'Historical, factual, and chronological.' },
  { id: 'concise', name: 'Concise', icon: Zap, desc: 'Brief, high-impact summary.' },
];

export function GenerateStoryView({ tourId, onBack, onNavigate }: GenerateStoryViewProps) {
  const { profile } = useAuth();
  const { setSaving } = useSync();
  const [style, setStyle] = useState<NarrativeStyle | null>(null);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [progress, setProgress] = useState(0);
  const [log, setLog] = useState('Gathering your journey fragments...');
  
  const generate = async (selectedStyle: NarrativeStyle) => {
    if (!profile) return;
    setStatus('processing');
    setSaving(true);
    setProgress(5);
    
    try {
      const orchestrator = new StoryOrchestrator(selectedStyle);

      // 1. Get resources
      setLog('Retrieving fragments and timeline sections...');
      const [moments, sections] = await Promise.all([
        tourService.getMoments(profile.uid, tourId),
        tourService.getSections(profile.uid, tourId)
      ]);
      setProgress(20);
      
      // 2. Preprocessing (Internal to Orchestrator, but we log progress)
      setLog('Analyzing emotional arcs and priority moments...');
      await new Promise(r => setTimeout(r, 1000)); // Illusion of complexity
      setProgress(35);

      // 3. Orchestration
      setLog('Structuring narrative chapters...');
      // We pass data to orchestrated pipeline
      const draft = await orchestrator.generateStory(tourId, profile.uid, moments as any, sections);
      setProgress(80);
      
      setLog('Finalizing metadata and editorial polish...');
      await aiService.createNarrativeDraft(draft);
      
      // Complete tour as well
      await tourService.endTour(tourId);
      
      setProgress(100);
      setLog('Narrative successfully published to drafts.');
      setStatus('success');
    } catch (error) {
      console.error(error);
      setLog('A rupture in the digital weave occurred.');
      setStatus('idle');
      setStyle(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-screen bg-stone-950 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none">
         <motion.div 
           animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
           transition={{ duration: 20, repeat: Infinity }}
           className="absolute -top-20 -left-20 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px]" 
         />
         <div className="fixed inset-0 grain opacity-[0.05]" />
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' && !style ? (
          <motion.div 
            key="style-selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="z-10 w-full max-w-lg space-y-12"
          >
            <div className="space-y-4">
              <Label className="text-primary tracking-[0.4em]">Narrative Intelligence</Label>
              <Display className="text-white text-5xl">Select an Editorial Voice</Display>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {STYLES.map((s) => (
                <Card 
                  key={s.id}
                  variant="glass"
                  interactive
                  padding="md"
                  className="flex items-center gap-6 text-left border-white/5 hover:border-primary/40 group"
                  onClick={() => {
                    setStyle(s.id);
                    generate(s.id);
                  }}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <s.icon size={24} />
                  </div>
                  <div className="flex-1">
                    <Headline className="text-white text-lg">{s.name}</Headline>
                    <p className="text-white/40 text-sm mt-1 italic">{s.desc}</p>
                  </div>
                  <ChevronRight className="text-white/20 group-hover:text-primary transition-colors" size={20} />
                </Card>
              ))}
            </div>

            <button 
              onClick={onBack}
              className="text-white/20 font-label-caps text-[10px] tracking-[0.3em] uppercase hover:text-white transition-colors"
            >
              Cancel Generation
            </button>
          </motion.div>
        ) : status !== 'success' ? (
          <motion.div 
            key="processing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
            className="z-10 space-y-16 w-full max-w-md"
          >
             <div className="relative inline-block">
                <motion.div 
                   animate={{ rotate: 360 }}
                   transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                   className="w-40 h-40 rounded-[60px] border border-white/5 flex items-center justify-center"
                >
                   <div className="absolute inset-0 border border-primary/20 rounded-[60px] animate-pulse" />
                   <Sparkles className="text-primary w-12 h-12 drop-shadow-[0_0_15px_rgba(var(--color-primary),0.5)]" />
                </motion.div>
             </div>

             <div className="space-y-6">
                <Display className="text-5xl text-white italic">
                  {progress < 30 ? 'Gathering Memories' : progress < 70 ? 'Weaving Digital Silk' : 'Editorial Polishing'}
                </Display>
                <AnimatePresence mode="wait">
                  <motion.p 
                    key={log}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-white/40 font-serif italic text-xl min-h-[1.5em]"
                  >
                    {log}
                  </motion.p>
                </AnimatePresence>
             </div>

             <div className="space-y-4 max-w-xs mx-auto">
                <div className="h-0.5 bg-white/5 rounded-full overflow-hidden">
                   <motion.div 
                      className="h-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                   />
                </div>
                <Label className="text-white/20 text-[9px]">ORCHESTRATING NARRATIVE {progress}%</Label>
             </div>
          </motion.div>
        ) : (
          <motion.div 
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="z-10 space-y-12 w-full max-w-sm"
          >
             <div className="w-28 h-28 bg-white rounded-[40px] flex items-center justify-center text-stone-950 mx-auto shadow-2xl">
                <CheckCircle2 size={48} strokeWidth={1.5} />
             </div>

             <div className="space-y-4">
                <Display className="text-white text-4xl leading-tight">Masterpiece Synthesized</Display>
                <p className="text-white/40 font-serif italic text-xl leading-relaxed">
                   Your journey has been distilled into a heritage-grade narrative.
                </p>
             </div>

             <div className="space-y-5 pt-8">
                <Button 
                   size="xl" 
                   className="w-full"
                   onClick={() => onNavigate('drafts')}
                 >
                   Enter the Narrative
                </Button>
                
                <button 
                   onClick={() => onNavigate('guide-dashboard')}
                   className="text-white/20 font-label-caps text-[10px] tracking-[0.3em] uppercase hover:text-white transition-colors"
                >
                   Dashboard
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
