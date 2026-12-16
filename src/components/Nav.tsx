import { NavLink, Link } from 'react-router';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 text-[15px] font-medium transition-colors ${isActive ? 'bg-ink text-cream' : 'hover:text-sunrise-deep'}`;

export function Nav() {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-10">
      <Link to="/" aria-label="Peerly home" className="logo text-[32px] leading-none">peerly</Link>
      <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        <NavLink to="/team-builder" className={linkClass}>Team Builder</NavLink>
        <NavLink to="/community" className={linkClass}>Community</NavLink>
      </nav>
    </header>
  );
}
