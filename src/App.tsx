/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera } from 'lucide-react';
import { Button } from './components/Button';
import { cn } from './lib/utils';
import { AuthProvider, useAuth } from './services/authService';
import { BrowserRouter, Routes, Route, useNavigate, useParams, useLocation, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicRoute } from './components/PublicRoute';
import { BottomNav } from './components/BottomNav';
import { UserRole } from './types';

// Views
import { OnboardingView } from './views/OnboardingView';
import { RoleSelectionView } from './views/RoleSelectionView';
import { LoginView } from './views/LoginView';
import { GuideDashboardView } from './views/GuideDashboardView';
import { DiscoveryView } from './views/DiscoveryView';
import { CaptureView } from './views/CaptureView';
import { StoryView } from './views/StoryView';
import { tourService } from './services/dataService';
import { BookingsView } from './views/BookingsView';
import { AdminConsoleView } from './views/AdminConsoleView';
import { DraftStoriesView } from './views/DraftStoriesView';
import { ConciergeView } from './views/ConciergeView';
import { JournalView } from './views/JournalView';
import { GuideWorkflowIntroView } from './views/GuideWorkflowIntroView';
import { ItineraryView } from './views/ItineraryView';
import { LegalView } from './views/LegalView';
import { SupportView } from './views/SupportView';
import { ErrorView } from './views/ErrorView';
import { SettingsView } from './views/SettingsView';
import { EmailVerificationView } from './views/EmailVerificationView';
import { StartTourView } from './views/StartTourView';
import { TimelineView } from './views/TimelineView';
import { GenerateStoryView } from './views/GenerateStoryView';
import { ProfileView } from './views/ProfileView';
import { ExperienceView } from './views/ExperienceView';
import { VerificationApplyView } from './views/VerificationApplyView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { NarrativeDraftReviewView } from './views/NarrativeDraftReviewView';

export type View = 
  | 'onboarding' 
  | 'role-selection' 
  | 'login' 
  | 'guide-dashboard'
  | 'admin-dashboard'
  | 'guide-intro'
  | 'discovery' 
  | 'itinerary'
  | 'capture' 
  | 'story'
  | 'admin-console'
  | 'bookings'
  | 'concierge'
  | 'journal'
  | 'drafts'
  | 'review-draft'
  | 'legal-terms'
  | 'legal-privacy'
  | 'support'
  | 'error-404'
  | 'offline'
  | 'settings'
  | 'start-tour'
  | 'timeline'
  | 'generate'
  | 'experience'
  | 'verification-apply'
  | 'profile';

