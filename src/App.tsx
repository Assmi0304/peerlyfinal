import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { Nav } from './components/Nav';
import { HomePage } from './pages/HomePage';
import { TeamBuilderPage } from './pages/TeamBuilderPage';
import { CommunityPage } from './pages/CommunityPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="font-display text-5xl">Page not found</h1>
      <p className="mt-4 text-muted">That page does not exist.</p>
      <Link to="/" className="btn btn-dark mt-8">Back to home</Link>
    </main>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <ScrollToTop />
      <Nav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/team-builder" element={<TeamBuilderPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="px-6 py-10 text-center text-sm text-muted">
        Peerly · a final-year project for PSIT. Demo data. We never ask for your ERP password.
      </footer>
    </div>
  );
}
