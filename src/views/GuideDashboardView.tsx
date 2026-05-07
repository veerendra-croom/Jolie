import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  ArrowLeft, 
  Award, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  BookOpen,
  Users,
  Eye,
  Heart
} from 'lucide-react';
import { useAuth } from '../services/authService';
import { storyService, verificationService } from '../services/dataService';
import { Story, VerificationRequest } from '../types';
import { Button } from '../components/Button';
import { MaterialIcon } from '../components/MaterialIcon';
import { cn } from '../lib/utils';

interface GuideDashboardViewProps {
  onNavigate: (view: any, params?: any) => void;
  onBack: () => void;
}

export function GuideDashboardView({ onNavigate, onBack }: GuideDashboardViewProps) {
  const { profile } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [, setRequest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const tooltipDismissed = localStorage.getItem('jolie_guide_tooltip_dismissed');
    if (!tooltipDismissed) {
      setShowTooltip(true);
    }

    if (!profile) return;
    
    const unsubStories = storyService.subscribeToStories((data) => {
       setStories(data.filter(s => s.authorId === profile.uid));
       setLoading(false);
    });

    verificationService.getMyRequest(profile.uid).then(setRequest);

    return () => unsubStories();
  }, [profile]);

  const stats = [
    { label: 'Published', value: stories.filter(s => s.status === 'published').length, icon: BookOpen, color: 'text-blue-600' },
    { label: 'Total Reach', value: stories.reduce((acc, s) => acc + (s.reach || 0), 0).toLocaleString(), icon: Eye, color: 'text-emerald-600' },
    { label: 'Resonations', value: stories.reduce((acc, s) => acc + (s.resonanceCount || 0), 0), icon: Heart, color: 'text-rose-600' },
    { label: 'Explorers', value: '42', icon: Users, color: 'text-amber-600' },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-32">
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-stone-200 z-50 px-8 py-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
           <div className="flex items-center gap-6">
              <button 
                id="back-from-dashboard"
                onClick={onBack}
                className="w-10 h-10 rounded-full border border-stone-200 flex items-center justify-center hover:bg-stone-50 transition-colors"
              >
                <ArrowLeft size={18} className="text-stone-400" />
              </button>
              <div className="space-y-0.5">
                 <div className="flex items-center gap-2">
                    <h1 className="font-serif italic text-2xl text-amber-950">Curator Studio</h1>
                    {profile?.role === 'admin' && (
                      <span className="px-2 py-0.5 bg-amber-950 text-white text-[7px] font-bold tracking-widest uppercase rounded-full">ADMIN MODE</span>
                    )}
                 </div>
                 <p className="text-[9px] font-bold tracking-[0.3em] text-stone-400 uppercase">Archive Management</p>
              </div>
           </div>
           
           <div className="relative">
             <Button 
              id="archive-feature-btn"
              onClick={() => onNavigate('generate')}
              className="rounded-full bg-amber-950 text-white flex items-center gap-3 pr-6 h-12 shadow-xl shadow-amber-950/20"
             >
                <Plus size={18} />
                <span className="font-sans text-[10px] font-bold tracking-widest uppercase">Archive Feature</span>
             </Button>
             
             {stories.length === 0 && !loading && showTooltip && (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.8, y: 10 }}
                 animate={{ 
                   opacity: [0, 1, 1, 0.8], 
                   scale: [0.8, 1.05, 1, 1],
                   y: 0 
                 }}
                 transition={{ 
                   duration: 3,
                   times: [0, 0.2, 0.8, 1],
                   repeat: Infinity,
                   repeatDelay: 2
                 }}
                 onClick={() => {
                   setShowTooltip(false);
                   localStorage.setItem('jolie_guide_tooltip_dismissed', 'true');
                 }}
                 className="absolute -bottom-12 right-0 bg-amber-950 border border-amber-900/10 shadow-xl rounded-2xl px-4 py-2 whitespace-nowrap z-50 cursor-pointer pointer-events-auto"
               >
                 <div className="absolute -top-1 right-1/2 translate-x-1/2 w-2 h-2 bg-amber-950 border-l border-t border-amber-900/10 rotate-45" />
                 <p className="text-[9px] font-bold text-white tracking-wider">START YOUR FIRST TOUR HERE</p>
               </motion.div>
             )}
           </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 pt-32 space-y-16">
        {/* Verification Status Card */}
        <section>
          <div className="bg-white rounded-[40px] p-8 border border-amber-900/5 shadow-xl shadow-stone-900/5 overflow-hidden relative">
             <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="flex gap-6 items-center">
                   <div className={cn(
                     "w-20 h-20 rounded-3xl flex items-center justify-center",
                     !profile?.isVerified ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"
                   )}>
                      {profile?.isVerified ? <Award size={32} /> : <Clock size={32} />}
                   </div>
                   <div className="space-y-1">
                      <div className="flex items-center gap-2">
                         <h3 className="font-serif text-2xl text-amber-950">
                           {profile?.isVerified ? 'Verified Heritage Curator' : 'Standard Curator Access'}
                         </h3>
                         {profile?.isVerified && <CheckCircle2 size={18} className="text-emerald-500" />}
                      </div>
                      <p className="text-stone-400 text-sm max-w-md leading-relaxed">
                        {profile?.isVerified 
                          ? 'Your perspectives are vetted and elevated in the global archive. You have access to priority narration and advanced analytics.'
                          : profile?.verificationStatus === 'pending'
                            ? 'Our heritage board is currently reviewing your credentials. This process ensures the highest editorial standards in the archive.'
                            : 'Standard accounts can archive draft stories. Apply for verification to publish globally and earn heritage status.'}
                      </p>
                   </div>
                </div>

                {!profile?.isVerified && (
                  <Button 
                    id="apply-verification-btn"
                    variant="outline"
                    onClick={() => onNavigate('verification-apply')}
                    disabled={profile?.verificationStatus === 'pending'}
                    className="rounded-2xl border-amber-950/10 text-amber-950 hover:bg-amber-950 hover:text-white transition-all px-8 h-12 flex items-center gap-2"
                  >
                    {profile?.verificationStatus === 'pending' ? (
                      <>
                        <Clock size={16} />
                        VETTING IN PROGRESS
                      </>
                    ) : (
                      <>
                        APPLY FOR VERIFICATION
                        <ChevronRight size={16} />
                      </>
                    )}
                  </Button>
                )}
             </div>
             
             {/* Decorative background element */}
             <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-amber-50 rounded-full blur-3xl opacity-50" />
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
           {stats.map((stat, i) => (
             <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-8 rounded-[32px] border border-amber-900/5 shadow-sm space-y-4"
             >
                <div className={cn("w-10 h-10 rounded-2xl bg-opacity-10 flex items-center justify-center", stat.color.replace('text', 'bg'))}>
                   <stat.icon className={stat.color} size={20} />
                </div>
                <div className="space-y-0.5">
                   <p className="text-[10px] font-bold tracking-widest text-stone-400 uppercase">{stat.label}</p>
                   <p className="text-3xl font-serif text-amber-950">{stat.value}</p>
                </div>
             </motion.div>
           ))}
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
           <div className="lg:col-span-2 space-y-10">
              <div className="flex justify-between items-center px-2">
                 <h2 className="font-serif italic text-3xl text-amber-950">Editorial Archive</h2>
                 <button className="text-[10px] font-bold text-amber-600 tracking-[0.2em] uppercase hover:underline">Full Archive</button>
              </div>

              {loading ? (
                <div className="space-y-6">
                   {[1,2,3].map(i => <div key={i} className="h-32 bg-stone-100 rounded-[32px] animate-pulse" />)}
                </div>
              ) : stories.length === 0 ? (
                <div className="bg-white rounded-[40px] border border-dashed border-stone-200 p-20 text-center space-y-6">
                   <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto text-stone-300">
                      <BookOpen size={24} />
                   </div>
                   <div className="space-y-2">
                      <h4 className="font-serif italic text-xl text-amber-950">Archive is Empty</h4>
                      <p className="text-stone-400 text-sm max-w-xs mx-auto">You haven't archived any perspectives yet. Begin your curation journey by creating your first story.</p>
                   </div>
                   <Button onClick={() => onNavigate('generate')} className="bg-amber-950 text-white rounded-2xl px-10">
                      BEGIN CURATION
                   </Button>
                </div>
              ) : (
                <div className="space-y-6">
                   {stories.map((story) => (
                      <motion.div 
                        key={story.id}
                        whileHover={{ y: -4 }}
                        className="bg-white p-4 rounded-[36px] border border-amber-900/5 shadow-xl shadow-stone-900/5 flex gap-6 cursor-pointer group"
                        onClick={() => onNavigate('story', { storyId: story.id })}
                      >
                         <div className="w-28 h-28 rounded-[28px] overflow-hidden flex-shrink-0">
                            <img src={story.image} className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-700" />
                         </div>
                         <div className="flex-1 py-2 flex flex-col justify-between">
                            <div className="space-y-2">
                               <div className="flex justify-between items-start">
                                  <span className="text-[9px] font-bold text-amber-900/40 tracking-widest uppercase">{story.category}</span>
                                  <div className={cn(
                                    "px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest border",
                                    story.status === 'published' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
                                  )}>
                                     {story.status}
                                  </div>
                               </div>
                               <h3 className="font-serif text-xl text-amber-950 line-clamp-1">{story.title}</h3>
                            </div>
                            
                            <div className="flex gap-6 text-stone-400">
                               <div className="flex items-center gap-1.5">
                                  <Eye size={12} />
                                  <span className="text-[10px] font-medium">{story.reach || 0}</span>
                               </div>
                               <div className="flex items-center gap-1.5">
                                  <Heart size={12} />
                                  <span className="text-[10px] font-medium">{story.resonanceCount || 0}</span>
                               </div>
                            </div>
                         </div>
                      </motion.div>
                   ))}
                </div>
              )}
           </div>

           <div className="space-y-12">
              <div className="space-y-6">
                 <h2 className="font-serif italic text-2xl text-amber-950">Curator Intel</h2>
                 <div className="bg-amber-950 rounded-[40px] p-8 text-white space-y-8 relative overflow-hidden group">
                    <div className="relative z-10 space-y-4">
                       <div className="flex items-center gap-2 opacity-50">
                          <MaterialIcon icon="psychology" size={16} />
                          <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Jolie AI Insight</span>
                       </div>
                       <p className="font-serif italic text-xl leading-relaxed text-amber-50/90">
                         "The Latin Quarter is resonating strongly with 'Secret Gardens' narratives. Perspectives shared on hidden courtyards see 2.5x more interaction."
                       </p>
                       <Button className="w-full bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl py-6 hover:bg-white/20 transition-all font-sans text-[10px] font-bold tracking-[0.2em] uppercase">
                          GENERATE LOCATION INTEL
                       </Button>
                    </div>
                    {/* Abstract AI glow */}
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-500 rounded-full blur-[80px] opacity-20 pointer-events-none group-hover:scale-150 transition-transform duration-1000" />
                 </div>
              </div>

              <div className="space-y-6">
                 <h3 className="text-[10px] font-bold tracking-[0.3em] text-stone-400 uppercase">Utility Actions</h3>
                 <div className="bg-white rounded-[40px] border border-amber-900/5 p-4 space-y-2">
                    {[
                      { label: 'Curation Guidelines', icon: 'auto_stories' },
                      { label: 'Contributor Support', icon: 'support_agent' },
                      { label: 'Heritage Ethics', icon: 'gavel' },
                      { label: 'Advanced Analytics', icon: 'monitoring' },
                    ].map(item => (
                       <button 
                        key={item.label}
                        className="w-full flex items-center justify-between p-5 rounded-3xl hover:bg-stone-50 transition-colors group"
                       >
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-400 group-hover:text-amber-950 transition-colors">
                                <MaterialIcon icon={item.icon} size={20} />
                             </div>
                             <span className="text-sm font-medium text-stone-600 group-hover:text-amber-950 transition-colors">{item.label}</span>
                          </div>
                          <ChevronRight size={16} className="text-stone-300 group-hover:text-amber-950 transition-transform group-hover:translate-x-1" />
                       </button>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
