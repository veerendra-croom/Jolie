import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Headphones, Volume2, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Story } from '../types';
import { cn } from '../lib/utils';

interface AudioStoryPlayerProps {
  story: Story;
  onClose?: () => void;
}

export function AudioStoryPlayer({ story, onClose }: AudioStoryPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Extract all text content for narration
  const narrativeText = [
    story.title,
    story.description,
    ...(story.content || [])
      .filter(c => c.type === 'text' || c.type === 'quote')
      .map(c => c.body || '')
  ].filter(t => t.length > 0);

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const playText = (index: number) => {
    if (!synthRef.current) return;
    
    synthRef.current.cancel();
    
    const text = narrativeText[index];
    if (!text) {
      setIsPlaying(false);
      setProgress(100);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    // Find a sophisticated voice if available
    const voices = synthRef.current.getVoices();
    const premiumVoice = voices.find(v => v.name.includes('Google UK English Female') || v.name.includes('Samantha'));
    if (premiumVoice) utterance.voice = premiumVoice;
    
    utterance.pitch = 1.1;
    utterance.rate = 0.9;
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      setIsPlaying(true);
      setCurrentTextIndex(index);
    };

    utterance.onend = () => {
      if (index < narrativeText.length - 1) {
        playText(index + 1);
      } else {
        setIsPlaying(false);
        setProgress(100);
      }
    };

    utterance.onerror = (e) => {
      console.error('Speech error', e);
      setIsPlaying(false);
    };

    synthRef.current.speak(utterance);
  };

  const togglePlay = () => {
    if (!synthRef.current) return;

    if (isPlaying) {
      synthRef.current.pause();
      setIsPlaying(false);
    } else {
      if (synthRef.current.paused) {
        synthRef.current.resume();
        setIsPlaying(true);
      } else {
        playText(currentTextIndex);
      }
    }
  };

  const stop = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsPlaying(false);
      setCurrentTextIndex(0);
      setProgress(0);
    }
  };

  // Calculate progress
  useEffect(() => {
    const total = narrativeText.length;
    if (total > 0) {
      const p = (currentTextIndex / total) * 100;
      setProgress(p);
    }
  }, [currentTextIndex, narrativeText.length]);

  return (
    <motion.div 
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm"
    >
      <div className="bg-amber-900/90 backdrop-blur-2xl rounded-full p-4 flex items-center justify-between border border-white/10 shadow-2xl">
        {/* Left: Indicator */}
        <div className="flex items-center gap-4 pl-4 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 animate-pulse">
            <Volume2 size={18} className="text-white/60" />
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] font-label-caps text-white/50 tracking-widest uppercase truncate">Listening Section</p>
            <p className="text-white font-serif italic text-sm truncate max-w-[120px]">{narrativeText[currentTextIndex] || story.title}</p>
          </div>
        </div>

        {/* Center: Progress Circle + Play */}
        <div className="relative flex items-center justify-center">
           <svg className="w-16 h-16 -rotate-90">
             <circle
               cx="32"
               cy="32"
               r="30"
               stroke="currentColor"
               strokeWidth="2"
               fill="transparent"
               className="text-white/10"
             />
             <circle
               cx="32"
               cy="32"
               r="30"
               stroke="currentColor"
               strokeWidth="2"
               fill="transparent"
               strokeDasharray={188.4}
               strokeDashoffset={188.4 - (188.4 * (isPlaying ? (currentTextIndex + 1) / narrativeText.length : currentTextIndex / narrativeText.length)) }
               className="text-primary transition-all duration-1000"
               strokeLinecap="round"
             />
           </svg>
           
           <button 
             onClick={togglePlay}
             className="absolute w-12 h-12 bg-white rounded-full flex items-center justify-center text-amber-900 shadow-xl active:scale-95 transition-transform"
           >
             {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} className="ml-1" fill="currentColor" />}
           </button>
        </div>

        {/* Right: Close/Stop */}
        <div className="pr-4 flex items-center gap-2">
          <button 
            onClick={stop}
            className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white/40 transition-colors"
          >
            <Square size={16} fill="currentColor" />
          </button>
          {onClose && (
            <button 
              onClick={() => { stop(); onClose(); }}
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white transition-colors"
            >
              <Headphones size={20} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
