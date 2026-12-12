import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { AppRoute } from '../../types';
import { LoadingState } from '../ui/LoadingState';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  currentPath?: AppRoute | string;
  onNavigate?: (path: AppRoute) => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  currentPath,
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const targetPath = currentPath || `${location.pathname}${location.search}`;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      try {
        sessionStorage.setItem('peerly_auth_redirect', targetPath);
      } catch {
        // Safe fallback
      }
    }
  }, [isLoading, isAuthenticated, targetPath]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-8">
        <LoadingState
          message="Verifying campus authentication session..."
          size="lg"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: targetPath }} replace />;
  }

  return <>{children}</>;
};
