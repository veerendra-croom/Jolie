import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Users as UsersIcon, CheckCircle2, Clock, MessageSquare, CreditCard, ChevronRight, XCircle, AlertCircle, Sparkles } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { Button } from '../components/Button';
import { useAuth } from '../services/authService';
import { bookingService, analyticsService } from '../services/dataService';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { Booking } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

import { MaterialIcon } from '../components/MaterialIcon';

type BookingTab = 'all' | 'requests' | 'active' | 'history';

export function BookingsView({ onNavigate }: { onNavigate: (view: any) => void }) {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<BookingTab>('requests');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    let unsubscribe: any;
    
    if (profile.role === 'guide') {
      unsubscribe = bookingService.subscribeToBookings(profile.uid, (data) => {
        setBookings(data as Booking[]);
        setLoading(false);
      });
    } else {
      unsubscribe = bookingService.subscribeToCustomerBookings(profile.uid, (data) => {
        setBookings(data as Booking[]);
        setLoading(false);
      });
    }
    
    return () => unsubscribe?.();
  }, [profile]);

  const getFilteredBookings = () => {
    switch (activeTab) {
      case 'requests':
        return bookings.filter(b => ['inquiry', 'negotiation'].includes(b.status));
      case 'active':
        return bookings.filter(b => ['confirmed', 'upcoming'].includes(b.status));
      case 'history':
        return bookings.filter(b => ['completed', 'cancelled', 'archived'].includes(b.status));
      default:
        return bookings;
    }
  };

  const handleUpdateStatus = async (id: string, status: Booking['status']) => {
    try {
      await bookingService.updateBookingStatus(id, status);
      showToast(`Journey ${status} successfully`, 'success');
      analyticsService.logEvent(profile?.uid, 'booking_status_change', id, 'booking');
    } catch (error) {
      showToast('Action failed. Please try again.', 'error');
    }
  };

  const TABS: { id: BookingTab; label: string }[] = [
    { id: 'requests', label: 'Requests' },
    { id: 'active', label: 'Ongoing' },
    { id: 'history', label: 'History' },
    { id: 'all', label: 'All' }
  ];

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'inquiry': return 'bg-amber-100 text-amber-700';
      case 'negotiation': return 'bg-primary/10 text-primary';
      case 'confirmed': return 'bg-emerald-100 text-emerald-700';
      case 'upcoming': return 'bg-stone-950 text-white';
      case 'completed': return 'bg-stone-100 text-stone-500';
      case 'cancelled': return 'bg-rose-100 text-rose-700';
      default: return 'bg-stone-100 text-stone-700';
    }
  };

  return (
    <div className="pb-48 bg-stone-50 min-h-screen relative overflow-x-hidden">
      <div className="fixed inset-0 grain-overlay opacity-[0.03] pointer-events-none" />
      
      <TopBar title="Bookings" avatar={profile?.photoURL} onNavigate={onNavigate} />

      <main className="max-w-xl mx-auto px-6 py-12 space-y-16">
        <header className="space-y-4">
           <div className="flex items-center gap-3">
              <div className="w-10 h-[1px] bg-primary/30" />
              <span className="text-[10px] font-bold tracking-[0.6em] text-primary uppercase">Scheduler</span>
           </div>
           <h1 className="font-serif italic text-7xl text-stone-950 tracking-tighter leading-none">Journeys</h1>
           <p className="font-serif italic text-stone-400 text-lg">Managing the flow of narratives between worlds.</p>
        </header>

        {/* Tab Navigation */}
        <section className="flex gap-4 p-1.5 bg-white rounded-full border border-stone-100 shadow-xl shadow-stone-900/5">
           {TABS.map(tab => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               className={cn(
                 "flex-1 py-4 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative overflow-hidden",
                 activeTab === tab.id 
                   ? "bg-stone-950 text-white shadow-2xl" 
                   : "text-stone-300 hover:text-stone-950"
               )}
             >
               {tab.label}
               {activeTab === tab.id && (
                 <motion.div 
                   layoutId="tab-pill" 
                   className="absolute inset-0 bg-stone-950 -z-10"
                   transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                 />
               )}
             </button>
           ))}
        </section>

        <section className="space-y-12">
           <AnimatePresence mode="popLayout">
              {loading ? (
                <div className="space-y-8">
                   {[1,2,3].map(i => (
                     <div key={i} className="h-64 bg-white rounded-[48px] animate-pulse border border-stone-100" />
                   ))}
                </div>
              ) : getFilteredBookings().length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <EmptyState 
                    icon="event_note"
                    title="Silence in the Schedule"
                    message="No journeys match this filter. The currents of exploration are quiet for now."
                  />
                </motion.div>
              ) : (
                getFilteredBookings().map((booking) => (
                  <motion.div 
                    key={booking.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group bg-white rounded-[56px] p-10 shadow-xl border border-stone-100 space-y-10 transition-all hover:shadow-2xl relative"
                  >
                     <div className="flex justify-between items-start">
                        <div className="flex gap-6">
                           <div className="relative">
                              <img 
                                src={booking.customerAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.id}`} 
                                className="w-16 h-16 rounded-[28px] object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700" 
                              />
                              <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center border border-stone-50 shadow-md">
                                 <MaterialIcon icon={profile?.role === 'guide' ? 'person' : 'explore'} size={14} className="text-primary" />
                              </div>
                           </div>
                           <div className="space-y-1">
                              <h3 className="font-serif italic text-3xl text-stone-950">{booking.customerName}</h3>
                              <p className="text-[9px] font-bold text-stone-300 uppercase tracking-widest leading-none">{booking.tourName}</p>
                           </div>
                        </div>
                        <span className={cn(
                          "px-6 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest",
                          getStatusColor(booking.status)
                        )}>
                          {booking.status}
                        </span>
                     </div>

                     <div className="grid grid-cols-2 gap-4 border-y border-stone-50 py-8">
                        <div className="flex items-center gap-4">
                           <CalendarIcon size={18} className="text-stone-300" />
                           <div>
                              <p className="text-[8px] font-bold text-stone-300 uppercase tracking-widest">Date</p>
                              <p className="text-xs font-bold text-stone-950">{booking.date}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <UsersIcon size={18} className="text-stone-300" />
                           <div>
                              <p className="text-[8px] font-bold text-stone-300 uppercase tracking-widest">Party</p>
                              <p className="text-xs font-bold text-stone-950">{booking.guests} EXPLORERS</p>
                           </div>
                        </div>
                     </div>

                     <div className="bg-stone-50 rounded-[32px] p-8 space-y-4 relative overflow-hidden">
                        <div className="flex items-center gap-3 opacity-30 absolute top-6 right-8">
                           <MessageSquare size={14} />
                           <span className="text-[8px] font-bold uppercase tracking-widest">Notes</span>
                        </div>
                        <p className="font-serif italic text-stone-600 leading-relaxed text-lg">
                           "{booking.notes || 'No specific notes shared for this journey.'}"
                        </p>
                        {booking.customRequests && (
                          <div className="pt-4 border-t border-stone-100/50">
                             <p className="text-[9px] font-bold text-stone-300 uppercase tracking-widest mb-1">Custom Requests</p>
                             <p className="text-xs text-stone-500 italic">{booking.customRequests}</p>
                          </div>
                        )}
                     </div>

                     <div className="flex gap-4">
                        {profile?.role === 'guide' && booking.status === 'inquiry' && (
                           <>
                              <Button variant="outline" className="flex-1 rounded-[28px]" onClick={() => handleUpdateStatus(booking.id, 'cancelled')}>Decline</Button>
                              <Button className="flex-[2] rounded-[28px]" onClick={() => handleUpdateStatus(booking.id, 'negotiation')}>Discuss Details</Button>
                           </>
                        )}
                        
                        {profile?.role === 'guide' && booking.status === 'negotiation' && (
                           <>
                              <Button className="flex-1 rounded-[28px]" onClick={() => handleUpdateStatus(booking.id, 'confirmed')}>Accept & Log</Button>
                           </>
                        )}

                        {booking.status === 'confirmed' && (
                           <div className="w-full flex items-center justify-between bg-emerald-50 text-emerald-700 p-6 rounded-[32px] border border-emerald-100">
                              <div className="flex items-center gap-3">
                                 <CheckCircle2 size={18} />
                                 <span className="text-[10px] font-bold uppercase tracking-widest">Journey Confirmed</span>
                              </div>
                              <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-700 bg-white" onClick={() => handleUpdateStatus(booking.id, 'upcoming')}>Mark Upcoming</Button>
                           </div>
                        )}

                        {booking.status === 'upcoming' && (
                           <Button className="w-full bg-stone-950 rounded-[28px] flex items-center justify-between px-10">
                              <div className="flex items-center gap-4">
                                 <MaterialIcon icon="near_me" size={20} />
                                 <span className="font-bold tracking-widest uppercase text-[10px]">Start Exploration</span>
                              </div>
                              <ChevronRight size={16} />
                           </Button>
                        )}
                     </div>
                  </motion.div>
                ))
              )}
           </AnimatePresence>
        </section>

        {/* Global Concierge Insight */}
        <section className="bg-white rounded-[56px] p-12 border border-stone-100 shadow-xl space-y-8 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
           <div className="flex items-start justify-between gap-8">
              <div className="space-y-4">
                 <div className="flex items-center gap-2 text-primary">
                    <Sparkles size={16} />
                    <span className="text-[10px] font-bold tracking-[0.4em] uppercase">Intelligence</span>
                 </div>
                 <h3 className="font-serif italic text-3xl text-stone-950">Marketplace Momentum</h3>
                 <p className="text-sm text-stone-400 leading-relaxed italic">The Jolie Discovery Engine is seeing a 40% increase in heritage culinary inquiries near Hanoi Old Quarter.</p>
              </div>
              <MaterialIcon icon="trending_up" size={48} className="text-stone-50" />
           </div>
           <Button variant="outline" className="w-full rounded-[24px]" onClick={() => onNavigate('concierge')}>
              View Analytics Dashboard
           </Button>
        </section>
      </main>
    </div>
  );
}
