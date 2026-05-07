import { useState, useEffect, useRef } from 'react';
import { Send, User, ChevronLeft, Sparkles, Bot, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../services/geminiService';
import { useAuth } from '../services/authService';
import { storyService } from '../services/dataService';
import { Story } from '../types';
import { MaterialIcon } from '../components/MaterialIcon';
import { Button } from '../components/Button';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  text: string;
  suggestionId?: string;
}

interface ConciergeViewProps {
  onBack: () => void;
  onNavigateStory?: (id: string) => void;
}

const QUICK_SUGGESTIONS = [
  "Find architectural gems",
  "Looking for quiet cafes",
  "Local artisan markets",
  "Heritage walks nearby"
];

export function ConciergeView({ onBack, onNavigateStory }: ConciergeViewProps) {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Welcome back. I am Jolie, your perspective concierge. How may I refine your exploration today?" }
  ]);
  const [stories, setStories] = useState<Story[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = async () => {
      const allStories = await storyService.getStories();
      setStories(allStories);
      const context = allStories.map(s => `- ${s.title}: ${s.description} (Category: ${s.category})`).join('\n');
      chatRef.current = geminiService.createConciergeChat(context);
    };
    initChat();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isTyping) return;

    const userMessage: Message = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await chatRef.current.sendMessage(textToSend);
      const text = response.text() || "I'm sorry, I'm finding it hard to articulate that right now.";
      
      const mention = stories.find(s => text.toLowerCase().includes(s.title.toLowerCase()));
      
      const modelMessage: Message = { 
        role: 'model', 
        text,
        suggestionId: mention?.id
      };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "The connection to the concierge is temporarily interrupted. Please try again in a moment." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#FDFBF7] overflow-hidden">
      <header className="px-6 py-6 bg-white/80 backdrop-blur-md border-b border-amber-100/50 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-amber-900 flex items-center justify-center text-white shadow-lg">
              <Bot size={20} />
           </div>
           <div>
              <h1 className="font-serif italic text-xl text-amber-900 leading-none">Jolie</h1>
              <p className="text-[9px] font-label-caps text-primary tracking-widest uppercase mt-1">Concierge Mode</p>
           </div>
        </div>
        <button onClick={onBack} className="p-2 hover:bg-amber-50 rounded-full transition-colors text-amber-900">
          <X size={24} />
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-10 pb-40 px-margin-screen max-w-2xl mx-auto w-full">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
              className={cn(
                "flex w-full gap-4 max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
               <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm",
                  msg.role === 'model' ? "bg-amber-900 text-white" : "bg-primary text-white"
               )}>
                  {msg.role === 'model' ? <Sparkles size={14} /> : <User size={14} />}
               </div>
               
               <div className="flex-1 space-y-4">
                  <div className={cn(
                    "p-5 rounded-3xl font-body-md text-sm leading-relaxed shadow-sm border transition-shadow hover:shadow-md",
                    msg.role === 'model' 
                      ? "bg-white text-amber-900 border-amber-100 rounded-tl-none italic text-base" 
                      : "bg-primary text-white border-primary rounded-tr-none"
                  )}>
                    {msg.text}
                  </div>

                  {msg.suggestionId && (
                    <motion.div 
                      key={`suggest-${msg.suggestionId}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white rounded-3xl border border-amber-100 p-4 shadow-xl flex items-center gap-4 cursor-pointer hover:bg-amber-50 transition-all active:scale-95 group"
                      onClick={() => onNavigateStory?.(msg.suggestionId!)}
                    >
                      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-900 group-hover:scale-110 transition-transform">
                        <MaterialIcon icon="auto_stories" size={24} />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold tracking-widest text-amber-900/40 uppercase">Read Reference</p>
                        <p className="text-sm font-bold text-amber-900 line-clamp-1">{stories.find(s => s.id === msg.suggestionId)?.title}</p>
                      </div>
                      <button className="p-2 border border-amber-100 rounded-full text-amber-900 shadow-sm transition-colors group-hover:bg-amber-950 group-hover:text-white group-hover:border-amber-950">
                        <ChevronLeft className="rotate-180" size={16} />
                      </button>
                    </motion.div>
                  )}
               </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="flex gap-4 max-w-[85%]"
            >
               <div className="w-8 h-8 rounded-full bg-amber-900 text-white flex items-center justify-center animate-pulse">
                  <Loader2 size={14} className="animate-spin" />
               </div>
               <div className="p-5 rounded-3xl bg-white text-amber-900 border border-amber-100 italic text-sm shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-900/20 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-amber-900/20 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-amber-900/20 rounded-full animate-bounce"></span>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative p-6 bg-white border-t border-amber-100/50">
         <div className="absolute top-0 left-0 right-0 -translate-y-full px-6 py-4 flex gap-2 overflow-x-auto no-scrollbar mask-fade-right">
            {!isTyping && QUICK_SUGGESTIONS.map((suggestion) => (
              <motion.button
                key={suggestion}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => handleSend(suggestion)}
                className="whitespace-nowrap px-4 py-2 bg-white/80 backdrop-blur-md border border-amber-100 rounded-full text-[11px] font-bold tracking-wide text-amber-900/60 uppercase hover:bg-amber-900 hover:text-white hover:border-amber-950 transition-all shadow-sm"
              >
                {suggestion}
              </motion.button>
            ))}
         </div>

         <div className="max-w-2xl mx-auto flex gap-3">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Jolie anything..."
              className="flex-1 bg-amber-50 rounded-full px-7 py-5 text-base font-serif italic text-amber-900 placeholder:text-amber-900/30 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all border border-amber-100 shadow-sm"
            />
            <button 
               onClick={() => handleSend()}
               disabled={!input.trim() || isTyping}
               className="w-16 h-16 rounded-full bg-amber-950 text-white flex items-center justify-center hover:bg-black transition-all disabled:opacity-40 shadow-xl active:scale-90"
            >
               <Send size={22} />
            </button>
         </div>
      </div>
    </div>
  );
}

