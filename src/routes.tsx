import React, { lazy } from 'react';
import { Navigate, RouteObject, useLocation, useNavigate } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { RouteErrorBoundary } from './components/layout/RouteErrorBoundary';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppRoute } from './types';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import('./pages/SignupPage').then((m) => ({ default: m.SignupPage }))
);
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const PostsPage = lazy(() =>
  import('./pages/PostsPage').then((m) => ({ default: m.PostsPage }))
);
const TeamsPage = lazy(() =>
  import('./pages/TeamsPage').then((m) => ({ default: m.TeamsPage }))
);
const TeamBuilderPage = lazy(() =>
  import('./pages/TeamBuilderPage').then((m) => ({ default: m.TeamBuilderPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const PilotHomePage = lazy(() =>
  import('./pilot/pages/PilotHomePage').then((m) => ({ default: m.PilotHomePage }))
);
const FacultyPage = lazy(() =>
  import('./pages/FacultyPage').then((m) => ({ default: m.FacultyPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

interface RoutedPageProps {
  Component: React.ComponentType<{ onNavigate: (path: AppRoute) => void }>;
  isProtected?: boolean;
}

const RoutedPage: React.FC<RoutedPageProps> = ({ Component, isProtected = false }) => {
  const navigate = useNavigate();
  const handleNavigate = (path: AppRoute) => navigate(path);

  const page = <Component onNavigate={handleNavigate} />;
  return isProtected ? <ProtectedRoute>{page}</ProtectedRoute> : page;
};

const RoutedNotFound: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <NotFoundPage
      onNavigate={(path) => navigate(path)}
      unrecognizedPath={location.pathname}
    />
  );
};

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        errorElement: <RouteErrorBoundary />,
        children: [
          // Public routes
          { index: true, element: <RoutedPage Component={HomePage} /> },
          { path: 'login', element: <RoutedPage Component={LoginPage} /> },
          { path: 'signup', element: <RoutedPage Component={SignupPage} /> },
          { path: 'onboarding', element: <RoutedPage Component={OnboardingPage} /> },
          { path: 'pilot', element: <RoutedPage Component={PilotHomePage} /> },
          { path: 'community', element: <RoutedPage Component={PostsPage} /> },
          { path: 'faculty', element: <RoutedPage Component={FacultyPage} /> },

          // Protected routes
          { path: 'profile', element: <RoutedPage Component={ProfilePage} isProtected /> },
          { path: 'team-builder', element: <RoutedPage Component={TeamBuilderPage} isProtected /> },
          { path: 'teams', element: <RoutedPage Component={TeamsPage} isProtected /> },
          { path: 'settings', element: <RoutedPage Component={SettingsPage} isProtected /> },

          // Retired pages: old links keep working and land on the closest new screen
          { path: 'dashboard', element: <Navigate to="/team-builder" replace /> },
          { path: 'matches', element: <Navigate to="/team-builder" replace /> },
          { path: 'discover', element: <Navigate to="/community" replace /> },
          { path: 'posts', element: <Navigate to="/community" replace /> },
          { path: 'connections', element: <Navigate to="/community" replace /> },
          { path: 'chatrooms', element: <Navigate to="/community" replace /> },
          { path: 'messages', element: <Navigate to="/teams" replace /> },
          { path: 'leaderboard', element: <Navigate to="/" replace /> },
          { path: 'notifications', element: <Navigate to="/" replace /> },
          { path: 'about', element: <Navigate to="/" replace /> },
          { path: 'design-system', element: <Navigate to="/" replace /> },

          // 404 catch-all
          { path: '*', element: <RoutedNotFound /> },
        ],
      },
    ],
  },
];
