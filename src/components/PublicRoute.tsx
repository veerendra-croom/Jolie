import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/authService';

interface PublicRouteProps {
  children: React.ReactNode;
}

/**
 * A route that is ONLY accessible to unauthenticated users.
 * If the user is logged in, they are redirected to their dashboard or intended page.
 */
export function PublicRoute({ children }: PublicRouteProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#FDFBF7]">
        <div className="flex flex-col items-center gap-4">
          <span className="text-5xl font-serif italic text-amber-900 animate-pulse">Jolie</span>
        </div>
      </div>
    );
  }

  if (user && profile) {
    const from = location.state?.from?.pathname || (profile.role === 'guide' ? '/guide' : profile.role === 'admin' ? '/admin' : '/discover');
    return <Navigate to={from} replace />;
  }

  return <>{children}</>;
}
