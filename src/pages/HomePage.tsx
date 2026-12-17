import { Link } from 'react-router';
import { CampusConstellationCanvas } from '../components/spatial/CampusConstellationCanvas';
import { CreamArt } from '../components/CreamArt';
import { MatchPreview } from '../components/MatchPreview';
import { useTheme } from '../lib/theme';

const STEPS = [
  { n: '1', title: 'Describe your idea', text: 'Type it in plain words. Peerly suggests the roles it needs.' },
  { n: '2', title: 'Check the roles', text: 'Add or remove roles until the team shape feels right.' },
  { n: '3', title: 'Meet your team', text: 'See the best team, its score, and the reasons behind it.' },
];

const BARS = [
  { label: 'Skills', value: 100, tone: 0 },
  { label: 'Meaning', value: 79, tone: 1 },
  { label: 'Schedule', value: 92, tone: 2 },
  { label: 'Work style', value: 82, tone: 3 },
];

export function HomePage() {
  const { theme } = useTheme();
  return (
    <div className="relative w-full overflow-x-hidden">
      {theme === 'dark' && <CampusConstellationCanvas />}
      <div className="relative z-10">
        <section className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-12 px-6 pb-16 pt-12 sm:px-10 lg:grid-cols-2">
          <div className="space-y-6">
            <p className="eyebrow only-dark">Verified campus network · built for PSIT</p>
            <h1 className="hero-title text-[42px] font-bold leading-[0.98] tracking-tight sm:text-[56px] xl:text-[68px]">
              Find your people.
              <span className="only-dark"><br />Build something <span className="hl">together.</span></span>
            </h1>
            <p className="only-cream text-3xl font-semibold sm:text-4xl">
              Build something <span className="hl">bigger.</span>
            </p>
            <p className="only-cream text-3xl italic text-brand-light">your circle shouldn&apos;t limit you</p>
            <p className="max-w-xl text-base leading-relaxed text-soft sm:text-lg">
              Describe a project idea. Peerly picks a balanced team of classmates and shows exactly why each person fits.
            </p>
            <div className="flex flex-col gap-3.5 pt-1 sm:flex-row">
              <Link to="/team-builder" className="btn btn-primary">Build my team →</Link>
              <a href="#how" className="btn btn-line">How it works</a>
            </div>
          </div>

          <div>
            <div className="only-dark"><MatchPreview /></div>
            <div className="only-cream"><CreamArt /></div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
          <p className="eyebrow only-dark">How it works</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
            <span className="only-dark">Three steps to a <span className="hl">balanced</span> team</span>
            <span className="only-cream-inline">How it works <span className="text-brand-light" style={{ fontFamily: 'Caveat, cursive' }}>three steps</span></span>
          </h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="step-card">
                <div className="step-num font-mono text-brand-light">{s.n}</div>
                <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20 pt-6 sm:px-10">
          <div className="card panel-ink grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <p className="eyebrow">No mystery scores</p>
              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">Fair, explainable, and built around real schedules.</h2>
              <p className="mt-4 leading-relaxed text-soft">
                Skills, meaning, free time and work style each get their own bar. Your ERP password is never asked for.
              </p>
            </div>
            <div className="space-y-4" role="list" aria-label="Example score breakdown">
              {BARS.map((b) => (
                <div key={b.label} role="listitem">
                  <div className="flex justify-between text-sm"><span>{b.label}</span><span className="tabular-nums">{b.value}%</span></div>
                  <div className="mt-1 h-2 rounded-full bg-track"><div className={`h-2 rounded-full fill-${b.tone}`} style={{ width: `${b.value}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-sm text-dim">Preview with demo data. Names and scores are examples.</p>
        </section>
      </div>
    </div>
  );
}
