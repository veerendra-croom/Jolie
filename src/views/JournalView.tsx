import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../services/authService';
import { journalService, storyService } from '../services/dataService';
import { Story } from '../types';
import { TopBar } from '../components/TopBar';
import { MagazineCard } from '../components/MagazineCard';
import { Button } from '../components/Button';
import { Bookmark, Sparkles, Map } from 'lucide-react';
import { StorySkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';

interface JournalViewProps {
  onNavigate: (view: any, params?: any) => void;
}

export function JournalView({ onNavigate }: JournalViewProps) {
  const { profile } = useAuth();
  const [savedStories, setSavedStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    return journalService.subscribeToJournal(profile.uid, async (storyIds) => {
      setLoading(true);
      try {
        const stories = await Promise.all(
          storyIds.map(id => storyService.getStory(id))
        );
        setSavedStories(stories.filter(s => s !== null) as Story[]);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    });
  }, [profile]);

  return (
    <div className="pb-32 min-h-screen bg-[#FDFBF7] relative">
      <div className="fixed inset-0 grain-overlay opacity-[0.03] pointer-events-none" />
      
      <TopBar title="Mon Journal" avatar={profile?.photoURL} onNavigate={onNavigate} />
      
      <main className="px-margin-screen pt-12 space-y-16 max-w-screen-md mx-auto relative z-10">
        <motion.header 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-amber-900/10" />
            <p className="font-label-caps text-amber-900/40 tracking-[0.3em] text-[10px] uppercase font-bold">EST. {new Date().getFullYear()}</p>
            <div className="h-px flex-1 bg-amber-900/10" />
          </div>

          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <h1 className="font-serif italic text-6xl text-amber-950 tracking-tighter leading-none">Le Journal</h1>
              <p className="font-sans text-stone-500 uppercase tracking-[0.2em] text-[9px] font-bold">Curated Heritage • Paris, FR</p>
            </div>
            <div className="bg-white border border-amber-900/5 text-amber-950 w-20 h-20 rounded-[28px] flex flex-col items-center justify-center shadow-[0_10px_30px_rgba(127,86,20,0.05)] relative overflow-hidden group">
               <div className="absolute inset-0 bg-amber-50 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
               <Bookmark size={16} className="relative z-10 text-amber-700/30 mb-1" />
               <span className="relative z-10 font-bold text-lg leading-tight">{savedStories.length}</span>
            </div>
          </div>
          <p className="font-serif italic text-2xl text-amber-950/60 leading-relaxed max-w-xl">
            A quiet sanctuary for the narratives that moved you—your digital heritage, woven from the secret paths of Paris.
          </p>
        </motion.header>

        <section className="space-y-12">
          {loading ? (
             <div className="grid grid-cols-1 gap-12">
               <StorySkeleton />
               <StorySkeleton />
             </div>
          ) : savedStories.length === 0 ? (
            <EmptyState 
              icon="bookmark_border"
              title="An Empty Canvas"
              message="Your journal awaits its first fragment of discovery. Save stories you love to see them here."
              action={
                <Button 
                  size="xl" 
                  onClick={() => onNavigate('discovery')} 
                  className="rounded-full h-16 px-10 bg-amber-950 text-white shadow-2xl"
                >
                  DISCOVER STORIES
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-16">
              {savedStories.map((story, idx) => (
                <motion.div 
                  key={story.id} 
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => onNavigate('story', { storyId: story.id })} 
                  className="cursor-pointer group"
                >
                  <MagazineCard 
                    title={story.title}
                    category={story.category}
                    rating={story.rating}
                    resonanceCount={story.resonanceCount}
                    image={story.image}
                    guide={{ name: story.authorName, avatar: story.authorAvatar }}
                    onGuideClick={() => onNavigate('profile', { userId: story.authorId })}
                    variant={idx % 3 === 0 ? 'landscape' : 'portrait'}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <motion.section 
          whileHover={{ y: -5 }}
          className="bg-stone-950 rounded-[56px] p-12 text-white relative overflow-hidden group shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] cursor-pointer"
          onClick={() => onNavigate('itinerary')}
        >
           <motion.div 
             animate={{ 
               scale: [1, 1.1, 1],
               rotate: [12, 10, 12]
             }}
             transition={{ duration: 10, repeat: Infinity }}
             className="absolute top-[-20px] right-[-20px] opacity-10 pointer-events-none"
           >
              <Map size={240} className="stroke-[0.5]" />
           </motion.div>
           
           <div className="relative z-10 space-y-8 max-w-[280px]">
              <div className="space-y-4">
                 <h3 className="font-serif italic text-4xl leading-tight">Master your <br />private itinerary.</h3>
                 <p className="font-sans text-white/40 text-lg leading-relaxed">Map your saved narratives into a seamless physical journey.</p>
              </div>
              <Button size="xl" className="bg-white text-stone-950 rounded-full h-14 px-8 border-none group-hover:scale-105 transition-transform">PLAN JOURNEY</Button>
           </div>
        </motion.section>
      </main>
    </div>
  );
}
