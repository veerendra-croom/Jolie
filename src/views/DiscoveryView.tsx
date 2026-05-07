import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Map as MapIcon, Sparkles, ShieldCheck, Compass, Users, Bookmark, TrendingUp } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { MagazineCard } from '../components/MagazineCard';
import { Button } from '../components/Button';
import { Skeleton, StorySkeleton } from '../components/Skeleton';
import { useAuth } from '../services/authService';
import { cn } from '../lib/utils';
import { storyService, captureService, marketplaceService, analyticsService } from '../services/dataService';
import { Story, Capture, UserProfile } from '../types';
import { NarrativeMapView } from './NarrativeMapView';
import { formatDistanceToNow } from 'date-fns';
import { MaterialIcon } from '../components/MaterialIcon';
import { GuideCard } from '../components/GuideCard';
import { DiscoveryCollection } from '../components/DiscoveryCollection';
import { EmptyState } from '../components/EmptyState';

type DiscoverySegment = 'narratives' | 'guides' | 'collections' | 'trending';

export function DiscoveryView({ onNavigate }: { onNavigate: (view: any, params?: any) => void }) {
  const { profile } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [guides, setGuides] = useState<UserProfile[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [activeSegment, setActiveSegment] = useState<DiscoverySegment>('narratives');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);
  const [globalEchoes, setGlobalEchoes] = useState<Capture[]>([]);

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      // Stories subscription
      const unsubStories = storyService.subscribeToStories((s) => setStories(s));
      
      // Guides & Collections (Initial fetch, keeping it simple for now)
      try {
        const [g, c] = await Promise.all([
          marketplaceService.getFeaturedGuides(),
          marketplaceService.getCuratedCollections()
        ]);
        setGuides(g);
        setCollections(c);
      } catch (err) {
        console.error(err);
      }
      
      setLoading(false);
      return unsubStories;
    };

    const unsubCaptures = captureService.subscribeToGlobalCaptures(10, setGlobalEchoes);
    const cleanupPromise = fetchData();

    return () => {
      cleanupPromise.then(unsub => unsub?.());
      unsubCaptures();
    };
  }, []);

  const filteredStories = stories.filter(s => {
    const query = searchQuery.toLowerCase();
    return s.title.toLowerCase().includes(query) || 
           s.description.toLowerCase().includes(query) ||
           s.tags?.some(t => t.toLowerCase().includes(query));
  });

  const SEGMENTS: { id: DiscoverySegment; label: string; icon: any }[] = [
    { id: 'narratives', label: 'Narratives', icon: Compass },
    { id: 'guides', label: 'Experts', icon: Users },
    { id: 'collections', label: 'Archives', icon: Bookmark },
    { id: 'trending', label: 'Trending', icon: TrendingUp }
  ];

  const handleGuideClick = (guideId: string) => {
    analyticsService.logEvent(profile?.uid, 'view', guideId, 'guide');
    onNavigate('profile', { userId: guideId });
  };

  const handleStoryClick = (storyId: string) => {
    analyticsService.logEvent(profile?.uid, 'view', storyId, 'story');
    onNavigate('story', { storyId });
  };

  return (
    <div className="pb-48 bg-stone-50 min-h-screen relative overflow-x-hidden">
      <div className="fixed inset-0 grain-overlay opacity-[0.03] pointer-events-none" />

      <TopBar 
        title="Editorial Desk" 
        avatar={profile?.photoURL} 
        onNavigate={onNavigate} 
      />

      <main className="mt-12 space-y-24 max-w-screen-md mx-auto relative px-6 md:px-0">
        {/* Cinematic Header */}
        <header className="space-y-16">
          <div className="space-y-4">
             <div className="flex items-center gap-3">
                <div className="w-10 h-[1px] bg-primary/30" />
                <span className="text-[10px] font-bold tracking-[0.6em] text-primary uppercase">The Global Archive</span>
             </div>
             <h1 className="font-serif italic text-7xl md:text-9xl text-stone-950 tracking-tighter leading-[0.85]">
                Discovery
             </h1>
          </div>

          <div className="relative group">
            <Search size={22} className="absolute left-8 top-1/2 -translate-y-1/2 text-stone-300 group-focus-within:text-primary transition-colors" />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-20 pr-10 py-8 bg-white border border-stone-200 rounded-[40px] outline-none focus:ring-4 focus:ring-primary/5 shadow-2xl shadow-stone-900/5 transition-all placeholder:text-stone-300 font-serif italic text-2xl text-stone-950"
              placeholder="Search guides, archives, and echoes..."
            />
          </div>
        </header>

        {/* Discovery Segments Navigation */}
        <section className="sticky top-20 z-[45] -mx-6 px-6 py-4 bg-stone-50/80 backdrop-blur-xl border-b border-stone-200/50">
          <div className="flex gap-4 overflow-x-auto no-scrollbar">
            {SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                onClick={() => setActiveSegment(seg.id)}
                className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all whitespace-nowrap border",
                  activeSegment === seg.id 
                    ? "bg-stone-950 text-white border-stone-950 shadow-xl" 
                    : "bg-white text-stone-400 border-stone-100 hover:border-stone-300"
                )}
              >
                <seg.icon size={12} />
                {seg.label}
              </button>
            ))}
          </div>
        </section>

        {/* Content Layers */}
        <div className="space-y-32">
          {activeSegment === 'narratives' && (
            <>
              {/* Featured Narratives (Immersive) */}
              <section className="space-y-12">
                <div className="flex justify-between items-end">
                   <div className="space-y-1">
                      <h2 className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase">Editorial Selection</h2>
                      <p className="font-serif italic text-stone-400 text-sm">Cinematic journeys curated for the curious.</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 gap-24">
                   {loading ? (
                     Array.from({ length: 2 }).map((_, i) => <StorySkeleton key={i} />)
                   ) : filteredStories.slice(0, 3).map((story, idx) => (
                     <motion.div 
                       key={story.id} 
                       initial={{ opacity: 0, y: 20 }}
                       whileInView={{ opacity: 1, y: 0 }}
                       viewport={{ once: true }}
                       onClick={() => handleStoryClick(story.id)}
                       className="cursor-pointer"
                     >
                       <MagazineCard 
                         index={idx}
                         title={story.title}
                         category={story.category}
                         rating={story.rating}
                         resonanceCount={story.resonanceCount}
                         image={story.image}
                         guide={{ name: story.authorName, avatar: story.authorAvatar }}
                         variant={idx % 2 === 0 ? 'portrait' : 'landscape'}
                       />
                     </motion.div>
                   ))}
                </div>
              </section>

              {/* Collective Echoes (Horizontal Fragments) */}
              {globalEchoes.length > 0 && (
                 <section className="space-y-12 -mx-6 px-6">
                    <div className="space-y-1">
                      <h2 className="text-[10px] font-bold tracking-[0.4em] text-stone-300 uppercase">Live Echoes</h2>
                      <p className="font-serif italic text-stone-400 text-sm">Synchronous perspectives from the grid.</p>
                    </div>

                    <div className="flex gap-6 overflow-x-auto pb-8 no-scrollbar">
                       {globalEchoes.map((echo) => (
                          <motion.div 
                             key={echo.id}
                             whileHover={{ y: -5 }}
                             onClick={() => handleStoryClick(echo.storyId)}
                             className="flex-shrink-0 w-64 bg-white rounded-[32px] overflow-hidden shadow-lg border border-stone-100 group relative cursor-pointer"
                          >
                             <div className="p-6 relative z-10">
                                <div className="flex items-center gap-3 mb-4">
                                   <img src={echo.userAvatar} className="w-8 h-8 rounded-full border border-stone-100" />
                                   <div>
                                      <p className="text-[9px] font-bold text-stone-950 tracking-wider uppercase">{echo.userName}</p>
                                      <p className="text-[8px] text-stone-400 uppercase tracking-widest">{formatDistanceToNow(echo.createdAt?.toDate() || new Date())} ago</p>
                                   </div>
                                </div>
                                <p className="font-serif italic text-sm text-stone-600 leading-relaxed line-clamp-3">
                                   {echo.content}
                                </p>
                             </div>
                             {echo.type === 'photo' && (
                                <div className="h-40 relative">
                                   <img src={echo.content} className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-700" />
                                   <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white to-transparent" />
                                </div>
                             )}
                          </motion.div>
                       ))}
                    </div>
                 </section>
              )}
            </>
          )}

          {activeSegment === 'guides' && (
            <section className="space-y-12">
               <div className="space-y-1">
                  <h2 className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase">Expert Curators</h2>
                  <p className="font-serif italic text-stone-400 text-sm">Connect with verified heritage specialists.</p>
               </div>

               <div className="flex gap-8 overflow-x-auto pb-12 -mx-6 px-6 no-scrollbar">
                  {guides.map(guide => (
                    <GuideCard 
                      key={guide.uid} 
                      guide={guide} 
                      onClick={() => handleGuideClick(guide.uid)} 
                      onBook={(e) => {
                        e.stopPropagation();
                        onNavigate('profile', { userId: guide.uid, openBooking: true });
                      }}
                    />
                  ))}
               </div>

               {/* Guide Specializations */}
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['Local History', 'Culinary Heritage', 'Zen Architecture', 'Hidden Artisans'].map(specialty => (
                    <button key={specialty} className="p-8 bg-white border border-stone-100 rounded-[32px] text-center space-y-4 hover:border-primary transition-all group">
                       <MaterialIcon icon="explore" className="text-stone-200 group-hover:text-primary" size={24} />
                       <p className="text-[10px] font-bold text-stone-950 uppercase tracking-widest">{specialty}</p>
                    </button>
                  ))}
               </div>
            </section>
          )}

          {activeSegment === 'collections' && (
            <section className="space-y-12">
               <div className="space-y-1">
                  <h2 className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase">Dynamic Archives</h2>
                  <p className="font-serif italic text-stone-400 text-sm">Thematic collections curated by Jolie Editors.</p>
               </div>

               <div className="flex gap-8 overflow-x-auto pb-12 -mx-6 px-6 no-scrollbar">
                  {collections.length > 0 ? collections.map(col => (
                    <DiscoveryCollection 
                      key={col.id}
                      title={col.title}
                      count={col.storyIds?.length || 0}
                      image={col.image}
                      onClick={() => {}}
                    />
                  )) : (
                    <>
                      <DiscoveryCollection 
                        title="Sacred Silences" 
                        count={8} 
                        image="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=1000"
                        onClick={() => {}}
                      />
                      <DiscoveryCollection 
                        title="Hidden Hanoi" 
                        count={12} 
                        image="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&q=80&w=1000"
                        onClick={() => {}}
                        className="bg-primary/5"
                      />
                      <DiscoveryCollection 
                        title="Artisan Trails" 
                        count={6} 
                        image="https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=1000"
                        onClick={() => {}}
                      />
                    </>
                  )}
               </div>
            </section>
          )}

          {activeSegment === 'trending' && (
            <section className="space-y-16">
               <div className="text-center space-y-4">
                  <TrendingUp className="text-primary mx-auto" size={48} />
                  <div className="space-y-1">
                    <h2 className="text-[10px] font-bold tracking-[0.5em] text-stone-950 uppercase">Momentum Report</h2>
                    <p className="font-serif italic text-stone-400 text-sm">Journeys resonating most with the digital collective.</p>
                  </div>
               </div>

               <div className="space-y-24">
                  {stories.slice(0, 5).sort((a,b) => (b.resonanceCount || 0) - (a.resonanceCount || 0)).map((story, idx) => (
                    <motion.div 
                       key={story.id}
                       initial={{ opacity: 0 }}
                       whileInView={{ opacity: 1 }}
                       onClick={() => handleStoryClick(story.id)}
                       className="relative"
                    >
                       <div className="absolute -left-12 top-0 text-[120px] font-serif italic text-stone-100 select-none leading-none -z-10">
                          {idx + 1}
                       </div>
                       <MagazineCard 
                         index={idx}
                         title={story.title}
                         category={story.category}
                         rating={story.rating}
                         resonanceCount={story.resonanceCount}
                         image={story.image}
                         guide={{ name: story.authorName, avatar: story.authorAvatar }}
                         variant="landscape"
                       />
                    </motion.div>
                  ))}
               </div>
            </section>
          )}
        </div>
      </main>

      {/* Persistence Controls */}
      <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4">
        <motion.button 
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onNavigate('concierge')}
          className="w-16 h-16 bg-stone-950 text-white rounded-3xl flex items-center justify-center shadow-2xl group overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <Sparkles size={24} className="group-hover:rotate-12 transition-transform relative z-10" />
        </motion.button>

        <motion.button 
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowMap(true)}
          className="h-16 px-10 bg-white border border-stone-200 text-stone-950 rounded-3xl flex items-center gap-4 shadow-2xl font-serif italic text-xl"
        >
          <MapIcon size={20} className="text-primary" />
          Perspective Map
        </motion.button>
      </div>

      <AnimatePresence>
        {showMap && (
          <NarrativeMapView 
            stories={stories} 
            onClose={() => setShowMap(false)} 
            onSelectStory={handleStoryClick}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
