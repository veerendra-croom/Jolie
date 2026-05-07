import { Mail, ArrowRight, RefreshCcw, ChevronLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { useState } from 'react';
import { useAuth } from '../services/authService';

interface EmailVerificationViewProps {
  onBack: () => void;
  onVerified: () => void;
}

export function EmailVerificationView({ onBack, onVerified }: EmailVerificationViewProps) {
  const { profile } = useAuth();
  const [isResending, setIsResending] = useState(false);

  const handleResend = () => {
    setIsResending(true);
    setTimeout(() => setIsResending(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col px-margin-screen py-12">
      <header className="mb-12">
        <button onClick={onBack} className="w-10 h-10 rounded-full border border-amber-100 flex items-center justify-center text-amber-900 bg-white">
          <ChevronLeft size={20} />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center space-y-8 max-w-sm mx-auto">
         <div className="w-24 h-24 bg-primary/10 rounded-[32px] flex items-center justify-center text-primary shadow-xl shadow-primary/5">
            <Mail size={40} />
         </div>

         <div className="space-y-3">
            <h1 className="font-display-md text-3xl text-amber-900">Verify your identity</h1>
            <p className="font-body-md text-on-surface-variant leading-relaxed opacity-70">
               We've sent a curation code to <span className="font-bold text-amber-900 font-serif italic">{profile?.email}</span>. Please verify to unlock the full Jolie experience.
            </p>
         </div>

         <div className="grid grid-cols-4 gap-3 w-full">
            {[1, 2, 3, 4].map(i => (
              <input 
                key={i}
                type="text"
                maxLength={1}
                className="w-full aspect-square bg-white border border-amber-100 rounded-2xl text-center font-display-md text-2xl text-amber-900 focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
              />
            ))}
         </div>

         <div className="w-full space-y-4">
            <Button size="xl" className="w-full bg-amber-900 text-white rounded-full flex items-center justify-center gap-3" onClick={onVerified}>
               Verify & Continue <ArrowRight size={18} />
            </Button>
            
            <button 
              onClick={handleResend}
              disabled={isResending}
              className="flex items-center justify-center gap-2 font-label-caps text-[10px] tracking-widest text-primary font-bold w-full disabled:opacity-50"
            >
              <RefreshCcw size={14} className={isResending ? "animate-spin" : ""} />
              {isResending ? "RESENDING NARRATIVE CODE..." : "RESEND CODE"}
            </button>
         </div>
      </main>

      <footer className="mt-20 text-center">
         <p className="text-[10px] font-label-caps text-on-surface-variant/40 tracking-widest uppercase">
           Having trouble? <a href="#" className="text-primary hover:underline">Speak with a Curator</a>
         </p>
      </footer>
    </div>
  );
}
