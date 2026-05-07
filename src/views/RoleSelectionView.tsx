import { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Compass, ArrowRight } from 'lucide-react';
import { useAuth } from '../services/authService';
import { profileService } from '../services/dataService';
import { Button } from '../components/Button';
import { UserRole } from '../types';

export type SelectionRole = UserRole;

interface RoleSelectionViewProps {
  onPrev: () => void;
  onSelect: (role: UserRole) => void;
}

export function RoleSelectionView({ onPrev, onSelect }: RoleSelectionViewProps) {
  const [selected, setSelected] = useState<UserRole>('traveler');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    onSelect(selected);
  };

  const roles = [
    {
      id: 'traveler' as UserRole,
      title: 'The Explorer',
      desc: 'Discover hidden secrets, follow curated narratives, and preserve snapshots of your heritage journey.',
      icon: Compass,
      sub: 'Ideal for travelers & culture seekers',
      color: 'bg-emerald-500'
    },
    {
      id: 'guide' as UserRole,
      title: 'Heritage Curator',
      desc: 'Use Jolie AI to archive deep stories, design itineraries, and capture the fleeting moments of history.',
      icon: ShieldCheck,
      sub: 'For professional guides & storytellers',
      color: 'bg-amber-500'
    }
  ];

  return (
    <div className="fixed inset-0 bg-[#FDFBF7] z-[200] flex flex-col items-center justify-center p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-12 text-center"
      >
        <div className="space-y-4">
          <h1 className="font-serif italic text-5xl text-amber-950 tracking-tight">Your Role in the Archive</h1>
          <p className="text-stone-400 font-sans tracking-[0.3em] text-[9px] font-bold uppercase">Select your existential orientation</p>
        </div>

        <div className="space-y-4">
          {roles.map((role) => (
            <button
              id={`role-${role.id}`}
              key={role.id}
              onClick={() => setSelected(role.id)}
              className={`w-full p-8 rounded-[40px] text-left transition-all duration-500 border-2 flex gap-6 items-center group relative overflow-hidden ${
                selected === role.id 
                ? 'bg-white border-amber-900 shadow-2xl scale-[1.02]' 
                : 'bg-transparent border-stone-100 opacity-60 hover:opacity-100 hover:border-stone-200'
              }`}
            >
              <div className={`w-14 h-14 rounded-[22px] flex-shrink-0 flex items-center justify-center text-white transition-all duration-500 ${role.color} ${selected === role.id ? 'rotate-3 scale-110' : ''}`}>
                <role.icon size={24} />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-amber-950 text-xl tracking-tight">{role.title}</h3>
                  {selected === role.id && (
                    <motion.div layoutId="check" className="w-5 h-5 bg-amber-950 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </motion.div>
                  )}
                </div>
                <p className="text-stone-900/40 font-label-caps text-[9px] tracking-widest uppercase font-bold">{role.sub}</p>
                <p className="text-stone-400 text-xs leading-relaxed pt-1">{role.desc}</p>
                
                {/* Visual Preview */}
                {selected === role.id && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-4 pt-4 border-t border-amber-900/5"
                  >
                    <div className="bg-stone-50 rounded-2xl p-3 flex gap-2">
                      {role.id === 'guide' ? (
                        <>
                          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600"><ShieldCheck size={14} /></div>
                          <div className="flex-1 space-y-1">
                            <div className="h-1.5 w-16 bg-amber-900/10 rounded-full" />
                            <div className="h-1 w-24 bg-stone-100 rounded-full" />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600"><Compass size={14} /></div>
                          <div className="flex-1 space-y-1">
                            <div className="h-1.5 w-20 bg-emerald-900/10 rounded-full" />
                            <div className="h-1 w-12 bg-stone-100 rounded-full" />
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </button>
          ))}
        </div>

        <div className="space-y-6">
          <Button 
            onClick={handleConfirm}
            disabled={loading}
            className="w-full h-16 rounded-[32px] bg-amber-950 text-white shadow-xl group overflow-hidden relative"
          >
            <span className="flex items-center justify-center gap-3 relative z-10 font-label-caps tracking-[0.2em] text-[10px] font-bold">
              {loading ? 'CALIBRATING...' : 'BEGIN JOURNEY'}
              {!loading && <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />}
            </span>
          </Button>

          <button 
            onClick={() => onSelect('unassigned')}
            className="text-stone-400 hover:text-amber-950 transition-colors font-label-caps text-[9px] tracking-widest uppercase font-bold mt-4"
          >
            I'll decide my role later
          </button>

          <button 
            onClick={onPrev}
            className="text-stone-400 hover:text-amber-950 transition-colors font-label-caps text-[9px] tracking-widest uppercase font-bold"
          >
            Back to intro
          </button>
        </div>
      </motion.div>
    </div>
  );
}
