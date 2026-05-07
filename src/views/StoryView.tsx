import { useState, useEffect } from 'react';
import { ArrowLeft, Mail, Star, Bookmark, BookmarkCheck, Check, Headphones, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/Button';
import { MaterialIcon } from '../components/MaterialIcon';
import { storyService, journalService, bookingService, resonanceService, captureService } from '../services/dataService';
import { useAuth } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { Story, Capture } from '../types';
import { cn, generateDeepLink } from '../lib/utils';
import { AudioStoryPlayer } from '../components/AudioStoryPlayer';
import { formatDistanceToNow } from 'date-fns';

interface StoryViewProps {
  storyId: string | null;
  onBack: () => void;
  onNavigate: (view: any, params?: any) => void;
}

export function StoryView({ storyId, onBack, onNavigate }: StoryViewProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isResonated, setIsResonated] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [captures, setCaptures] = useState<Capture[]>([]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (storyId === 'sample') {
      const mockSample: Story = {
        id: 'sample',
        title: 'The Silent Courtyards of Le Marais',
        description: 'A journey through the hidden whispers of Paris, where time stands still behind heavy oak doors.',
        authorName: 'Julianne Vane',
        authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
        authorId: 'sample-author',
        category: 'HERITAGE',
        rating: 4.9,
        resonanceCount: 1240,
        image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=2000',
        status: 'published',
        tags: ['Paris', 'History', 'Le Marais'],
        createdAt: new Date(),
        updatedAt: new Date(),
        content: [
           { id: '1', type: 'text', title: 'The Threshold of Silence', body: 'Behind the bustling streets of the 4th arrondissement lie portals to another era. These courtyards are not just spaces; they are the lungs of historical Paris.' },
           { id: '2', type: 'quote', body: 'To walk through Le Marais is to listen to the stones breathing.', cite: 'A Local Curator' },
           { id: '3', type: 'image', image: 'https://images.unsplash.com/photo-1547619293-8676bb684000?auto=format&fit=crop&q=80&w=2000', label: 'The entrance to Hotel de Sully, a masterpiece of Louis XIII style.' }
        ]
      };
      setStory(mockSample);
      setLoading(false);
      return;
    }

    if (!storyId || !profile) return;
    
    const fetchStory = async () => {
      setLoading(true);
      try {
        const data = await storyService.getStory(storyId);
        setStory(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchStory();

    const unsubJournal = journalService.subscribeToJournal(profile.uid, (savedIds) => {
      setIsSaved(savedIds.includes(storyId));
    });

    const unsubResonance = resonanceService.subscribeToStoryResonations(storyId, (resonated) => {
      setIsResonated(resonated);
    });

    const unsubCaptures = captureService.subscribeToStoryCaptures(storyId, (data) => {
      setCaptures(data);
    });

    return () => {
      if (unsubJournal) unsubJournal();
      if (unsubResonance) unsubResonance();
      if (unsubCaptures) unsubCaptures();
    };
  }, [storyId, profile]);

  const handleToggleResonance = async () => {
    if (storyId === 'sample') {
       showToast('Create an account to resonate with perspectives.', 'info');
       return;
    }
    if (!profile || !storyId || !story) return;
    try {
      await resonanceService.toggleResonance(profile.uid, storyId, story.resonanceCount || 0);
      if (!isResonated) {
         showToast('Perspective Resonated', 'success');
      }
    } catch (error) {
      showToast('Connection interference', 'error');
    }
  };

  const handleToggleSave = async () => {
    if (storyId === 'sample') {
       showToast('Create an account to save stories to your journal.', 'info');
       return;
    }
    if (!profile || !storyId) return;
    if (isSaved) {
      await journalService.unsaveStory(profile.uid, storyId);
      showToast('Story removed from your journal', 'info');
    } else {
      await journalService.saveStory(profile.uid, storyId);
      showToast('Story saved to your journal', 'success');
    }
  };

  const handleReport = async () => {
     if (!storyId || !profile) return;
     setIsReporting(true);
     try {
        await storyService.updateStory(storyId, { reported: true, reportedBy: profile.uid });
        showToast('Story reported to moderators', 'info');
     } catch (error) {
        showToast('Failed to report story', 'error');
        console.error(error);
     } finally {
        setIsReporting(false);
     }
  };

  const handleBooking = async () => {
    if (storyId === 'sample') {
       showToast('Create an account to book individual heritage tours.', 'info');
       return;
    }
    if (!profile || !story || isBooking) return;
    setIsBooking(true);
    try {
      await bookingService.createBooking({
        guideId: story.authorId,
        travelerId: profile.uid,
        tourName: story.title,
        customerName: profile.displayName || 'Traveler',
        customerAvatar: profile.photoURL || '',
        date: new Date().toLocaleDateString(),
        guests: 1,
        notes: "I enjoyed your story and would love to experience it in person."
      });
      setBookingSuccess(true);
      showToast('Booking request sent successfully', 'success');
      setTimeout(() => setBookingSuccess(false), 3000);
    } catch (error) {
      showToast('Failed to send booking request', 'error');
      console.error(error);
    } finally {
      setIsBooking(false);
    }
  };

  const handleShare = async () => {
    if (!storyId || !story) return;
    const shareUrl = generateDeepLink('story', { storyId });
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: `Check out this heritage story: ${story.title}`,
          url: shareUrl,
        });
        showToast('Shared successfully', 'success');
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link copied to clipboard', 'success');
      } catch (err) {
        showToast('Failed to copy link', 'error');
      }
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#FDFBF7]">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-12"
        >
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-amber-950 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-serif italic text-3xl text-amber-950">J</span>
            </div>
          </div>
          <motion.span 
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-[10px] font-bold tracking-[0.4em] text-amber-900/40 uppercase"
          >
            Synthesizing Archives
          </motion.span>
        </motion.div>
      </div>
    );
  }

  if (!story) return null;

  return (
    <main className="pb-32 bg-[#FDFBF7] min-h-screen relative overflow-x-hidden">
      <div className="fixed inset-0 grain-overlay opacity-[0.02] pointer-events-none z-[100]" />

      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={cn(
          "fixed top-0 inset-x-0 z-[60] flex justify-between items-center px-6 py-4 transition-all duration-700",
          scrolled ? "bg-[#FDFBF7]/80 backdrop-blur-3xl border-b border-amber-900/5 py-4" : "bg-transparent py-8"
        )}
      >
        <div className="max-w-screen-xl mx-auto w-full flex justify-between items-center">
          <motion.button 
            whileHover={{ scale: 1.1, x: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={onBack} 
            className="w-12 h-12 flex items-center justify-center rounded-[20px] bg-white border border-amber-100 shadow-2xl transition-all text-amber-950"
          >
            <ArrowLeft size={20} />
          </motion.button>
          
          <motion.div 
            animate={{ opacity: scrolled ? 1 : 0, y: scrolled ? 0 : -10 }}
            className="font-serif italic text-3xl text-amber-950 tracking-tighter"
          >
            Jolie
          </motion.div>

          <div className="flex gap-4">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleShare}
              className="w-12 h-12 flex items-center justify-center rounded-[20px] bg-white border border-amber-100 shadow-2xl transition-all text-amber-950"
            >
              <Share2 size={20} />
            </motion.button>

            {!showAudioPlayer && (
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAudioPlayer(true)}
                className="w-12 h-12 bg-stone-900 text-white rounded-[20px] transition-all shadow-2xl flex items-center justify-center"
              >
                <Headphones size={20} />
              </motion.button>
            )}
            <motion.button 
              whileHover={{ rotate: 15 }}
              onClick={handleReport} 
              className={cn("w-12 h-12 flex items-center justify-center rounded-[20px] bg-white border border-amber-100 shadow-2xl transition-all", isReporting ? "text-red-500 animate-pulse" : "text-amber-950/20 hover:text-red-500")}
            >
               <MaterialIcon icon="flag" size={20} />
            </motion.button>
          </div>
        </div>
      </motion.header>

      <section className="relative h-[100vh] w-full overflow-hidden">
        <motion.img 
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          transition={{ duration: 10, ease: 'linear' }}
          src={story.image} 
          className="absolute inset-0 w-full h-full object-cover grayscale-[0.1]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-stone-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#FDFBF7] via-[#FDFBF7]/20 to-transparent" />
        
        <div className="absolute bottom-16 left-0 right-0 px-8 mx-auto w-full max-w-screen-md">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1.2 }}
            className="space-y-12"
          >
            <div className="flex flex-wrap items-center gap-4">
              <span className="bg-stone-950 text-white px-6 py-2.5 rounded-full tracking-[0.3em] text-[10px] uppercase font-bold shadow-2xl ring-1 ring-white/10">
                {story.category}
              </span>
              <div className="flex items-center gap-1.5 text-[10px] text-amber-950 font-bold tracking-widest bg-white/80 backdrop-blur-2xl px-5 py-2.5 rounded-full border border-white shadow-xl uppercase">
                <Star size={14} className="fill-amber-500 text-amber-500" /> {story.rating}
              </div>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleToggleResonance}
                className={cn(
                  "flex items-center gap-3 text-[10px] font-bold tracking-widest px-6 py-2.5 rounded-full border transition-all uppercase shadow-xl",
                  isResonated 
                    ? "bg-amber-950 text-white border-amber-950" 
                    : "bg-white/80 backdrop-blur-2xl text-amber-950 border-white hover:bg-white"
                )}
              >
                <MaterialIcon 
                  icon={isResonated ? "favorite" : "favorite_border"} 
                  size={16} 
                  className={isResonated ? "text-red-400" : "text-amber-950/20"} 
                />
                <span>{story.resonanceCount || 0} RESONATIONS</span>
              </motion.button>
            </div>
            
            <h1 className="font-serif italic text-7xl sm:text-9xl text-amber-950 leading-[0.85] tracking-tighter mix-blend-multiply opacity-90">{story.title}</h1>
            
            <div className="flex items-center gap-4 pt-4">
              <div className="h-px w-12 bg-amber-900/20" />
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-4 cursor-pointer group" 
                onClick={() => onNavigate('profile', { userId: story.authorId })}
              >
                 <div className="relative">
                   <img src={story.authorAvatar || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200"} className="w-16 h-16 rounded-[28px] border-4 border-white shadow-2xl object-cover ring-1 ring-amber-900/5 transition-transform group-hover:scale-105" />
                   <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-2xl border-[3px] border-white shadow-lg" />
                 </div>
                 <div className="text-amber-950">
                    <p className="text-[9px] font-bold tracking-[0.3em] opacity-30 uppercase mb-1">Narration by</p>
                    <p className="font-serif italic text-2xl group-hover:text-amber-700 transition-colors">{story.authorName}</p>
                 </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-8 py-32 max-w-screen-md mx-auto space-y-32 relative z-10 transition-all duration-1000">
        <motion.div
           initial={{ opacity: 0 }}
           whileInView={{ opacity: 1 }}
           viewport={{ once: true }}
           className="relative"
        >
          <div className="absolute -left-12 top-0 text-8xl font-serif text-amber-900/5 italic select-none">Intro</div>
          <p className="font-serif italic text-3xl sm:text-4xl text-amber-950/70 leading-[1.6] max-w-2xl mx-auto first-letter:text-7xl first-letter:float-left first-letter:mr-4 first-letter:mt-2 first-letter:text-amber-950 first-letter:font-serif first-letter:not-italic">
            {story.description}
          </p>
        </motion.div>

        {story.content?.map((section, idx) => (
          <motion.div 
            key={section.id} 
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-150px" }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="group"
          >
            {section.type === 'text' && (
              <div className="prose prose-stone max-w-none">
                {section.label && (
                   <div className="flex items-center gap-4 mb-12">
                      <div className="h-px flex-1 bg-amber-900/10" />
                      <p className="font-label-caps text-amber-900/30 tracking-[0.4em] text-[10px] uppercase font-bold">{section.label}</p>
                      <div className="h-px flex-1 bg-amber-900/10" />
                   </div>
                )}
                {section.title && <h2 className="font-serif italic text-5xl mb-16 text-amber-950 tracking-tight leading-tight">{section.title}</h2>}
                <p className="font-sans text-amber-950/80 leading-[2] text-2xl lg:text-3xl whitespace-pre-line font-medium opacity-90 drop-shadow-sm">
                  {section.body}
                </p>
              </div>
            )}

            {section.type === 'quote' && (
              <div className="text-center py-24 px-12 bg-white rounded-[64px] shadow-[0_60px_120px_-30px_rgba(127,86,20,0.12)] border border-amber-900/5 italic my-24 relative overflow-hidden group/quote">
                 <div className="absolute inset-0 bg-stone-50/30 pointer-events-none opacity-0 group-hover/quote:opacity-100 transition-opacity duration-1000" />
                 <span className="font-serif text-[240px] text-amber-950 leading-none absolute -top-16 left-8 opacity-[0.03] select-none">“</span>
                 <blockquote className="font-serif italic text-amber-950 leading-[1.3] text-4xl sm:text-5xl max-w-xl mx-auto relative z-10 transition-transform duration-700 group-hover/quote:scale-[1.02]">
                    {section.body}
                 </blockquote>
                 {section.cite && (
                    <div className="mt-16 flex flex-col items-center gap-4 relative z-10">
                       <div className="w-12 h-px bg-amber-950/20" />
                       <cite className="font-label-caps text-amber-950/40 tracking-[0.4em] text-[11px] uppercase font-bold not-italic font-sans tracking-[0.5em]">— {section.cite}</cite>
                    </div>
                 )}
              </div>
            )}

            {section.type === 'image' && (
              <div className="rounded-[64px] overflow-hidden shadow-[0_60px_100px_-20px_rgba(0,0,0,0.3)] relative my-24 group/img ring-1 ring-black/5">
                 <motion.img 
                  whileHover={{ scale: 1.08 }}
                  transition={{ duration: 2 }}
                  src={section.image} 
                  className="w-full h-auto object-cover grayscale-[0.2] group-hover/img:grayscale-0 transition-all duration-1000" 
                  referrerPolicy="no-referrer"
                 />
                 <AnimatePresence>
                   {section.label && (
                     <motion.div 
                       initial={{ opacity: 0, y: 20 }}
                       whileInView={{ opacity: 1, y: 0 }}
                       className="absolute bottom-12 left-12 right-12 bg-white/10 backdrop-blur-3xl border border-white/20 p-8 rounded-[40px] shadow-2xl"
                     >
                       <div className="text-[9px] font-bold tracking-[0.3em] text-white/40 uppercase mb-3">Annotation // Observation</div>
                       <p className="text-white font-serif italic text-xl leading-relaxed">{section.label}</p>
                     </motion.div>
                   )}
                 </AnimatePresence>
              </div>
            )}
          </motion.div>
        ))}

        {captures.length > 0 && (
           <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="pt-20 space-y-16"
           >
              <div className="flex flex-col items-center gap-6">
                 <div className="h-px w-24 bg-amber-900/10" />
                 <h3 className="font-serif italic text-5xl text-amber-950">Modern Echoes</h3>
                 <p className="text-stone-400 font-sans tracking-widest text-[10px] font-bold uppercase">Perspectives from the Digital Collective</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                 {captures.map((capture) => (
                    <motion.div 
                       key={capture.id}
                       whileHover={{ y: -10 }}
                       className="bg-white rounded-[44px] overflow-hidden shadow-xl border border-amber-900/5 group"
                    >
                       {capture.type === 'photo' ? (
                          <div className="aspect-[4/5] relative overflow-hidden">
                             <img src={capture.content} className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700" referrerPolicy="no-referrer" />
                             <div className="absolute inset-x-6 bottom-6 bg-white/20 backdrop-blur-2xl border border-white/20 p-6 rounded-[32px] translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                                <div className="flex items-center gap-3">
                                   <img src={capture.userAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"} className="w-8 h-8 rounded-full border border-white/50 shadow-lg" />
                                   <div className="flex-1">
                                      <p className="text-[10px] font-bold text-white tracking-widest uppercase">{capture.userName}</p>
                                      <p className="text-[9px] text-white/60 font-medium">{formatDistanceToNow(capture.createdAt?.toDate() || new Date())} ago</p>
                                   </div>
                                </div>
                             </div>
                          </div>
                       ) : (
                          <div className="p-10 flex flex-col h-full bg-stone-50/50">
                             <span className="font-serif text-6xl text-amber-950/5 leading-none mb-4 italic select-none">“</span>
                             <p className="font-serif italic text-2xl text-amber-900/80 leading-relaxed flex-1">
                                {capture.content}
                             </p>
                             <div className="mt-10 flex items-center gap-4">
                                <img src={capture.userAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"} className="w-10 h-10 rounded-full border border-amber-950/10 shadow-sm" />
                                <div className="flex-1">
                                   <p className="text-[10px] font-bold text-amber-950 tracking-widest uppercase">{capture.userName}</p>
                                   <p className="text-[9px] text-amber-950/40 font-medium">{formatDistanceToNow(capture.createdAt?.toDate() || new Date())} ago</p>
                                </div>
                             </div>
                          </div>
                       )}
                    </motion.div>
                 ))}
              </div>
           </motion.div>
        )}

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="pt-32 space-y-20 pb-20 text-center"
        >
           <div className="flex items-center justify-center gap-6 opacity-10">
              <div className="h-px w-16 bg-amber-950" />
              <div className="font-serif italic text-2xl text-amber-950 uppercase tracking-widest">Fin</div>
              <div className="h-px w-16 bg-amber-950" />
           </div>

           {profile?.role === 'guide' ? (
             <div className="space-y-12 max-w-xl mx-auto">
                <h3 className="font-serif italic text-5xl text-amber-950">Seal the Archive</h3>
                <p className="font-sans text-stone-500 text-xl leading-relaxed">By finalizing this narrative, you etch your perspective into the digital collective of Paris.</p>
                <div className="flex flex-col gap-6 w-full">
                  <Button 
                    size="xl" 
                    className="w-full rounded-[32px] h-20 shadow-[0_30px_60px_-10px_rgba(127,86,20,0.25)] bg-amber-950 text-white text-xs font-bold tracking-[0.3em]"
                    disabled={story.status === 'published'}
                    onClick={async () => {
                      if (!storyId) return;
                      await storyService.updateStory(storyId, { status: 'published' });
                      setStory(prev => prev ? { ...prev, status: 'published' } : null);
                    }}
                  >
                    {story.status === 'published' ? 'ENTRY IN ARCHIVE' : 'PUBLISH HERITAGE'}
                  </Button>
                  <Button size="xl" variant="outline" className="w-full rounded-[32px] h-20 border-amber-950/10 text-amber-950/40 hover:text-amber-950 text-xs font-bold tracking-[0.3em]" onClick={onBack}>BACK TO WORKSPACE</Button>
                </div>
             </div>
           ) : (
             <div className="max-w-xl mx-auto space-y-16">
               <div className="space-y-8">
                  <h3 className="font-serif italic text-6xl text-amber-950 tracking-tighter">Your private journey begins.</h3>
                  <p className="font-sans text-stone-500 text-xl leading-relaxed">Curate your own walk with {story.authorName.split(' ')[0]}—a bespoke narrative designed exclusively for your perspective.</p>
               </div>
               
               <div className="grid grid-cols-1 gap-6 w-full">
                  <Button 
                    size="xl" 
                    className={cn(
                      "w-full rounded-[32px] h-20 shadow-[0_30px_60px_-10px_rgba(127,86,20,0.3)] transition-all duration-1000 text-xs font-bold tracking-[0.3em]",
                      bookingSuccess ? "bg-emerald-600 shadow-emerald-950/20" : "bg-amber-950"
                    )}
                    onClick={handleBooking}
                    disabled={isBooking || bookingSuccess}
                  >
                    {bookingSuccess ? (
                      <span className="flex items-center gap-4"><Check size={28} /> BOOKING CONFIRMED</span>
                    ) : isBooking ? (
                      "SYNTHESIZING..."
                    ) : (
                      "RESERVE PRIVATE TOUR"
                    )}
                  </Button>
                  <Button 
                    size="xl" 
                    variant="outline" 
                    className={cn(
                      "w-full rounded-[32px] h-20 border-amber-900/10 text-amber-950 transition-all duration-500 text-xs font-bold tracking-[0.3em]",
                      isSaved ? "bg-amber-50 border-amber-900/20" : ""
                    )}
                    onClick={handleToggleSave}
                  >
                    <span className="flex items-center gap-4">
                      {isSaved ? <BookmarkCheck size={24} className="text-amber-700" /> : <Bookmark size={24} />}
                      {isSaved ? "RESERVED IN JOURNAL" : "SAVE TO ARCHIVE"}
                    </span>
                  </Button>
               </div>
             </div>
           )}
        </motion.div>
      </section>

      <AnimatePresence>
        {showAudioPlayer && (
          <AudioStoryPlayer 
            story={story} 
            onClose={() => setShowAudioPlayer(false)} 
          />
        )}
      </AnimatePresence>
    </main>
  );
}
