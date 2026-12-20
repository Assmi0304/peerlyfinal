import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../lib/auth';

/** Pages that need a student. In the offline demo (no server) they open freely. */
export function RequireLogin({ children }: { children: ReactNode }) {
  const { apiOn, me } = useAuth();
  const location = useLocation();
  if (apiOn && !me) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