import { ToastProvider } from './context/ToastContext';
import { SyncProvider } from './context/SyncContext';
import { SyncIndicator } from './components/SyncIndicator';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SyncProvider>
          <ToastProvider>
            <SyncIndicator />
            <AppContent />
          </ToastProvider>
        </SyncProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, loading, updateProfile } = useAuth();
  
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [activeTourId, setActiveTourId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      const params = new URLSearchParams(window.location.search);
      const deepView = params.get('view') as View;
      const deepStoryId = params.get('storyId');
      const deepUserId = params.get('userId');

      if (deepView === 'story' && deepStoryId) {
        navigate(`/story/${deepStoryId}`, { replace: true });
        return;
      }
      if (deepView === 'profile' && deepUserId) {
        navigate(`/profile/${deepUserId}`, { replace: true });
        return;
      }

      // If at entry routes and logged in, redirect to dashboard
      const entryRoutes = ['/', '/login', '/role-selection', '/guide/intro'];
      if (entryRoutes.includes(location.pathname)) {
        if (location.pathname === '/guide/intro' && !profile?.hasSeenWorkflow) {
          // Stay here
          return;
        }
        
        const target = profile?.role === 'guide' ? '/guide' : profile?.role === 'admin' ? '/admin' : '/discover';
        navigate(target, { replace: true });
      }
    }
  }, [user, profile, loading, location.pathname, navigate]);

  const handleFinishWorkflow = async () => {
    await updateProfile({ hasSeenWorkflow: true });
    navigate('/guide');
  };

  useEffect(() => {
    if (!profile) {
      setActiveTourId(null);
      return;
    }
    return tourService.subscribeToActiveTour(profile.uid, setActiveTourId);
  }, [profile]);

  const handleStartTour = async () => {
    if (!profile) return null;
    try {
      const id = await tourService.startTour(profile.uid, `${profile.displayName || 'Personal'} Heritage Tour`);
      setActiveTourId(id);
      return id;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleNavigate = (newView: View, params?: { storyId?: string, userId?: string, draftId?: string, openBooking?: boolean }) => {
    if (params?.storyId) {
      navigate(`/story/${params.storyId}`);
      return;
    } else if (params?.userId) {
      navigate(`/profile/${params.userId}${params.openBooking ? '?booking=true' : ''}`);
      return;
    } else if (params?.draftId) {
      navigate(`/draft/${params.draftId}`);
      return;
    }

    const routeMap: Partial<Record<View, string>> = {
      'onboarding': '/',
      'role-selection': '/role-selection',
      'login': '/login',
      'guide-dashboard': '/guide',
      'guide-intro': '/guide/intro',
      'discovery': '/discover',
      'admin-dashboard': '/admin',
      'capture': '/capture',
      'bookings': '/bookings',
      'drafts': '/drafts',
      'journal': '/journal',
      'itinerary': '/itinerary',
      'concierge': '/concierge',
      'experience': '/experience',
      'start-tour': '/start-tour',
      'timeline': '/timeline',
      'generate': '/generate',
      'settings': '/settings',
      'legal-terms': '/settings/terms',
      'legal-privacy': '/settings/privacy',
      'support': '/settings/support',
      'verification-apply': '/verify-guide',
    };

    const target = routeMap[newView];
    if (target) {
      navigate(target);
    }
  };

  const containerVariants = {
    initial: { opacity: 0, x: 20 },
    enter: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#FDFBF7]">
        <div className="flex flex-col items-center gap-4">
          <span className="text-5xl font-serif italic text-amber-900 animate-pulse">Jolie</span>
          <div className="w-16 h-1 bg-amber-900/10 rounded-full overflow-hidden">
            <div className="h-full bg-amber-900 w-full animate-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  // Determine active view for bottom nav
  const getActiveNav = () => {
    const path = location.pathname;
    if (path === '/guide') return 'home';
    if (path === '/discover') return 'discovery';
    if (path === '/capture') return 'capture';
    if (path === '/bookings') return 'bookings';
    if (path === '/drafts') return 'drafts';
    if (path === '/journal') return 'journal';
    if (path === '/itinerary') return 'itinerary';
    return '';
  };

  const isMainView = ['/guide', '/discover', '/capture', '/bookings', '/drafts', '/journal', '/itinerary'].includes(location.pathname);

  return (
    <div className="min-h-screen bg-surface relative overflow-x-hidden flex flex-col items-center">
      <div className="fixed inset-0 grain-overlay z-0 pointer-events-none" />

      {profile?.role === 'admin' && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-amber-950 z-[1000] opacity-50 shadow-[0_2px_10px_rgba(127,86,20,0.5)]" />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          variants={containerVariants}
          initial="initial"
          animate="enter"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={cn(
            "relative z-10 w-full",
            !['/admin', '/', '/login'].includes(location.pathname) && "max-w-screen-md mx-auto"
          )}
        >
          <Routes location={location}>
            {/* Public Routes */}
            <Route path="/" element={
              <PublicRoute>
                <OnboardingView 
                  onSignUp={() => navigate('/role-selection', { state: location.state })} 
                  onLogin={() => { setSelectedRole(null); navigate('/login', { state: location.state }); }} 
                />
              </PublicRoute>
            } />
            <Route path="/role-selection" element={
              <PublicRoute>
                <RoleSelectionView 
                  onPrev={() => navigate('/', { state: location.state })} 
                  onSelect={(role) => { setSelectedRole(role); navigate('/login', { state: location.state }); }} 
                />
              </PublicRoute>
            } />
            <Route path="/login" element={
              <PublicRoute>
                <LoginView 
                  role={selectedRole} 
                  onBack={() => navigate(selectedRole ? '/role-selection' : '/', { state: location.state })} 
                  onRoleChange={setSelectedRole} 
                  onSwitchMode={(isSignUp) => isSignUp ? navigate('/role-selection', { state: location.state }) : setSelectedRole(null)} 
                />
              </PublicRoute>
            } />

            <Route path="/sample-story" element={<StoryView storyId="sample" onBack={() => navigate('/')} onNavigate={handleNavigate} />} />

            {/* Protected Discovery */}
            <Route path="/discover" element={<ProtectedRoute><DiscoveryView onNavigate={handleNavigate} /></ProtectedRoute>} />
            
            {/* Protected Guide Routes */}
            <Route path="/guide" element={
              <ProtectedRoute allowedRoles={['guide']}>
                {profile?.hasSeenWorkflow ? <GuideDashboardView onNavigate={handleNavigate} onBack={() => navigate('/discover')} /> : <Navigate to="/guide/intro" replace />}
              </ProtectedRoute>
            } />
            <Route path="/guide/intro" element={<ProtectedRoute allowedRoles={['guide']}><GuideWorkflowIntroView onNext={handleFinishWorkflow} onSkip={handleFinishWorkflow} /></ProtectedRoute>} />
            <Route path="/verify-guide" element={<ProtectedRoute allowedRoles={['guide']}><VerificationApplyView onBack={() => navigate('/guide')} onSuccess={() => navigate('/guide')} /></ProtectedRoute>} />
            
            {/* Protected Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboardView onBack={() => navigate('/discover')} /></ProtectedRoute>} />

            {/* Core Features */}
            <Route path="/capture" element={
              <ProtectedRoute allowedRoles={['guide']}>
                {activeTourId ? (
                  <CaptureView 
                    activeTourId={activeTourId} 
                    storyId={new URLSearchParams(location.search).get('storyId')}
                    onNavigate={handleNavigate} 
                    onStartTour={() => navigate('/start-tour')} 
                  />
                ) : (
                  <div className="h-screen w-full flex flex-col items-center justify-center p-8 bg-[#FDFBF7] relative z-50">
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="max-w-xs text-center space-y-8">
                      <div className="w-20 h-20 bg-amber-50 rounded-[32px] flex items-center justify-center mx-auto">
                        <Camera size={32} className="text-amber-600" />
                      </div>
                      <div className="space-y-3">
                        <h2 className="text-2xl font-serif text-stone-900 tracking-tight">Begin Your Heritage Journey</h2>
                        <p className="text-sm text-stone-500 leading-relaxed">Start a tour session to begin capturing moments, notes, and photos of your heritage stream.</p>
                      </div>
                      <div className="flex flex-col gap-3 pt-4">
                        <Button onClick={async () => { const id = await handleStartTour(); if (id) navigate('/capture'); }} className="w-full bg-stone-900 text-white py-4 rounded-3xl">Start Heritage Tour</Button>
                        <button onClick={() => navigate('/guide')} className="text-xs font-bold tracking-widest uppercase text-stone-400 hover:text-stone-600 transition-colors">Back to Dashboard</button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </ProtectedRoute>
            } />
            
            <Route path="/start-tour" element={<ProtectedRoute allowedRoles={['guide']}><StartTourView onBack={() => navigate('/guide')} onTourStarted={(id) => { setActiveTourId(id); navigate('/capture'); }} /></ProtectedRoute>} />
            <Route path="/timeline" element={<ProtectedRoute allowedRoles={['guide']}><TimelineView tourId={activeTourId!} onBack={() => navigate('/capture')} onNavigate={handleNavigate} /></ProtectedRoute>} />
            <Route path="/generate" element={<ProtectedRoute allowedRoles={['guide']}><GenerateStoryView tourId={activeTourId!} onBack={() => navigate('/timeline')} onNavigate={(v) => { setActiveTourId(null); handleNavigate(v); }} /></ProtectedRoute>} />
            <Route path="/draft/:draftId" element={<ProtectedRoute allowedRoles={['guide']}><DraftParamsWrapper onNavigate={handleNavigate} /></ProtectedRoute>} />
            
            <Route path="/story/:storyId" element={<ProtectedRoute><StoryParamsWrapper onNavigate={handleNavigate} role={profile?.role} /></ProtectedRoute>} />
            <Route path="/profile/:userId" element={<ProtectedRoute><ProfileParamsWrapper onNavigate={handleNavigate} currentUserId={profile?.uid} role={profile?.role} /></ProtectedRoute>} />
            
            <Route path="/bookings" element={<ProtectedRoute><BookingsView onNavigate={handleNavigate} /></ProtectedRoute>} />
            <Route path="/drafts" element={<ProtectedRoute><DraftStoriesView onNavigate={handleNavigate} /></ProtectedRoute>} />
            <Route path="/journal" element={<ProtectedRoute><JournalView onNavigate={handleNavigate} /></ProtectedRoute>} />
            <Route path="/itinerary" element={<ProtectedRoute><ItineraryView onBack={() => navigate('/journal')} onNavigate={handleNavigate} onNavigateStory={(id) => navigate(`/story/${id}`)} /></ProtectedRoute>} />
            <Route path="/concierge" element={<ProtectedRoute><ConciergeView onBack={() => navigate('/discover')} onNavigateStory={(id) => navigate(`/story/${id}`)} /></ProtectedRoute>} />
            <Route path="/experience" element={<ProtectedRoute><ExperienceView onBack={() => navigate('/itinerary')} onNavigate={handleNavigate} /></ProtectedRoute>} />
            
            {/* Settings & Support */}
            <Route path="/settings" element={<ProtectedRoute><SettingsView onBack={() => navigate(profile?.role === 'guide' ? '/guide' : '/discover')} onNavigate={handleNavigate} /></ProtectedRoute>} />
            <Route path="/settings/terms" element={<ProtectedRoute><LegalView type="terms" onBack={() => navigate('/settings')} /></ProtectedRoute>} />
            <Route path="/settings/privacy" element={<ProtectedRoute><LegalView type="privacy" onBack={() => navigate('/settings')} /></ProtectedRoute>} />
            <Route path="/settings/support" element={<ProtectedRoute><SupportView onBack={() => navigate('/settings')} /></ProtectedRoute>} />
            
            {/* Error Routes */}
            <Route path="/404" element={<ErrorView type="404" onBack={() => navigate('/discover')} />} />
            <Route path="/offline" element={<ErrorView type="offline" onBack={() => navigate('/discover')} />} />
            <Route path="*" element={<Navigate to="/discover" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>

      {isMainView && (
        <BottomNav active={getActiveNav()} onNavigate={handleNavigate} role={profile?.role} />
      )}
    </div>
  );
}

function StoryParamsWrapper({ onNavigate, role }: { onNavigate: (v: View, p?: any) => void, role?: UserRole }) {
  const { storyId } = useParams();
  const navigate = useNavigate();
  return <StoryView storyId={storyId} onBack={() => navigate(role === 'guide' ? '/guide' : '/discover')} onNavigate={onNavigate} />;
}

function DraftParamsWrapper({ onNavigate }: { onNavigate: (v: View, p?: any) => void }) {
  const { draftId } = useParams();
  const navigate = useNavigate();
  return <NarrativeDraftReviewView draftId={draftId || ''} onBack={() => navigate('/drafts')} onNavigate={onNavigate} />;
}

function ProfileParamsWrapper({ onNavigate, currentUserId, role }: { onNavigate: (v: View, p?: any) => void, currentUserId?: string, role?: UserRole }) {
  const { userId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const openBooking = searchParams.get('booking') === 'true';
  
  return <ProfileView userId={userId || currentUserId || ''} onBack={() => navigate(role === 'guide' ? '/guide' : '/discover')} onNavigate={onNavigate} openBooking={openBooking} />;
}
