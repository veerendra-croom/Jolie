import { WifiOff, AlertCircle, Home, RefreshCw } from 'lucide-react';
import { Button } from '../components/Button';

interface ErrorViewProps {
  type: '404' | 'offline';
  onBack: () => void;
}

export function ErrorView({ type, onBack }: ErrorViewProps) {
  const content = {
    '404': {
      icon: <AlertCircle size={60} />,
      title: "Narrative Lost",
      desc: "The path you are looking for has been moved or doesn't exist in our current curation.",
      button: "Return Home"
    },
    'offline': {
      icon: <WifiOff size={60} />,
      title: "Discovery Paused",
      desc: "It seems the digital connection has faded. We'll resume once you're back in range.",
      button: "Retry Pulse"
    }
  };

  const active = content[type];

  return (
    <div className="h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-10 text-center">
       <div className="w-32 h-32 bg-amber-50 rounded-full flex items-center justify-center text-amber-900/20 mb-8 animate-pulse">
          {active.icon}
       </div>
       <h1 className="font-serif italic text-4xl text-amber-900 mb-4">{active.title}</h1>
       <p className="font-body-md text-on-surface-variant max-w-xs mx-auto leading-relaxed opacity-60 mb-10">
          {active.desc}
       </p>
       
       <div className="space-y-4 w-full max-w-sm">
          <Button 
            size="xl" 
            onClick={onBack} 
            className="w-full bg-amber-900 text-white rounded-full flex items-center justify-center gap-3"
          >
            {type === '404' ? <Home size={18} /> : <RefreshCw size={18} />}
            <span className="font-label-caps tracking-widest text-[10px] uppercase font-bold">{active.button}</span>
          </Button>
          
          <button 
            onClick={() => window.location.reload()}
            className="font-label-caps text-[10px] text-on-surface-variant/40 tracking-widest uppercase hover:text-amber-900 transition-colors"
          >
            Force App Refresh
          </button>
       </div>
    </div>
  );
}
