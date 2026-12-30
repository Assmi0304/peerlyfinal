import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { Nav } from './components/Nav';
import { BackButton } from './components/BackButton';
import { ThemeProvider, useTheme } from './lib/theme';
import { AuthProvider } from './lib/auth';
import { RequireLogin } from './components/RequireLogin';
import { PeerlyIntro } from './components/branding/PeerlyIntro';
import { HomePage } from './pages/HomePage';
import { TeamBuilderPage } from './pages/TeamBuilderPage';
import { CommunityPage } from './pages/CommunityPage';
import { PilotPage } from './pages/PilotPage';
import { ResultsPage } from './pages/ResultsPage';
import { TeamsPage } from './pages/TeamsPage';
import { TeamRoomPage } from './pages/TeamRoomPage';
import { LoginPage } from './pages/LoginPage';
import { AccountPage } from './pages/AccountPage';

const INTRO_SEEN_KEY = 'peerly_intro_seen';

function shouldShowInitialIntro(pathname: string): boolean {
  if (pathname !== '/') return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === 'true') return false;
  } catch {
    // storage or media queries unavailable: show the intro
  }
  return true;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-4 text-soft">That page does not exist.</p>
      <Link to="/" className="btn btn-primary mt-8">Back to home</Link>
    </div>
  );
}

function Shell() {
  const { theme } = useTheme();
  const location = useLocation();
  const [showIntro, setShowIntro] = useState(() => shouldShowInitialIntro(location.pathname));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const finishIntro = useCallback(() => {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-base text-fg selection:bg-brand selection:text-white">
      {showIntro && theme === 'dark' && <PeerlyIntro onComplete={finishIntro} />}
      <div aria-hidden={showIntro && theme === 'dark'} className={`flex flex-1 flex-col transition-opacity duration-200 ${showIntro && theme === 'dark' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        <Nav onReplayIntro={() => setShowIntro(true)} />
        <BackButton />
        <main id="main" className="relative flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pilot" element={<PilotPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/teams" element={<RequireLogin><TeamsPage /></RequireLogin>} />
            <Route path="/teams/:teamId" element={<RequireLogin><TeamRoomPage /></RequireLogin>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/account" element={<RequireLogin><AccountPage /></RequireLogin>} />
            <Route path="/team-builder" element={<RequireLogin><TeamBuilderPage /></RequireLogin>} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="relative z-10 border-t border-line px-6 py-8 text-center text-sm text-dim">
          Peerly · a final-year project for PSIT. Demo data. We never ask for your ERP password.
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </ThemeProvider>
  );
}
