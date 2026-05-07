import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-8 text-center">
           <div className="absolute inset-0 grain-overlay opacity-[0.03] pointer-events-none" />
           
           <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             className="max-w-md w-full space-y-8"
           >
             <div className="w-24 h-24 bg-amber-900/5 rounded-[40px] flex items-center justify-center mx-auto">
                <AlertTriangle size={40} className="text-amber-900/40" />
             </div>
             
             <div className="space-y-4">
                <h1 className="font-serif italic text-4xl text-amber-950">A Narrative Interruption</h1>
                <p className="text-amber-900/60 font-serif italic text-lg">
                  Even the best stories have their missing pages. We encountered an unexpected error.
                </p>
             </div>

             <div className="p-6 bg-white border border-amber-900/5 rounded-3xl shadow-xl">
                <code className="text-[10px] font-mono text-amber-900/40 block overflow-hidden text-ellipsis">
                  {this.state.error?.message || 'Unknown Narrative Exception'}
                </code>
             </div>

             <motion.button
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={() => window.location.reload()}
               className="inline-flex items-center gap-3 px-8 py-4 bg-amber-950 text-white rounded-2xl font-serif italic text-xl shadow-2xl shadow-amber-900/20"
             >
               <RotateCcw size={20} />
               Rewind Story
             </motion.button>
           </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
