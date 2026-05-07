import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  ExternalLink, 
  MessageSquare, 
  Clock, 
  Search,
  CheckCircle2,
  XCircle,
  ChevronRight
} from 'lucide-react';
import { verificationService } from '../services/dataService';
import { VerificationRequest } from '../types';
import { Button } from '../components/Button';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

interface AdminDashboardViewProps {
  onBack: () => void;
}

export function AdminDashboardView({ onBack }: AdminDashboardViewProps) {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'resolved'>('pending');
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadRequests();
  }, [activeTab]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await verificationService.getAllPendingRequests();
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (req: VerificationRequest, approved: boolean) => {
    try {
      await verificationService.resolveRequest(req.id, req.userId, approved);
      showToast(approved ? 'Curator Approved' : 'Application Rejected', approved ? 'success' : 'error');
      setRequests(prev => prev.filter(r => r.id !== req.id));
      setSelectedRequest(null);
    } catch (err) {
      showToast('Resolution failed. Permission issue?', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <header className="px-8 py-8 bg-white border-b border-stone-200 sticky top-0 z-20">
         <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-amber-950 rounded-2xl flex items-center justify-center text-white">
                   <ShieldCheck size={28} />
                </div>
                <div className="space-y-0.5">
                   <h1 className="font-serif italic text-2xl text-stone-900">Vetting Chamber</h1>
                   <p className="text-[9px] font-bold tracking-[0.3em] text-stone-400 uppercase">Heritage Registry Admin</p>
                </div>
            </div>
            
            <div className="flex bg-stone-100 p-1.5 rounded-2xl">
               {(['pending', 'resolved'] as const).map(tab => (
                 <button
                   key={tab}
                   onClick={() => setActiveTab(tab)}
                   className={cn(
                     "px-6 py-2 rounded-xl text-[10px] font-bold tracking-widest uppercase transition-all",
                     activeTab === tab ? "bg-white text-amber-950 shadow-sm" : "text-stone-400 hover:text-stone-600"
                   )}
                 >
                    {tab}
                 </button>
               ))}
            </div>
         </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-8 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
         {/* Request List */}
         <div className="lg:col-span-1 space-y-6">
            <div className="flex justify-between items-center mb-2">
               <h2 className="text-sm font-bold tracking-widest text-stone-400 uppercase">Pending Audits ({requests.length})</h2>
               <button onClick={loadRequests} className="text-amber-600">
                  <Clock size={16} className={loading ? "animate-spin" : ""} />
               </button>
            </div>

            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
               {loading && requests.length === 0 ? (
                  [1,2,3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />)
               ) : requests.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 text-center border-2 border-dashed border-stone-200">
                     <p className="text-stone-400 text-xs italic font-serif">Registry clear. No souls awaiting judgment.</p>
                  </div>
               ) : (
                  requests.map(req => (
                    <motion.div
                      layoutId={req.id}
                      key={req.id}
                      onClick={() => setSelectedRequest(req)}
                      className={cn(
                        "p-6 rounded-[28px] border cursor-pointer transition-all flex items-center justify-between group",
                        selectedRequest?.id === req.id 
                          ? "bg-amber-950 border-amber-950 text-white shadow-xl shadow-amber-950/20" 
                          : "bg-white border-stone-200 text-stone-900 hover:border-amber-950/20 shadow-sm"
                      )}
                    >
                       <div className="space-y-1">
                          <p className="font-serif italic text-lg">{req.fullName}</p>
                          <p className={cn("text-[9px] font-bold tracking-widest uppercase", selectedRequest?.id === req.id ? "text-amber-200" : "text-stone-400")}>
                             {req.specialization}
                          </p>
                       </div>
                       <ChevronRight size={16} className={cn("transition-transform", selectedRequest?.id === req.id ? "translate-x-1" : "text-stone-300")} />
                    </motion.div>
                  ))
               )}
            </div>
         </div>

         {/* Detail Pane */}
         <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
               {selectedRequest ? (
                  <motion.div
                    key={selectedRequest.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-white rounded-[48px] p-12 border border-stone-200 shadow-xl shadow-stone-900/5 space-y-10"
                  >
                     <div className="flex justify-between items-start">
                        <div className="space-y-2">
                           <h2 className="font-serif text-4xl italic text-stone-950">{selectedRequest.fullName}</h2>
                           <div className="flex items-center gap-3 text-stone-400">
                              <MessageSquare size={14} />
                              <span className="text-[10px] font-bold tracking-widest uppercase">{selectedRequest.email}</span>
                           </div>
                        </div>
                        <div className="px-5 py-2 rounded-full bg-amber-50 border border-amber-100 text-amber-700 text-[9px] font-bold tracking-widest uppercase">
                           Pending Vetting
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-8 py-8 border-y border-stone-100">
                        <div className="space-y-2">
                           <p className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">Registry Field</p>
                           <p className="font-sans font-medium text-stone-900">{selectedRequest.specialization}</p>
                        </div>
                        <div className="space-y-2">
                           <p className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">Portfolio</p>
                           {selectedRequest.portfolioUrl ? (
                              <a href={selectedRequest.portfolioUrl} target="_blank" className="flex items-center gap-2 text-amber-600 hover:underline">
                                 View Body of Work <ExternalLink size={12} />
                              </a>
                           ) : <p className="text-stone-400 italic text-sm">No external archive linked</p>}
                        </div>
                     </div>

                     <div className="space-y-4">
                        <p className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">Statement of Curation</p>
                        <p className="font-serif text-xl italic text-stone-600 leading-relaxed bg-stone-50 p-8 rounded-[32px]">
                           "{selectedRequest.message || "No statement provided."}"
                        </p>
                     </div>

                     <div className="flex gap-4 pt-8">
                        <Button 
                          onClick={() => handleResolve(selectedRequest, false)}
                          className="flex-1 h-16 rounded-[28px] border-2 border-stone-100 text-stone-400 hover:border-rose-100 hover:text-rose-600 hover:bg-rose-50 transition-all font-bold text-[10px] tracking-widest uppercase gap-3"
                        >
                           <UserX size={18} />
                           Deny Credentials
                        </Button>
                        <Button 
                          onClick={() => handleResolve(selectedRequest, true)}
                          className="flex-[2] h-16 rounded-[28px] bg-amber-950 text-white shadow-xl shadow-amber-950/20 hover:scale-[1.02] active:scale-95 transition-all font-bold text-[10px] tracking-widest uppercase gap-3"
                        >
                           <UserCheck size={18} />
                           Approve Heritage Status
                        </Button>
                     </div>
                  </motion.div>
               ) : (
                  <div className="h-full bg-white/40 border-2 border-dashed border-stone-200 rounded-[48px] flex flex-col items-center justify-center text-center p-20 space-y-6">
                      <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center text-stone-300">
                         <Search size={32} />
                      </div>
                      <div className="space-y-2">
                         <h3 className="font-serif italic text-2xl text-stone-400">Select a Prospect</h3>
                         <p className="text-stone-400 text-xs max-w-xs mx-auto">Review the credentials of guides seeking to join the global heritage registry.</p>
                      </div>
                  </div>
               )}
            </AnimatePresence>
         </div>
      </main>
    </div>
  );
}
