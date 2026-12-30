import { Link, NavLink } from 'react-router';
import { PeerlyLogo } from './branding/PeerlyLogo';
import { useTheme } from '../lib/theme';
import { useAuth } from '../lib/auth';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-[12px] font-medium uppercase tracking-wide transition-colors ${
    isActive ? 'text-fg font-semibold' : 'text-soft hover:text-fg'
  }`;

interface NavProps {
  onReplayIntro: () => void;
}

export function Nav({ onReplayIntro }: NavProps) {
  const { theme, toggle } = useTheme();
  const { apiOn, me } = useAuth();
  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-base/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4 sm:px-10">
        <Link to="/" aria-label="Peerly home">
          <PeerlyLogo variant="default" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          <NavLink to="/team-builder" className={linkClass}>Team Builder</NavLink>
          <NavLink to="/community" className={linkClass}>Community</NavLink>
          <NavLink to="/pilot" className={linkClass}>Pilot</NavLink>
          <NavLink to="/results" className={linkClass}>Results</NavLink>
          {apiOn && me && <NavLink to="/teams" className={linkClass}>My teams</NavLink>}
          {apiOn && (me
            ? <NavLink to="/account" className={linkClass}>Account</NavLink>
            : <NavLink to="/login" className={linkClass}>Log in</NavLink>)}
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
