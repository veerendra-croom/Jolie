import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Button, 
  Display, 
  Label, 
  Lead, 
  DURATIONS, 
  EASING 
} from '../design-system';
import { JolieLogo } from '../design-system/components/ui/JolieLogo';

interface OnboardingViewProps {
  onSignUp: () => void;
  onLogin: () => void;
}

const STEPS = [
  {
    title: "Preserve the Fleeting",
    desc: "Every step you take is a thread in the collective tapestry of history. Jolie ensures your heritage never fades.",
    functional: "AI-driven archiving for curators.",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&q=80&w=2070"
  },
  {
    title: "The Ghost of Journeys Past",
    desc: "Walk through curated archives that breathe life into ancient stones. Experience the world through the eyes of creators.",
    functional: "Discover cultural archives & hidden gems.",
    image: "https://images.unsplash.com/photo-1493246507139-91e8bef99c1e?auto=format&fit=crop&q=80&w=2070"
  }
];

export function OnboardingView({ onSignUp, onLogin }: OnboardingViewProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const next = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
    else onSignUp();
  };

  return (
    <main className="relative h-screen w-full flex flex-col justify-end overflow-hidden bg-stone-950">
      {/* Immersive Background */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={step}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.05, opacity: 0 }}
          transition={{ duration: DURATIONS.narrative, ease: EASING.cinematic }}
          className="absolute inset-0 z-0"
        >
          <img 
            src={STEPS[step].image} 
            alt="Scenic Heritage" 
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-stone-950/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="fixed inset-0 grain opacity-[0.03] pointer-events-none" />

      {/* Top Navigation */}
      <div className="absolute top-12 right-10 z-20">
        <button 
          onClick={onSignUp}
          className="text-white/40 hover:text-white transition-colors"
        >
          <Label className="text-white/60">Skip</Label>
        </button>
      </div>

      <div className="relative z-10 px-8 pb-12 flex flex-col gap-8 md:max-w-xl md:mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATIONS.cinematic, ease: EASING.luxury }}
        >
          <JolieLogo variant="light" />
        </motion.div>

        {/* Narrative Content */}
        <div className="min-h-[240px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`text-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: DURATIONS.gentle, ease: EASING.luxury }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3">
                 <div className="h-px w-6 bg-primary" />
                 <Label className="text-primary">{STEPS[step].functional}</Label>
              </div>

              <Display className="text-white text-5xl leading-tight">
                {STEPS[step].title}
              </Display>
              
              <Lead className="text-white/50 italic max-w-sm">
                {STEPS[step].desc}
              </Lead>
            </motion.div>
          </AnimatePresence>
        </div>
        
        {/* Action System */}
        <div className="flex flex-col gap-4">
          <Button 
            size="xl" 
            className="w-full h-16" 
            onClick={next}
          >
            <span className="mr-3">
              {step === STEPS.length - 1 ? "Begin Journey" : "Next Experience"} 
            </span>
            <ArrowRight size={18} />
          </Button>

          <Button 
            variant="outline" 
            className="w-full border-white/10 text-white/40 hover:bg-white/5"
            onClick={() => navigate('/sample-story')}
          >
            Experience a Real Story
          </Button>
          
          <button 
            onClick={onLogin}
            className="w-full py-4 transition-all"
          >
             <Label className="text-white/20 hover:text-white/40 tracking-[0.4em]">
                I already have an account
             </Label>
          </button>
        </div>

        {/* Dynamic Progress */}
        <div className="flex justify-center gap-4">
          {STEPS.map((_, i) => (
            <motion.div 
              key={i} 
              initial={false}
              animate={{ 
                width: i === step ? 40 : 8,
                backgroundColor: i === step ? "var(--color-primary)" : "rgba(255,255,255,0.1)"
              }}
              className="h-1 rounded-full" 
            />
          ))}
        </div>
      </div>
    </main>
  );
}
