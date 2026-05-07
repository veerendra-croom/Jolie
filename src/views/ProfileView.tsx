import { useState, useEffect } from 'react';
import { ChevronLeft, Settings, MapPin, Star, Share2, Instagram, Twitter, Mail, Lock, ShieldCheck, Globe, Calendar, Users as UsersIcon, Clock, Languages, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../services/authService';
import { storyService, socialService, analyticsService, bookingService } from '../services/dataService';
import { UserProfile, Story } from '../types';
import { Button } from '../components/Button';
import { MagazineCard } from '../components/MagazineCard';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn } from '../lib/utils';
import { MaterialIcon } from '../components/MaterialIcon';

interface ProfileViewProps {
  userId: string;
  onBack: () => void;
  onNavigate: (view: any, params?: any) => void;
  openBooking?: boolean;
}

export function ProfileView({ userId, onBack, onNavigate, openBooking = false }: ProfileViewProps) {
  const { profile: authProfile } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showBooking, setShowBooking] = useState(openBooking);
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    date: '',
    guests: 1,
    notes: '',
  });

  const isOwnProfile = authProfile?.uid === userId;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users', userId);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setUserProfile({ ...data, uid: snap.id });
          
          if (data.role === 'guide') {
            const unsub = isOwnProfile 
              ? storyService.subscribeToGuideDrafts(userId, setStories)
              : storyService.subscribeToPublicStories(userId, setStories);
            
            if (authProfile && !isOwnProfile) {
              const following = await socialService.isFollowing(authProfile.uid, userId);
              setIsFollowing(following);
            }
            
            return () => unsub();
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId, authProfile?.uid]);

  const handleFollow = async () => {
    if (!authProfile) return;
    await socialService.followGuide(authProfile.uid, userId);
    setIsFollowing(true);
    analyticsService.logEvent(authProfile.uid, 'follow', userId, 'user');
  };

  const handleCreateBooking = async () => {
    if (!authProfile || !userProfile) return;
    
    try {
      await bookingService.createBooking({
        guideId: userProfile.uid,
        travelerId: authProfile.uid,
        tourName: "Custom Experience with " + userProfile.displayName,
        customerName: authProfile.displayName || 'Traveler',
        customerAvatar: authProfile.photoURL || undefined,
        date: bookingData.date,
        guests: bookingData.guests,
        notes: bookingData.notes,
        price: 0, 
        currency: 'USD',
        status: 'inquiry',
        paymentStatus: 'unpaid'
      });
      setBookingStep(3);
      analyticsService.logEvent(authProfile.uid, 'booking_inquiry', userProfile.uid, 'guide');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
     <div className="h-screen flex items-center justify-center bg-stone-50">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-stone-950 font-serif italic text-4xl"
        >
          Jolie
        </motion.div>
     </div>
  );

  if (!userProfile) return null;

  return (
    <div className="min-h-screen bg-stone-50 pb-32 overflow-x-hidden relative">
      <div className="fixed inset-0 grain-overlay opacity-[0.03] pointer-events-none" />

      {/* Dynamic Hero Header */}
      <section className="relative h-[40vh] md:h-[50vh] overflow-hidden">
         <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10 }}
            src={userProfile.role === 'guide' ? "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000" : "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=2000"} 
            className="w-full h-full object-cover grayscale-[0.2]"
         />
         <div className="absolute inset-0 bg-stone-950/30" />
         <div className="absolute inset-0 bg-gradient-to-t from-stone-50 via-transparent to-transparent" />
         
         <header className="absolute top-0 left-0 right-0 p-8 flex justify-between items-center z-20">
            <Button 
              variant="outline"
              size="sm"
              onClick={onBack} 
              className="rounded-2xl bg-white/40 backdrop-blur-xl border-white/20 text-stone-950 w-12 h-12 p-0"
            >
               <ChevronLeft size={20} />
            </Button>
            <div className="flex gap-4">
              <Button 
                variant="outline"
                size="sm"
                className="rounded-2xl bg-white/40 backdrop-blur-xl border-white/20 text-stone-950 w-12 h-12 p-0"
              >
                <Share2 size={20} />
              </Button>
              {isOwnProfile && (
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('settings')}
                  className="rounded-2xl bg-white/40 backdrop-blur-xl border-white/20 text-stone-950 w-12 h-12 p-0"
                >
                  <Settings size={20} />
                </Button>
              )}
            </div>
         </header>

         <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center">
            <motion.div 
               initial={{ opacity: 0, scale: 0.8 }}
               animate={{ opacity: 1, scale: 1 }}
               className="relative inline-block"
            >
               <img 
                  src={userProfile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userProfile.uid}`} 
                  className="w-32 h-32 md:w-40 md:h-40 rounded-[56px] border-[8px] border-white shadow-2xl object-cover"
               />
               {userProfile.isVerified && (
                 <div className="absolute -bottom-2 -right-2 bg-primary text-white p-2 md:p-3 rounded-2xl shadow-xl border-4 border-white">
                   <ShieldCheck size={20} />
                 </div>
               )}
            </motion.div>
         </div>
      </section>

      <main className="px-6 md:px-0 max-w-screen-md mx-auto space-y-20 relative z-10 -mt-6">
         {/* Introduction */}
         <section className="text-center space-y-8">
            <div className="space-y-4">
               <h1 className="font-serif italic text-5xl md:text-7xl text-stone-950 tracking-tighter leading-tight">
                 {userProfile.displayName}
               </h1>
               <div className="flex items-center justify-center gap-4">
                  <div className="flex items-center gap-1.5 text-stone-400">
                     <MapPin size={12} />
                     <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Hanoi, VN</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-stone-200" />
                  <div className="flex items-center gap-1.5 text-amber-500">
                     <Star size={12} fill="currentColor" />
                     <span className="text-[10px] font-bold tracking-[0.2em] uppercase">{userProfile.rating || '4.9'} ({userProfile.reviewCount || '0'} REVIEWS)</span>
                  </div>
               </div>
            </div>

            <p className="font-serif italic text-2xl text-stone-500 leading-relaxed max-w-xl mx-auto">
               {userProfile.bio || "Crafting narrative-led explorations through the heritage and whispers of forgotten architecture."}
            </p>

            <div className="flex flex-wrap justify-center gap-2">
               {(userProfile.specialties || ['Heritage Curating', 'Local Folklore', 'Cinematography']).map(tag => (
                 <span key={tag} className="px-4 py-2 bg-white border border-stone-100 rounded-full text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    {tag}
                 </span>
               ))}
            </div>
         </section>

         {/* Meta Stats Dashboard */}
         <section className="grid grid-cols-3 bg-white rounded-[48px] border border-stone-100 shadow-xl py-10">
            <div className="text-center border-r border-stone-50">
               <p className="font-serif italic text-3xl text-stone-950">{stories.length}</p>
               <p className="text-[8px] font-bold text-stone-300 tracking-[0.3em] uppercase mt-2">Archives</p>
            </div>
            <div className="text-center border-r border-stone-50">
               <p className="font-serif italic text-3xl text-stone-950">{userProfile.followerCount || '1.2k'}</p>
               <p className="text-[8px] font-bold text-stone-300 tracking-[0.3em] uppercase mt-2">Echoes</p>
            </div>
            <div className="text-center">
               <p className="font-serif italic text-3xl text-stone-950">{userProfile.responseTime || '2h'}</p>
               <p className="text-[8px] font-bold text-stone-300 tracking-[0.3em] uppercase mt-2">Response</p>
            </div>
         </section>

         {/* Guide Availability & Booking Info */}
         {userProfile.role === 'guide' && !isOwnProfile && (
            <section className="bg-stone-950 rounded-[48px] p-10 text-white space-y-8 shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000" />
               
               <div className="flex flex-col md:flex-row justify-between gap-8 relative z-10">
                  <div className="space-y-4">
                     <div className="flex items-center gap-2 text-primary">
                        <Calendar size={18} />
                        <span className="text-[10px] font-bold tracking-[0.4em] uppercase">Private Booking</span>
                     </div>
                     <h3 className="font-serif italic text-4xl leading-tight max-w-xs">Reserve an exclusive narrative journey.</h3>
                  </div>
                  <div className="flex flex-col items-end gap-2 text-right">
                     <p className="text-[10px] font-bold text-white/40 tracking-widest uppercase">Base Experience</p>
                     <p className="text-4xl font-serif tracking-tight">{userProfile.pricing || '$80'}<span className="text-lg text-white/30 ml-2">/hour</span></p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4 relative z-10">
                  <div className="flex items-center gap-4 bg-white/5 p-6 rounded-[32px] border border-white/10">
                     <Clock className="text-primary" size={20} />
                     <div>
                        <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">Duration</p>
                        <p className="text-xs font-bold uppercase tracking-wider">3 - 6 Hours</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-4 bg-white/5 p-6 rounded-[32px] border border-white/10">
                     <UsersIcon className="text-primary" size={20} />
                     <div>
                        <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">Capacity</p>
                        <p className="text-xs font-bold uppercase tracking-wider">Up to 4 Persons</p>
                     </div>
                  </div>
               </div>

               <Button 
                 onClick={() => setShowBooking(true)}
                 className="w-full bg-white text-stone-950 h-20 rounded-[32px] hover:bg-stone-100 shadow-xl text-lg font-serif italic"
               >
                  Inquire for Availability
               </Button>
            </section>
         )}

         {/* Content Portfolio */}
         <section className="space-y-16">
            <div className="flex flex-col items-center gap-4 text-center">
               <div className="h-[1px] w-12 bg-stone-200" />
               <h3 className="font-serif italic text-5xl text-stone-950">Featured Portfolios</h3>
               <p className="text-[10px] font-bold tracking-[0.4em] text-stone-400 uppercase">Curated Narratives & Series</p>
            </div>

            <div className="grid grid-cols-1 gap-24">
               {stories.map((story, idx) => (
                 <motion.div 
                   key={story.id} 
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   onClick={() => onNavigate('story', { storyId: story.id })}
                   className="cursor-pointer"
                 >
                    <MagazineCard 
                       index={idx}
                       title={story.title}
                       category={story.category}
                       rating={story.rating}
                       resonanceCount={story.resonanceCount}
                       image={story.image}
                       variant={idx % 2 === 0 ? 'portrait' : 'landscape'}
                    />
                 </motion.div>
               ))}
            </div>
         </section>
      </main>

      {/* Booking Initiation Modal Overlay */}
      <AnimatePresence>
         {showBooking && (
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6"
            >
               <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-lg" onClick={() => setShowBooking(false)} />
               
               <motion.div 
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  className="w-full max-w-xl bg-white rounded-t-[48px] md:rounded-[48px] overflow-hidden relative shadow-2xl"
               >
                  <div className="p-10 space-y-8">
                     {bookingStep === 1 && (
                        <>
                           <div className="space-y-2">
                              <h2 className="font-serif italic text-4xl text-stone-950">Begin Inquiry</h2>
                              <p className="text-xs text-stone-400">Share your vision for an exclusive heritable journey.</p>
                           </div>

                           <div className="space-y-6">
                              <div className="space-y-2">
                                 <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-4">Requested Date</label>
                                 <input 
                                    type="date" 
                                    className="w-full bg-stone-50 border border-stone-100 rounded-[28px] px-8 py-5 outline-none focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold uppercase tracking-widest text-stone-900"
                                    value={bookingData.date}
                                    onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                                 />
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                 <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-4">Traveling Party</label>
                                    <select 
                                       className="w-full bg-stone-50 border border-stone-100 rounded-[28px] px-8 py-5 outline-none text-sm font-bold tracking-widest text-stone-900"
                                       value={bookingData.guests}
                                       onChange={(e) => setBookingData({...bookingData, guests: parseInt(e.target.value)})}
                                    >
                                       {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guests</option>)}
                                    </select>
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-4">Preferred Time</label>
                                    <div className="w-full bg-stone-50 border border-stone-100 rounded-[28px] px-8 py-5 text-sm font-bold tracking-widest text-stone-900 flex items-center gap-2">
                                       <MaterialIcon icon="schedule" size={14} className="text-stone-300" />
                                       <span>Custom</span>
                                    </div>
                                 </div>
                              </div>
                           </div>

                           <Button onClick={() => setBookingStep(2)} className="w-full h-18 rounded-[28px]">
                              Continue
                           </Button>
                        </>
                     )}

                     {bookingStep === 2 && (
                        <>
                           <div className="space-y-2">
                              <h2 className="font-serif italic text-4xl text-stone-950">Special Requests</h2>
                              <p className="text-xs text-stone-400">Describe the specific atmosphere or focus of your journey.</p>
                           </div>

                           <textarea 
                              rows={5}
                              className="w-full bg-stone-50 border border-stone-100 rounded-[32px] p-8 outline-none focus:ring-4 focus:ring-primary/5 transition-all text-sm font-serif italic text-stone-900 resize-none"
                              placeholder="e.g. Focused on modernist architecture, seeking a quiet pace for photography..."
                              value={bookingData.notes}
                              onChange={(e) => setBookingData({...bookingData, notes: e.target.value})}
                           />

                           <div className="flex gap-4">
                              <Button variant="outline" onClick={() => setBookingStep(1)} className="flex-1 rounded-[28px]">Back</Button>
                              <Button onClick={handleCreateBooking} className="flex-[2] rounded-[28px]">Send Inquiry</Button>
                           </div>
                        </>
                     )}

                     {bookingStep === 3 && (
                        <div className="py-12 flex flex-col items-center text-center space-y-8">
                           <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                              <CheckCircle2 size={48} />
                           </div>
                           <div className="space-y-2">
                              <h2 className="font-serif italic text-4xl text-stone-950">Inquiry Sent</h2>
                              <p className="text-sm text-stone-400 px-8">Your request has been woven into the guide's editorial queue. Expect a response in the Concierge.</p>
                           </div>
                           <Button onClick={() => setShowBooking(false)} className="w-full rounded-[28px]">Understood</Button>
                        </div>
                     )}
                  </div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>

      {/* Bottom Sticky Action Bar */}
      {!isOwnProfile && authProfile && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-sm px-6 z-50">
           <div className="bg-stone-950/80 backdrop-blur-2xl rounded-full p-2 flex items-center shadow-2xl border border-white/5">
              <div className="flex-1 flex justify-center">
                 <button 
                   onClick={handleFollow}
                   disabled={isFollowing}
                   className={cn(
                     "flex items-center gap-2 px-6 py-4 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                     isFollowing ? "text-primary cursor-default" : "text-white hover:bg-white/10"
                   )}
                 >
                    {isFollowing ? <CheckCircle2 size={14} /> : <UsersIcon size={14} />}
                    {isFollowing ? 'Following' : 'Follow'}
                 </button>
              </div>
              <div className="w-px h-6 bg-white/10" />
              <div className="flex-1 flex justify-center">
                 <button 
                  onClick={() => setShowBooking(true)}
                  className="flex items-center gap-2 px-6 py-4 rounded-full text-[10px] font-bold uppercase tracking-widest text-white hover:bg-white/10"
                 >
                    <Calendar size={14} />
                    Book
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
