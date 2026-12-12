import React, { lazy } from 'react';
import { RouteObject, useLocation, useNavigate } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { RouteErrorBoundary } from './components/layout/RouteErrorBoundary';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppRoute } from './types';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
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
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const DiscoverPage = lazy(() =>
  import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const PostsPage = lazy(() =>
  import('./pages/PostsPage').then((m) => ({ default: m.PostsPage }))
);
const MatchesPage = lazy(() =>
  import('./pages/MatchesPage').then((m) => ({ default: m.MatchesPage }))
);
const ConnectionsPage = lazy(() =>
  import('./pages/ConnectionsPage').then((m) => ({ default: m.ConnectionsPage }))
);
const MessagesPage = lazy(() =>
  import('./pages/MessagesPage').then((m) => ({ default: m.MessagesPage }))
);
const ChatroomsPage = lazy(() =>
  import('./pages/ChatroomsPage').then((m) => ({ default: m.ChatroomsPage }))
);
const TeamsPage = lazy(() =>
  import('./pages/TeamsPage').then((m) => ({ default: m.TeamsPage }))
);
const TeamBuilderPage = lazy(() =>
  import('./pages/TeamBuilderPage').then((m) => ({ default: m.TeamBuilderPage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const PilotHomePage = lazy(() =>
  import('./pilot/pages/PilotHomePage').then((m) => ({ default: m.PilotHomePage }))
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
          { path: 'about', element: <RoutedPage Component={AboutPage} /> },
          { path: 'login', element: <RoutedPage Component={LoginPage} /> },
          { path: 'signup', element: <RoutedPage Component={SignupPage} /> },
          { path: 'onboarding', element: <RoutedPage Component={OnboardingPage} /> },
          { path: 'pilot', element: <RoutedPage Component={PilotHomePage} /> },
          { path: 'design-system', element: <DesignSystemPage /> },

          // Protected routes
          { path: 'dashboard', element: <RoutedPage Component={DashboardPage} isProtected /> },
          { path: 'discover', element: <RoutedPage Component={DiscoverPage} isProtected /> },
          { path: 'profile', element: <RoutedPage Component={ProfilePage} isProtected /> },
          { path: 'posts', element: <RoutedPage Component={PostsPage} isProtected /> },
          { path: 'matches', element: <RoutedPage Component={MatchesPage} isProtected /> },
          { path: 'connections', element: <RoutedPage Component={ConnectionsPage} isProtected /> },
          { path: 'messages', element: <RoutedPage Component={MessagesPage} isProtected /> },
          { path: 'chatrooms', element: <RoutedPage Component={ChatroomsPage} isProtected /> },
          { path: 'teams', element: <RoutedPage Component={TeamsPage} isProtected /> },
          { path: 'team-builder', element: <RoutedPage Component={TeamBuilderPage} isProtected /> },
          { path: 'leaderboard', element: <RoutedPage Component={LeaderboardPage} isProtected /> },
          { path: 'notifications', element: <RoutedPage Component={NotificationsPage} isProtected /> },
          { path: 'settings', element: <RoutedPage Component={SettingsPage} isProtected /> },

          // 404 catch-all
          { path: '*', element: <RoutedNotFound /> },
        ],
      },
    ],
  },
];
