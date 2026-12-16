import { Link, NavLink } from 'react-router';
import { PeerlyLogo } from './branding/PeerlyLogo';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-[12px] font-medium uppercase tracking-wide transition-colors ${
    isActive ? 'text-white font-semibold' : 'text-[#A7ADB5] hover:text-white'
  }`;

interface NavProps {
  onReplayIntro: () => void;
}

export function Nav({ onReplayIntro }: NavProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#03050A]/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4 sm:px-10">
        <Link to="/" aria-label="Peerly home">
          <PeerlyLogo variant="default" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          <NavLink to="/team-builder" className={linkClass}>Team Builder</NavLink>
          <NavLink to="/community" className={linkClass}>Community</NavLink>
          <button
            type="button"
            onClick={onReplayIntro}
            className="hidden rounded-full border border-[#1A1F26] bg-[#11151A]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#A7ADB5] hover:border-[#2563FF]/40 hover:text-[#60A5FA] sm:inline-flex"
          >
            Replay intro
          </button>
        </nav>
      </div>
    </header>
  );
}
