import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useNavigationType } from 'react-router';
import { PeerlyLogo } from './branding/PeerlyLogo';
import { useTheme } from '../lib/theme';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-[12px] font-medium uppercase tracking-wide transition-colors ${
    isActive ? 'text-fg font-semibold' : 'text-soft hover:text-fg'
  }`;

/**
 * Tracks where we are in the visit history so the arrows know when to switch off.
 * pos = how many pages deep we are, max = the furthest page reached.
 */
function useHistoryPosition() {
  const location = useLocation();
  const type = useNavigationType();
  const [state, setState] = useState(() => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    return { pos: idx, max: idx };
  });

  useEffect(() => {
    setState((prev) => {
      const idx = (window.history.state as { idx?: number } | null)?.idx;
      if (type === 'PUSH') {
        const pos = prev.pos + 1;
        return { pos, max: pos };
      }
      if (type === 'POP' && typeof idx === 'number') {
        return { pos: idx, max: Math.max(prev.max, idx) };
      }
      return prev;
    });
  }, [location.key, type]);

  return state;
}

const arrowClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface/80 text-base text-soft transition-colors hover:border-brand hover:text-brand-light disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-line disabled:hover:text-soft';

interface NavProps {
  onReplayIntro: () => void;
}

export function Nav({ onReplayIntro }: NavProps) {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const { pos, max } = useHistoryPosition();
  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-base/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4 sm:px-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Page history">
            <button type="button" onClick={() => navigate(-1)} disabled={pos <= 0} aria-label="Previous page" title="Previous page" className={arrowClass}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => navigate(1)} disabled={pos >= max} aria-label="Next page" title="Next page" className={arrowClass}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <Link to="/" aria-label="Peerly home">
            <PeerlyLogo variant="default" />
          </Link>
        </div>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          <NavLink to="/team-builder" className={linkClass}>Team Builder</NavLink>
          <NavLink to="/community" className={linkClass}>Community</NavLink>
          <button
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'dark' ? 'cream' : 'dark'} look`}
            className="rounded-full border border-line bg-surface/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-soft hover:border-brand hover:text-brand-light"
          >
            {theme === 'dark' ? 'Cream look' : 'Dark look'}
          </button>
          {theme === 'dark' && (
          <button
            type="button"
            onClick={onReplayIntro}
            className="hidden rounded-full border border-line bg-surface/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-soft hover:border-brand hover:text-brand-light sm:inline-flex"
          >
            Replay intro
          </button>
          )}
        </nav>
      </div>
    </header>
  );
}
