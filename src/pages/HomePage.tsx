import { Link } from 'react-router';
import { CampusConstellationCanvas } from '../components/spatial/CampusConstellationCanvas';
import { Scene } from '../components/Scene';
import { useTheme } from '../lib/theme';

const STEPS = [
  { n: '01', title: 'Describe your idea', text: 'Type it in plain words. Peerly suggests the roles it needs.' },
  { n: '02', title: 'Check the roles', text: 'Add or remove roles until the team shape feels right.' },
  { n: '03', title: 'Meet your team', text: 'See the best team, its score, and the reasons behind it.' },
];

const PREVIEW = [
  { initials: 'K', name: 'Kabir', role: 'Frontend', color: '#2563FF' },
  { initials: 'M', name: 'Meera', role: 'Backend', color: '#7C3AED' },
  { initials: 'Z', name: 'Zoya', role: 'Designer', color: '#059669' },
];

const BARS = [
  { label: 'Skills', value: 100, color: '#2563FF' },
  { label: 'Meaning', value: 79, color: '#818CF8' },
  { label: 'Schedule', value: 92, color: '#10B981' },
  { label: 'Work style', value: 82, color: '#38BDF8' },
];

export function HomePage() {
  const { theme } = useTheme();
  return (
    <div className="relative w-full overflow-x-hidden">
      {theme === 'dark' ? <CampusConstellationCanvas /> : <Scene />}
      <div className="relative z-10">
        <section className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-12 px-6 pb-16 pt-12 sm:px-10 lg:grid-cols-2">
          <div className="space-y-6">
            <p className="eyebrow">Verified campus network · built for PSIT</p>
            <h1 className="text-[42px] font-bold leading-[0.98] tracking-tight sm:text-[56px] xl:text-[68px]">
              Find your people.
              <br />
              Build something{' '}
              <span className="font-brand font-normal text-brand-light">together.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-soft sm:text-lg">
              Describe a project idea. Peerly picks a balanced team of classmates and shows exactly why each person fits.
            </p>
            <div className="flex flex-col gap-3.5 pt-1 sm:flex-row">
              <Link to="/team-builder" className="btn btn-primary">Build my team →</Link>
              <a href="#how" className="btn btn-line">How it works</a>
            </div>
          </div>

          <div className="card p-6 backdrop-blur-sm" aria-label="Example team">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Study planner web app</span>
              <span className="rounded-full bg-[#10B981]/15 px-3 py-1 text-sm font-semibold text-ok">91% fit</span>
            </div>
            <ul className="mt-5 space-y-3">
              {PREVIEW.map((p) => (
                <li key={p.name} className="flex items-center gap-3 text-sm">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full font-bold text-white" style={{ background: p.color }}>{p.initials}</span>
                  <span className="flex-1">{p.name}, {p.role}</span>
                  <span className="text-dim">100% skills</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-line pt-4 text-sm text-dim">Everyone shares free time. Work styles 82% alike. Demo data.</p>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
            Three steps to a <span className="font-brand font-normal text-brand-light">balanced</span> team
          </h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card p-6">
                <div className="font-mono text-brand-light">{s.n}</div>
                <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20 pt-6 sm:px-10">
          <div className="card grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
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
                  <div className="mt-1 h-2 rounded-full bg-track"><div className="h-2 rounded-full" style={{ width: `${b.value}%`, background: b.color }} /></div>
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
