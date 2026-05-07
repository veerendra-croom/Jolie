import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, Apple } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/Button';
import { useAuth } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { cn } from '../lib/utils';
import { MaterialIcon } from '../components/MaterialIcon';

interface LoginViewProps {
  role: UserRole | null;
  onBack: () => void;
  onRoleChange?: (role: UserRole) => void;
  onSwitchMode?: (isSignUp: boolean) => void;
}

export function LoginView({ role, onBack, onRoleChange, onSwitchMode }: LoginViewProps) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword, checkEmailStatus } = useAuth();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [authStep, setAuthStep] = useState<'email' | 'details'>('email');
  const [isExistingUser, setIsExistingUser] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(role);

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle(selectedRole || undefined);
      showToast('Welcome to Jolie', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleEmailNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsSubmitting(true);
    try {
      const { exists } = await checkEmailStatus(email);
      setIsExistingUser(exists);
      setAuthStep('details');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isForgotPassword) {
        if (!email) throw new Error('Please enter your email address');
        await resetPassword(email);
        showToast('Password reset email sent!', 'success');
        setIsForgotPassword(false);
        return;
      }

      if (isExistingUser) {
        await signInWithEmail(email, password);
        showToast('Welcome back', 'success');
      } else {
        if (!agreed) {
          showToast('Please agree to Jolie\'s Heritage Terms to continue.', 'error');
          setIsSubmitting(false);
          return;
        }
        if (!name) throw new Error('Please enter your name');
        if (!selectedRole) throw new Error('Please select your role');
        await signUpWithEmail(email, password, name, selectedRole);
        showToast('Account created successfully', 'success');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row overflow-hidden bg-stone-950">
      {/* Visual side */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="relative w-full h-[300px] md:h-screen md:w-1/2 flex-shrink-0"
      >
        <img 
          src={selectedRole ? "https://images.unsplash.com/photo-1493246507139-91e8bef99c02?auto=format&fit=crop&q=80&w=2000" : "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=2000"} 
          className="absolute inset-0 w-full h-full object-cover grayscale-[0.2]"
          alt="Jolie Aesthetic"
        />
        <div className="absolute inset-0 bg-stone-950/30 backdrop-sepia-[0.1]" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
        
        <div className="absolute bottom-12 left-12 right-12 z-10 space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="h-px w-12 bg-primary/60"
          />
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="font-serif italic text-4xl text-white leading-tight"
          >
            Unfold the world's <br /><span className="text-6xl not-italic font-sans tracking-tighter">Secret Chapters</span>
          </motion.h1>
        </div>

        <div className="absolute top-10 left-10 z-20">
          <span className="font-serif italic text-4xl text-white tracking-tighter">Jolie</span>
        </div>
      </motion.div>

      {/* Auth Side */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-[#FDFBF7] p-8 md:p-16 overflow-y-auto relative">
        <div className="fixed inset-0 grain-overlay opacity-[0.02] pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-sm space-y-12 relative z-10"
        >
          <header className="space-y-4">
            <p className="font-label-caps text-amber-900/40 uppercase tracking-[0.3em] text-[9px] font-bold">
              {isExistingUser ? 'RESUME JOURNEY' : 'BEGIN YOUR LEGACY'}
            </p>
            <h2 className="font-serif italic text-5xl text-amber-950 leading-tight">
              {isForgotPassword ? 'Reset Access' : (authStep === 'email' ? 'Enter Email' : (isExistingUser ? 'Welcome Back' : 'Join Jolie'))}
            </h2>
          </header>
          
          <form className="space-y-8" onSubmit={authStep === 'email' ? handleEmailNext : handleSubmit}>
            <AnimatePresence mode="wait">
              <motion.div 
                key={authStep + (isExistingUser ? 'login' : 'signup')}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {authStep === 'email' ? (
                  <div className="space-y-2">
                    <label className="font-label-caps text-amber-950/40 block text-[9px] tracking-widest font-bold uppercase">Email Address</label>
                    <input 
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-amber-900/5 focus:border-amber-900/20 rounded-2xl py-5 px-6 font-sans text-amber-950 transition-all outline-none shadow-sm placeholder:opacity-20" 
                      placeholder="hello@jolie.curated"
                    />
                  </div>
                ) : (
                  <>
                    {!isExistingUser && !isForgotPassword && (
                      <>
                        <div className="space-y-2">
                          <label className="font-label-caps text-amber-950/40 block text-[9px] tracking-widest font-bold uppercase">Full Name</label>
                          <input 
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-white border border-amber-900/5 focus:border-amber-900/20 rounded-2xl py-5 px-6 font-sans text-amber-950 transition-all outline-none shadow-sm placeholder:opacity-20" 
                            placeholder="Julianne Vane"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="font-label-caps text-amber-950/40 block text-[9px] tracking-widest font-bold uppercase">I am a...</label>
                          <div className="grid grid-cols-2 gap-3">
                            {(['traveler', 'guide'] as UserRole[]).map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setSelectedRole(r)}
                                className={cn(
                                  "py-4 rounded-xl font-label-caps text-[9px] tracking-widest transition-all border",
                                  selectedRole === r 
                                    ? "bg-amber-950 text-white border-amber-950 shadow-md" 
                                    : "bg-white text-stone-400 border-amber-900/5 hover:border-amber-900/20"
                                )}
                              >
                                {r.toUpperCase()}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                    
                    {!isForgotPassword && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                          <label className="font-label-caps text-amber-950/40 block text-[9px] tracking-widest font-bold uppercase">Password</label>
                          {isExistingUser && (
                            <button 
                              type="button"
                              onClick={() => setIsForgotPassword(true)}
                              className="font-label-caps text-amber-950/20 text-[9px] tracking-widest hover:text-amber-950 transition-colors uppercase font-bold"
                            >
                              Forgot?
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input 
                            required
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-white border border-amber-900/5 focus:border-amber-900/20 rounded-2xl py-5 px-6 font-sans text-amber-950 transition-all outline-none shadow-sm placeholder:opacity-20" 
                            placeholder="••••••••"
                          />
                          <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-6 top-1/2 -translate-y-1/2 text-amber-900/10 hover:text-amber-900 transition-colors"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {!isExistingUser && !isForgotPassword && (
                      <div className="flex items-start gap-3 px-1 pt-2">
                        <button 
                          type="button"
                          onClick={() => setAgreed(!agreed)}
                          className={cn(
                            "mt-1 w-5 h-5 rounded-md border transition-all flex items-center justify-center",
                            agreed ? "bg-amber-950 border-amber-950 text-white" : "border-stone-200 bg-white"
                          )}
                        >
                          {agreed && <MaterialIcon icon="check" size={14} />}
                        </button>
                        <p className="text-[10px] text-stone-400 leading-tight">
                          By creating an account, you agree to Jolie's <span className="text-amber-950 font-bold underline cursor-pointer">Heritage Terms</span> and <span className="text-amber-950 font-bold underline cursor-pointer">Privacy Protocol</span>.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="space-y-6 pt-4">
              <Button 
                size="xl" 
                className="w-full h-16 bg-amber-950 text-white rounded-full shadow-2xl shadow-amber-950/10 flex justify-center items-center gap-3 active:scale-95 transition-transform" 
                type="submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-3">
                    <Loader2 className="animate-spin" size={20} />
                    <span className="font-label-caps text-[9px] tracking-widest font-bold">
                      {authStep === 'email' ? 'Checking Digital Record...' : 'Authenticating...'}
                    </span>
                  </div>
                ) : (
                  authStep === 'email' ? 'CONTINUE' : (isForgotPassword ? 'SEND RESET LINK' : (isExistingUser ? 'ENTER JOURNEY' : 'CREATE ACCOUNT'))
                )}
                {!isSubmitting && <ArrowRight size={18} />}
              </Button>

              {authStep === 'email' && (
                <>
                  <div className="relative py-4 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-amber-900/5" /></div>
                    <span className="relative bg-[#FDFBF7] px-4 text-amber-900/10 text-[8px] tracking-[0.4em] uppercase font-bold">Or access via</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={handleGoogleLogin} 
                      className="flex items-center justify-center gap-3 py-4 bg-white border border-amber-900/5 rounded-2xl font-label-caps text-[9px] tracking-widest text-amber-950 hover:bg-amber-50 transition-colors"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      GOOGLE
                    </motion.button>
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      className="flex items-center justify-center gap-3 py-4 bg-white border border-amber-900/5 rounded-2xl font-label-caps text-[9px] tracking-widest text-amber-950 hover:bg-amber-50 transition-colors"
                    >
                      <Apple size={16} />
                      APPLE
                    </motion.button>
                  </div>
                </>
              )}
            </div>
          </form>

          <footer className="pt-8 text-center space-y-6">
             {authStep === 'details' && (
               <button 
                 type="button"
                 onClick={() => {
                   setAuthStep('email');
                   setIsForgotPassword(false);
                 }}
                 className="text-amber-950/40 font-label-caps text-[9px] tracking-widest hover:text-amber-950 transition-colors uppercase font-bold"
               >
                 Change Email
               </button>
             )}
             
             <div className="flex flex-col items-center gap-4">
               <button type="button" className="text-[10px] tracking-[0.3em] uppercase text-amber-950/10 hover:text-amber-950 transition-colors" onClick={onBack}>
                 Exit to main
               </button>
               <div className="flex items-center gap-3 opacity-5">
                  <div className="h-px w-8 bg-amber-950" />
                  <span className="font-serif italic text-[10px]">Est. 2024</span>
                  <div className="h-px w-8 bg-amber-950" />
               </div>
             </div>
          </footer>
        </motion.div>
      </div>
    </main>
  );
}
