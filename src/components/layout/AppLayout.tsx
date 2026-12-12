import React, { Suspense, useState, useCallback, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { PeerlyIntro } from '../branding/PeerlyIntro';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { LoadingState } from '../ui/LoadingState';
import { AppRoute } from '../../types';

const INTRO_SEEN_KEY = 'peerly_intro_seen';

function shouldShowInitialIntro(pathname: string): boolean {
  if (pathname !== '/') return false;
  if (typeof window === 'undefined') return false;

  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === 'true') {
      return false;
    }
  } catch {
    // Safe fallback
  }

  return true;
}

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [showIntro, setShowIntro] = useState<boolean>(() =>
    shouldShowInitialIntro(location.pathname)
  );

  // Scroll to top on route pathname changes while respecting reduced motion
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [location.pathname]);

  const handleNavigate = useCallback(
    (path: AppRoute) => {
      navigate(path);
    },
    [navigate]
  );

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // Safe fallback
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col selection:bg-[#2563FF] selection:text-white">
      {/* Cinematic Brand Intro Experience */}
      {showIntro && <PeerlyIntro onComplete={handleIntroComplete} />}

      {/* Main Application Shell */}
      <div
        aria-hidden={showIntro}
        className={`flex-1 flex flex-col transition-opacity duration-200 ${
          showIntro ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <Navbar
          currentPath={location.pathname}
          onNavigate={handleNavigate}
          onReplayIntro={handleReplayIntro}
        />

        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center p-8">
                <LoadingState message="Loading campus workspace..." size="lg" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>

        <Footer onNavigate={handleNavigate} />
      </div>
    </div>
  );
};
