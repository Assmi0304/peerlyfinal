import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { Nav } from './components/Nav';
import { PeerlyIntro } from './components/branding/PeerlyIntro';
import { HomePage } from './pages/HomePage';
import { TeamBuilderPage } from './pages/TeamBuilderPage';
import { CommunityPage } from './pages/CommunityPage';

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
      <p className="mt-4 text-[#B4BCC8]">That page does not exist.</p>
      <Link to="/" className="btn btn-primary mt-8">Back to home</Link>
    </div>
  );
}

export default function App() {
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
    <div className="flex min-h-screen flex-col bg-[#03050A] text-white selection:bg-[#2563FF] selection:text-white">
      {showIntro && <PeerlyIntro onComplete={finishIntro} />}
      <div aria-hidden={showIntro} className={`flex flex-1 flex-col transition-opacity duration-200 ${showIntro ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        <Nav onReplayIntro={() => setShowIntro(true)} />
        <main id="main" className="relative flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/team-builder" element={<TeamBuilderPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="relative z-10 border-t border-white/[0.08] px-6 py-8 text-center text-sm text-[#8E97A4]">
          Peerly · a final-year project for PSIT. Demo data. We never ask for your ERP password.
        </footer>
      </div>
    </div>
  );
}
