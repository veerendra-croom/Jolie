import { ArrowRight, Camera, Mic, Edit3, Sparkles } from 'lucide-react';
import { Button } from '../components/Button';
import { useAuth } from '../services/authService';

interface GuideWorkflowIntroViewProps {
  onNext: () => void;
  onSkip: () => void;
}

export function GuideWorkflowIntroView({ onNext, onSkip }: GuideWorkflowIntroViewProps) {
  const { profile } = useAuth();
  
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 w-full bg-[#FDFBF7] border-b border-stone-200/50 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onSkip} className="p-1 hover:bg-amber-50 rounded-full transition-colors">
            <MaterialIcon icon="arrow_back" className="text-amber-700" />
          </button>
          <span className="font-serif italic text-2xl text-amber-900">Jolie</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-8 h-1 bg-primary-container rounded-full" />
          <div className="w-8 h-1 bg-primary-container rounded-full" />
          <div className="w-8 h-1 bg-surface-container-highest rounded-full" />
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container shadow-sm border border-white">
          <img 
            className="w-full h-full object-cover" 
            src={profile?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200"} 
            alt="Profile"
          />
        </div>
      </header>

      <main className="flex-1 px-margin-screen py-10 max-w-2xl mx-auto w-full overflow-y-auto">
        {/* Editorial Header */}
        <section className="mb-10 text-center md:text-left animate-in fade-in slide-in-from-top-4 duration-700">
          <span className="font-label-caps text-[10px] text-primary uppercase tracking-[0.2em] mb-3 block">Step 2: Creative Workflow</span>
          <h1 className="font-display-lg text-4xl text-on-surface mb-4 leading-tight">Capture and Create</h1>
          <p className="font-body-lg text-on-surface-variant max-w-md mx-auto md:mx-0 opacity-80 leading-relaxed">
            Effortlessly document your journeys. Turn moments into polished tour highlights with our intelligent toolkit.
          </p>
        </section>

        {/* Feature Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {/* Large Image Card */}
          <div className="relative group rounded-[32px] overflow-hidden aspect-[4/5] md:aspect-auto md:row-span-2 shadow-xl shadow-amber-900/5 group border border-amber-900/5 first-step">
            <img 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
              src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1000" 
              alt="Visual Memory"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-amber-950/90 via-amber-950/20 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8">
              <div className="flex items-center gap-4 text-white mb-3">
                <div className="bg-white/20 backdrop-blur-md p-3 rounded-2xl">
                  <Camera size={24} />
                </div>
                <h3 className="font-headline-md text-2xl italic">Visual Memory</h3>
              </div>
              <p className="text-white/70 font-body-md text-sm leading-relaxed">Snap and store high-res references for your next route.</p>
            </div>
          </div>

          {/* Voice Card */}
          <div className="bg-white rounded-[32px] p-8 border border-amber-900/5 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-tertiary/10 rounded-2xl flex items-center justify-center mb-6 text-tertiary">
              <Mic size={24} />
            </div>
            <div>
              <h3 className="font-headline-md text-xl text-on-surface mb-2 italic">Audio Insights</h3>
              <p className="font-body-md text-sm text-on-surface-variant opacity-70">Record oral histories or quick thoughts while walking.</p>
            </div>
          </div>

          {/* Notes Card */}
          <div className="bg-primary/5 rounded-[32px] p-8 border border-primary/10 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 text-primary">
              <Edit3 size={24} />
            </div>
            <div>
              <h3 className="font-headline-md text-xl text-on-surface mb-2 italic">Smart Annotations</h3>
              <p className="font-body-md text-sm text-on-surface-variant opacity-70">Jot down historical facts or local secrets on the fly.</p>
            </div>
          </div>
        </div>

        {/* Co-pilot Teaser Section */}
        <section className="bg-white rounded-[40px] p-10 mb-24 shadow-2xl shadow-primary/5 border border-amber-900/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Sparkles size={80} className="text-primary" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary/10 p-2 rounded-full">
                <Sparkles size={16} className="text-primary" />
              </div>
              <span className="font-label-caps text-[10px] text-primary tracking-widest uppercase">AI SYNCED</span>
            </div>
            <h4 className="font-headline-md text-2xl mb-4 text-on-surface italic">The Co-Pilot Assist</h4>
            <p className="font-body-md text-on-surface-variant leading-relaxed opacity-80">
              Our AI automatically transcribes your voice notes and organizes photos by location, preparing a "Boutique Script" for your upcoming tour.
            </p>
          </div>
        </section>
      </main>

      {/* Fixed Action Bar */}
      <footer className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-xl px-6 pb-10 pt-4 border-t border-amber-100/50 flex flex-col items-center gap-4 z-50">
        <Button 
          size="xl" 
          className="w-full max-w-md bg-primary-container text-white h-14 rounded-full font-bold shadow-xl shadow-primary-container/30 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          onClick={onNext}
        >
          Next step
          <ArrowRight size={20} />
        </Button>
        <button 
          onClick={onSkip}
          className="text-on-surface-variant font-label-caps tracking-[0.2em] py-2 text-[10px] uppercase opacity-50 hover:opacity-100 transition-opacity"
        >
          Skip for now
        </button>
      </footer>
    </div>
  );
}

function MaterialIcon({ icon, size = 24, className = "" }: { icon: string, size?: number, className?: string }) {
  return (
    <span 
      className={`material-symbols-outlined ${className}`} 
      style={{ fontSize: size }}
    >
      {icon}
    </span>
  );
}
