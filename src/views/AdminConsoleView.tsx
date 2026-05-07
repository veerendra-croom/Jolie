import { useState, useEffect } from 'react';
import { 
  MoreHorizontal
} from 'lucide-react';
import { Button } from '../components/Button';
import { cn } from '../lib/utils';
import { useAuth } from '../services/authService';
import { MaterialIcon } from '../components/MaterialIcon';
import { adminService, seedService } from '../services/dataService';
import { Story, UserProfile } from '../types';

interface AdminConsoleViewProps {
  onNavigate: (view: any) => void;
}

export function AdminConsoleView({ onNavigate }: AdminConsoleViewProps) {
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'moderation'>('dashboard');
  const [stats, setStats] = useState({ totalUsers: 0, totalStories: 0, totalBookings: 0, guidesCount: 0 });
  const [recentActivity, setRecentActivity] = useState<Story[]>([]);
  const [pendingGuides, setPendingGuides] = useState<UserProfile[]>([]);
  const [reportedStories, setReportedStories] = useState<Story[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await adminService.getSystemStats();
      setStats(data);
    };
    fetchStats();

    const unsubActivity = adminService.subscribeToRecentActivity(setRecentActivity);
    const unsubGuides = adminService.subscribeToPendingGuides(setPendingGuides);
    const unsubModeration = adminService.subscribeToReportedStories(setReportedStories);

    return () => {
      unsubActivity();
      unsubGuides();
      unsubModeration();
    };
  }, []);

  const handleVerifyGuide = async (uid: string) => {
    try {
      await adminService.verifyGuide(uid);
      alert('Guide verified successfully');
    } catch (error) {
      console.error(error);
    }
  };

  const handleTakeDown = async (id: string) => {
    try {
      await adminService.takeDownStory(id);
      alert('Narrative archived.');
    } catch (error) {
      console.error(error);
    }
  };

  const handleDismissReport = async (id: string) => {
    try {
      await adminService.dismissReport(id);
      alert('Report dismissed.');
    } catch (error) {
      console.error(error);
    }
  };

  const handleSeed = async () => {
    if (!profile) return;
    setIsSeeding(true);
    try {
      await seedService.seedInitialData(profile.uid, profile.displayName || 'Admin');
      alert('Platform initialized with sample data!');
      const data = await adminService.getSystemStats();
      setStats(data);
    } catch (error) {
      console.error(error);
      alert('Seeding failed. Check console.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FDFBF7]">
       {/* Mobile Header */}
       <header className="md:hidden sticky top-0 z-[60] bg-white border-b border-amber-100 p-4 flex justify-between items-center px-margin-screen">
          <div className="flex flex-col">
            <h1 className="font-serif italic text-2xl text-amber-900 leading-none">Jolie</h1>
            <span className="text-[8px] font-label-caps tracking-widest text-amber-900/40 uppercase">Admin Console</span>
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 bg-amber-900 text-white rounded-xl shadow-lg">
             <MaterialIcon icon="dashboard" size={20} />
          </button>
       </header>

       <aside className={cn(
         "w-full md:w-72 bg-white border-r border-amber-100/50 flex flex-col h-auto md:h-screen sticky top-0 z-50 transition-all duration-300 overflow-hidden",
         !sidebarOpen ? "max-h-0 md:max-h-screen" : "max-h-screen"
       )}>
          <div className="p-10">
             <h1 className="font-serif italic text-4xl text-amber-900">Jolie</h1>
             <p className="font-label-caps text-amber-900/30 text-[10px] tracking-widest mt-2 uppercase">Admin Console</p>
          </div>
          <nav className="px-6 space-y-3 flex-1">
             <NavButton 
               icon="dashboard" 
               label="Dashboard" 
               active={activeTab === 'dashboard'} 
               onClick={() => setActiveTab('dashboard')} 
             />
             <NavButton 
               icon="group" 
               label="Guide Verification" 
               active={activeTab === 'users'} 
               onClick={() => setActiveTab('users')} 
               badge={pendingGuides.length > 0 ? String(pendingGuides.length) : undefined} 
             />
             <NavButton 
               icon="gavel" 
               label="Moderation" 
               active={activeTab === 'moderation'} 
               onClick={() => setActiveTab('moderation')} 
             />
          </nav>
          <div className="p-8">
             <div className="flex items-center gap-3 bg-amber-50/30 p-4 rounded-3xl border border-amber-100/50 shadow-sm">
                <div className="relative">
                  <img 
                    src={profile?.photoURL || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"} 
                    className="w-12 h-12 rounded-full border-2 border-white shadow-md object-cover" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-tertiary rounded-full border-2 border-white" />
                </div>
                <div className="flex-1 min-w-0">
                   <p className="text-sm font-bold text-amber-900 truncate leading-tight">{profile?.displayName || 'Croom App'}</p>
                   <p className="text-[9px] text-amber-900/40 font-label-caps tracking-widest mt-0.5">SUPER ADMIN</p>
                </div>
                <button onClick={signOut} className="p-2 hover:bg-amber-100 rounded-full transition-colors">
                  <MaterialIcon icon="logout" size={18} className="text-amber-900/30" />
                </button>
             </div>
          </div>
       </aside>
       
       <main className="flex-1 p-8 sm:p-16 lg:p-20 overflow-y-auto">
          {activeTab === 'dashboard' ? (
            <>
              <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
                 <div>
                    <h2 className="font-display-lg text-amber-900 leading-tight">Overview</h2>
                    <p className="text-on-surface-variant italic font-serif text-xl sm:text-2xl mt-4 opacity-70">Platform health & real-time monitoring.</p>
                 </div>
                 <div className="flex gap-3 w-full lg:w-auto">
                    <button 
                      onClick={handleSeed}
                      disabled={isSeeding}
                      className="flex-1 lg:flex-none px-8 py-4 bg-white border border-amber-200 text-amber-900 font-bold rounded-full font-label-caps text-[10px] tracking-widest shadow-sm hover:shadow-md transition-all disabled:opacity-50"
                    >
                      {isSeeding ? 'SEEDING...' : 'SEED DATA'}
                    </button>
                    <Button size="xl" className="flex-1 lg:flex-none px-10 text-[10px] tracking-widest shadow-xl shadow-amber-900/10 text-white">REPORT</Button>
                 </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10 mb-20">
                 <StatCard icon="person" label="Active Guides" value={stats.guidesCount.toLocaleString()} trend="+12%" color="amber" />
                 <StatCard icon="auto_awesome" label="Stories Generated" value={stats.totalStories.toLocaleString()} trend="+24%" color="secondary" />
                 <StatCard icon="mail" label="Total Bookings" value={stats.totalBookings.toLocaleString()} trend="+5%" color="stone" />
              </div>

              <div className="bg-white rounded-[40px] border border-amber-100/30 overflow-hidden shadow-2xl shadow-amber-900/[0.03]">
                 <div className="px-10 py-10 border-b border-amber-50 flex justify-between items-center">
                    <h3 className="font-headline-md text-2xl text-amber-900 italic">Recent Stories</h3>
                    <button className="text-primary font-label-caps text-[11px] tracking-widest border-b border-primary/30 pb-0.5 hover:text-amber-900 hover:border-amber-900 transition-all">VIEW ALL</button>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                       <thead className="bg-[#FDFBF7] font-label-caps text-[9px] text-amber-900/30 tracking-widest">
                          <tr>
                             <th className="px-10 py-6">STORY TITLE</th>
                             <th className="px-10 py-6">GUIDE</th>
                             <th className="px-10 py-6">STATUS</th>
                             <th className="px-10 py-6">ACTION</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-amber-50/50">
                          {recentActivity.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-10 py-20 text-center text-on-surface-variant italic opacity-40">No recent activity. Use SEED DATA to populate.</td>
                            </tr>
                          ) : recentActivity.map((item) => (
                            <tr key={item.id} className="hover:bg-amber-50/10 transition-colors group">
                               <td className="px-10 py-8 font-bold text-sm italic text-amber-900">{item.title}</td>
                               <td className="px-10 py-8 text-on-surface-variant/80 text-sm font-medium">{item.authorName}</td>
                               <td className="px-10 py-8">
                                  <span className={cn(
                                    "px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest",
                                    item.status === 'published' ? "bg-tertiary/10 text-tertiary" : "bg-primary/10 text-primary"
                                  )}>{item.status}</span>
                               </td>
                               <td className="px-10 py-8 text-xs text-on-surface-variant/40 text-[10px]">
                                  {item.updatedAt?.toDate ? item.updatedAt.toDate().toLocaleDateString() : 'Now'}
                               </td>
                            </tr>
                          ))}
                       </tbody>
                   </table>
                 </div>
              </div>
            </>
          ) : activeTab === 'users' ? (
            <div className="space-y-10">
               <div>
                  <h2 className="font-display-lg text-amber-900 leading-tight">Guide Verification</h2>
                  <p className="text-on-surface-variant italic font-serif text-2xl mt-4 opacity-70">Review and verify new boutique guides.</p>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {pendingGuides.map(guide => (
                    <div key={guide.uid} className="bg-white p-8 rounded-[44px] border border-amber-100/50 shadow-xl flex gap-6 items-center">
                       <img src={guide.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2"} className="w-24 h-24 rounded-3xl object-cover" />
                       <div className="flex-1">
                          <h4 className="font-serif text-2xl italic text-amber-900">{guide.displayName}</h4>
                          <p className="text-xs text-on-surface-variant/60 mt-1">{guide.email}</p>
                          <div className="flex gap-2 mt-4">
                             <Button size="sm" onClick={() => handleVerifyGuide(guide.uid)} className="px-6 text-[10px] tracking-widest">VERIFY GUIDE</Button>
                             <button className="px-6 py-2 rounded-full border border-amber-100 text-[10px] font-bold tracking-widest text-amber-900/40">DECLINE</button>
                          </div>
                       </div>
                    </div>
                  ))}
                  {pendingGuides.length === 0 && (
                     <div className="col-span-full py-20 text-center bg-white rounded-[44px] border-2 border-dashed border-amber-100">
                        <p className="italic text-amber-900/40">No pending guide applications at this time.</p>
                     </div>
                  )}
               </div>
            </div>
          ) : (
            <div className="space-y-10">
               <div>
                  <h2 className="font-display-lg text-amber-900 leading-tight">Editorial Moderation</h2>
                  <p className="text-on-surface-variant italic font-serif text-2xl mt-4 opacity-70">Protecting the narrative integrity of Jolie.</p>
               </div>

               <div className="bg-white rounded-[40px] border border-amber-100/30 overflow-hidden shadow-2xl">
                  <div className="px-10 py-10 border-b border-amber-50">
                     <h3 className="font-headline-md text-2xl text-amber-900 italic">Flagged Content</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                       <thead className="bg-[#FDFBF7] font-label-caps text-[9px] text-amber-900/30 tracking-widest">
                          <tr>
                             <th className="px-10 py-6">PERSPECTIVE</th>
                             <th className="px-10 py-6">REASON</th>
                             <th className="px-10 py-6">ACTIONS</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-amber-50/50">
                          {reportedStories.length === 0 ? (
                            <tr>
                              <td colSpan={3} className="px-10 py-20 text-center text-on-surface-variant italic opacity-40">The digital garden is serene. No issues reported.</td>
                            </tr>
                          ) : reportedStories.map((story) => (
                            <tr key={story.id} className="hover:bg-amber-50/10 transition-colors group">
                               <td className="px-10 py-8">
                                  <div className="flex items-center gap-4">
                                     <img src={story.image} className="w-12 h-12 rounded-xl object-cover" />
                                     <div>
                                        <p className="font-bold text-amber-900 italic">{story.title}</p>
                                        <p className="text-[10px] text-on-surface-variant/60 font-label-caps uppercase">{story.authorName}</p>
                                     </div>
                                  </div>
                               </td>
                               <td className="px-10 py-8 text-on-surface-variant italic text-sm">
                                  Flagged for narrative review.
                               </td>
                               <td className="px-10 py-8">
                                  <div className="flex gap-2">
                                     <button 
                                       onClick={() => handleDismissReport(story.id)}
                                       className="px-4 py-2 bg-amber-50 text-amber-900 rounded-full text-[9px] font-bold tracking-widest uppercase hover:bg-amber-100 transition-colors"
                                     >
                                        DISMISS
                                     </button>
                                     <button 
                                       onClick={() => handleTakeDown(story.id)}
                                       className="px-4 py-2 bg-red-50 text-red-600 rounded-full text-[9px] font-bold tracking-widest uppercase hover:bg-red-100 transition-colors"
                                     >
                                        TAKE DOWN
                                     </button>
                                  </div>
                               </td>
                            </tr>
                          ))}
                       </tbody>
                    </table>
                  </div>
               </div>
            </div>
          )}
       </main>
    </div>
  );
}

function NavButton({ icon, label, active, badge, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300",
        active ? "bg-[#5D2700] text-white shadow-2xl shadow-amber-950/40 translate-x-1" : "text-amber-900/50 hover:bg-amber-50 hover:translate-x-1"
      )}
    >
      <MaterialIcon icon={icon} size={22} fill={active} />
      <span className="font-title-sm text-sm tracking-wide font-bold">{label}</span>
      {badge && <span className="ml-auto bg-amber-500 text-white px-2.5 py-1 rounded-full text-[10px] font-black shadow-sm">{badge}</span>}
    </button>
  );
}

function StatCard({ label, value, trend, icon, color }: any) {
  return (
    <div className="bg-white p-10 rounded-[44px] border border-amber-100/50 shadow-[0_20px_50px_rgba(127,86,20,0.06)] hover:shadow-[0_30px_70px_rgba(127,86,20,0.1)] transition-all duration-500 group flex flex-col justify-between min-h-[220px]">
       <div className="flex items-center gap-5">
          <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-500", 
            color === 'amber' ? "bg-amber-100 text-amber-900" :
            color === 'secondary' ? "bg-primary-container text-white" :
            "bg-stone-100 text-stone-600"
          )}>
            <MaterialIcon icon={icon} size={26} />
          </div>
          <span className="font-label-caps text-[10px] tracking-[0.15em] text-on-surface-variant font-bold uppercase opacity-60">{label}</span>
       </div>
       <div className="flex items-baseline gap-4 mt-8">
          <span className="text-5xl font-headline-md text-amber-900 tracking-tighter">{value}</span>
          <span className="text-tertiary font-bold text-sm tracking-tight">{trend}</span>
       </div>
    </div>
  );
}
