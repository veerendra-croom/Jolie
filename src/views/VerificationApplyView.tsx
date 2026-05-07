import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Sparkles, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/Button';
import { useAuth } from '../services/authService';
import { verificationService } from '../services/dataService';
import { useToast } from '../context/ToastContext';

interface VerificationApplyViewProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function VerificationApplyView({ onBack, onSuccess }: VerificationApplyViewProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const [form, setForm] = useState({
    fullName: profile?.displayName || '',
    specialization: '',
    portfolioUrl: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    try {
      await verificationService.submitRequest(profile.uid, {
        email: profile.email || '',
        fullName: form.fullName,
        specialization: form.specialization,
        portfolioUrl: form.portfolioUrl,
        message: form.message
      });
      setDone(true);
      showToast('Application submitted for vetting', 'success');
      setTimeout(onSuccess, 3000);
    } catch (error) {
      console.error(error);
      showToast('Submission failed. Please check credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col">
      <header className="px-8 py-8 flex items-center justify-between sticky top-0 bg-[#FDFBF7]/80 backdrop-blur-xl z-20">
         <button 
           onClick={onBack}
           className="w-10 h-10 rounded-full border border-stone-200 flex items-center justify-center hover:bg-white transition-colors"
         >
            <ArrowLeft size={18} className="text-stone-400" />
         </button>
         <div className="text-right">
            <h1 className="font-serif italic text-2xl text-amber-950">Curator Vetting</h1>
            <p className="text-[9px] font-bold tracking-[0.3em] text-stone-400 uppercase">Identity & Integrity Verification</p>
         </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-8 py-12">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-12"
            >
              <div className="bg-amber-950 rounded-[40px] p-10 text-white space-y-6 shadow-2xl shadow-amber-950/20 relative overflow-hidden">
                 <div className="relative z-10 space-y-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-amber-400">
                       <ShieldCheck size={28} />
                    </div>
                    <h2 className="font-serif text-3xl italic">The Path to Legitimacy</h2>
                    <p className="text-stone-300 text-sm leading-relaxed">
                       Verified curators are the stewards of Jolie. Your application will be reviewed by our heritage board for historical accuracy, narrative quality, and visual integrity.
                    </p>
                 </div>
                 <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold tracking-widest text-stone-400 uppercase ml-4">Full Legal Identity</label>
                       <input 
                         required
                         value={form.fullName}
                         onChange={e => setForm({...form, fullName: e.target.value})}
                         placeholder="Enter your full name"
                         className="w-full bg-white border border-stone-100 rounded-[28px] px-8 py-5 text-amber-950 focus:ring-2 focus:ring-amber-950 outline-none transition-all shadow-sm"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-bold tracking-widest text-stone-400 uppercase ml-4">Area of Expertise</label>
                       <select 
                         required
                         value={form.specialization}
                         onChange={e => setForm({...form, specialization: e.target.value})}
                         className="w-full bg-white border border-stone-100 rounded-[28px] px-8 py-5 text-amber-950 focus:ring-2 focus:ring-amber-950 outline-none transition-all shadow-sm appearance-none"
                       >
                          <option value="">Select Specialization</option>
                          <option value="history">Historical Preservation</option>
                          <option value="art">Art & Architecture</option>
                          <option value="gastronomy">Culinary Heritage</option>
                          <option value="local">Local Secrets & Legacies</option>
                          <option value="modern">Modern Cultural Perspectives</option>
                       </select>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-bold tracking-widest text-stone-400 uppercase ml-4">Portfolio Link (Optional)</label>
                       <input 
                         value={form.portfolioUrl}
                         onChange={e => setForm({...form, portfolioUrl: e.target.value})}
                         placeholder="https://..."
                         className="w-full bg-white border border-stone-100 rounded-[28px] px-8 py-5 text-amber-950 focus:ring-2 focus:ring-amber-950 outline-none transition-all shadow-sm"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-bold tracking-widest text-stone-400 uppercase ml-4">Statement of Curation</label>
                       <textarea 
                         rows={4}
                         required
                         value={form.message}
                         onChange={e => setForm({...form, message: e.target.value})}
                         placeholder="Why do you wish to archive the world's heritage?"
                         className="w-full bg-white border border-stone-100 rounded-[32px] px-8 py-6 text-amber-950 focus:ring-2 focus:ring-amber-950 outline-none transition-all shadow-sm resize-none"
                       />
                    </div>
                 </div>

                 <Button 
                   type="submit" 
                   disabled={loading}
                   className="w-full h-16 rounded-[32px] bg-amber-950 text-white shadow-xl flex items-center justify-center gap-4 group"
                 >
                    {loading ? (
                      <Sparkles className="animate-spin" size={20} />
                    ) : (
                      <>
                        SUBMIT FOR VETTING
                        <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </>
                    )}
                 </Button>
              </form>
            </motion.div>
          ) : (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center text-center space-y-8 py-20"
            >
               <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[32px] flex items-center justify-center">
                  <motion.div
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                  >
                     <CheckCircle2 size={48} />
                  </motion.div>
               </div>
               <div className="space-y-4">
                  <h2 className="font-serif italic text-4xl text-amber-950">Application Archived</h2>
                  <p className="text-stone-400 max-w-sm mx-auto leading-relaxed">
                     Your credentials have entered the vetting stream. Our heritage board will review your profile within 48 planetary hours.
                  </p>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
