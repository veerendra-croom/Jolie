import { useState } from 'react';
import { ChevronLeft, User, Bell, Globe, LogOut, ChevronRight, HelpCircle, Gavel, Shield, BookOpen, Camera, Edit2 } from 'lucide-react';
import { useAuth } from '../services/authService';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/Button';
import { cn } from '../lib/utils';
import { View } from '../App';
import { useToast } from '../context/ToastContext';
import { MaterialIcon } from '../components/MaterialIcon';

interface SettingsViewProps {
  onBack: () => void;
  onNavigate: (view: View) => void;
}

export function SettingsView({ onBack, onNavigate }: SettingsViewProps) {
  const { profile, signOut, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      showToast('Failed to sign out', 'error');
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ displayName: name, bio });
      showToast('Profile updated successfully', 'success');
      setIsEditing(false);
    } catch (error) {
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const triggerCrash = () => {
    showToast('Triggering experimental protocol...', 'info');
    setTimeout(() => {
      throw new Error('EXPERIMENTAL_CORE_COLLAPSE');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-20">
      <header className="px-6 py-8 flex items-center justify-between sticky top-0 bg-[#FDFBF7]/80 backdrop-blur-md z-20">
        <button onClick={onBack} className="w-10 h-10 rounded-full border border-amber-100 flex items-center justify-center text-amber-900 bg-white shadow-sm">
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-serif italic text-2xl text-amber-900">Settings</h1>
        <div className="w-10" />
      </header>

      <main className="px-margin-screen max-w-2xl mx-auto py-10 space-y-12">
        {/* Profile Section */}
        <section className="flex flex-col items-center gap-6 pb-12 border-b border-amber-100">
           <div className="relative group">
              <img 
                src={profile?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2"} 
                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-2xl transition-transform group-hover:scale-105" 
                alt="Profile"
              />
              <button 
                onClick={() => setIsEditing(true)}
                className="absolute inset-0 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer pointer-events-auto"
              >
                 <Camera size={20} className="text-white" />
              </button>
           </div>
           
           <AnimatePresence mode="wait">
             {!isEditing ? (
               <motion.div 
                 key="display"
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -10 }}
                 className="text-center w-full"
               >
                  <h2 className="font-serif italic text-3xl text-amber-900 flex items-center justify-center gap-2">
                    {profile?.displayName || 'Traveler'}
                    <button onClick={() => setIsEditing(true)} className="p-1 text-amber-900/20 hover:text-amber-900 transition-colors">
                      <Edit2 size={14} />
                    </button>
                  </h2>
                  <p className="text-on-surface-variant/60 text-sm mt-2">{profile?.email}</p>
                  {profile?.bio && (
                    <p className="text-amber-950/40 font-serif italic text-sm mt-4 max-w-xs mx-auto line-clamp-2">
                      "{profile.bio}"
                    </p>
                  )}
                  <div className="mt-4 bg-amber-50 px-4 py-1.5 rounded-full inline-block border border-amber-100">
                     <span className="font-label-caps text-[10px] text-primary tracking-widest uppercase">{profile?.role || 'Guest'}</span>
                  </div>
               </motion.div>
             ) : (
               <motion.div 
                 key="editor"
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -10 }}
                 className="w-full space-y-6"
               >
                 <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold tracking-widest text-amber-900/40 uppercase pl-1">Full Name</label>
                      <input 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-5 py-3 bg-white border border-amber-900/10 rounded-2xl outline-none focus:ring-2 focus:ring-amber-900/5 transition-all text-amber-900"
                        placeholder="Your name"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold tracking-widest text-amber-900/40 uppercase pl-1">Short Bio</label>
                      <textarea 
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full px-5 py-3 bg-white border border-amber-900/10 rounded-2xl outline-none focus:ring-2 focus:ring-amber-900/5 transition-all text-amber-900 min-h-[100px] resize-none"
                        placeholder="Tell us about your style..."
                      />
                    </div>
                 </div>
                 <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-2xl h-12"
                      onClick={() => setIsEditing(false)}
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button 
                      className="flex-1 rounded-2xl h-12 bg-amber-950 text-white"
                      onClick={handleSaveProfile}
                      disabled={saving || !name.trim()}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </section>

        {/* Admin Section */}
        {profile?.role === 'admin' && (
          <section className="space-y-4">
            <h3 className="font-label-caps text-on-surface-variant text-[10px] tracking-widest opacity-60 uppercase pl-1">Admin Control</h3>
            <div className="bg-white rounded-[32px] border border-amber-50 overflow-hidden shadow-sm">
               <SettingsRow 
                 icon={<Shield size={20} className="text-amber-900" />} 
                 label="Admin Dashboard" 
                 onClick={() => onNavigate('admin-dashboard')} 
               />
            </div>
          </section>
        )}

        {/* Support & Legal */}
        <section className="space-y-4">
           <h3 className="font-label-caps text-on-surface-variant text-[10px] tracking-widest opacity-60 uppercase pl-1">Support & Documentation</h3>
           <div className="bg-white rounded-[32px] border border-amber-50 overflow-hidden shadow-sm">
              <SettingsRow 
                icon={<HelpCircle size={20} className="text-amber-900" />} 
                label="Help Center" 
                onClick={() => onNavigate('support')} 
              />
              <SettingsRow 
                icon={<BookOpen size={20} className="text-amber-900" />} 
                label="FAQs" 
                onClick={() => onNavigate('support')} 
              />
              <SettingsRow 
                icon={<Gavel size={20} className="text-amber-900" />} 
                label="Terms of Service" 
                onClick={() => onNavigate('legal-terms')} 
              />
              <SettingsRow 
                icon={<Shield size={20} className="text-amber-900" />} 
                label="Privacy Policy" 
                onClick={() => onNavigate('legal-privacy')} 
              />
           </div>
        </section>

        {/* Content Section */}
        <section className="space-y-4">
           <h3 className="font-label-caps text-on-surface-variant text-[10px] tracking-widest opacity-60 uppercase pl-1">Account Actions</h3>
           <div className="bg-white rounded-[32px] border border-amber-50 overflow-hidden shadow-sm">
              <SettingsRow 
                icon={<LogOut size={20} className="text-red-500" />} 
                label="Sign Out" 
                onClick={handleSignOut}
                isDestructive
              />
           </div>
        </section>

        {profile?.role === 'admin' && (
          <section className="space-y-4">
            <h3 className="font-label-caps text-on-surface-variant text-[10px] tracking-widest opacity-60 uppercase pl-1">Developer Protocols</h3>
            <div className="bg-stone-950 rounded-[32px] overflow-hidden shadow-2xl">
               <SettingsRow 
                 icon={<MaterialIcon icon="bug_report" size={20} className="text-white/40" />} 
                 label="Trigger System Fracture" 
                 onClick={triggerCrash}
                 isDestructive
               />
               <div className="bg-white/5 p-6 border-t border-white/5">
                 <p className="text-[9px] font-label-caps text-white/20 tracking-widest uppercase">Warning: This will force an Error Boundary containment.</p>
               </div>
            </div>
          </section>
        )}

        <p className="text-center text-[10px] font-label-caps text-on-surface-variant/30 tracking-[0.2em] pt-10">
          JOLIE v1.2.0 • BUILT FOR BEYOND
        </p>
      </main>
    </div>
  );
}

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  isDestructive?: boolean;
}

function SettingsRow({ icon, label, onClick, isDestructive }: SettingsRowProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between p-6 transition-all hover:bg-amber-50 active:scale-[0.99]",
        "border-b border-amber-50 last:border-0"
      )}
    >
      <div className="flex items-center gap-4">
         <div className="w-10 h-10 rounded-xl bg-amber-50/50 flex items-center justify-center">
            {icon}
         </div>
         <span className={cn(
           "font-medium text-sm",
           isDestructive ? "text-red-600" : "text-amber-900"
         )}>{label}</span>
      </div>
      <ChevronRight size={18} className="text-on-surface-variant/30" />
    </button>
  );
}

function BookOpenIcon() {
  return <BookOpen size={20} className="text-amber-900" />;
}
