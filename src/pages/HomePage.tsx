import { Link } from 'react-router';
import { Scene } from '../components/Scene';

const STEPS = [
  { n: '1', title: 'Describe your idea', text: 'Type it in plain words. Peerly suggests the roles it needs.', bg: 'bg-lilac' },
  { n: '2', title: 'Check the roles', text: 'Add or remove roles until the team shape feels right.', bg: 'bg-golden' },
  { n: '3', title: 'Meet your team', text: 'See the best team, its score, and the reasons behind it.', bg: 'bg-mint' },
];

const PREVIEW = [
  { initials: 'K', name: 'Kabir', role: 'Frontend', color: '#FFC857' },
  { initials: 'M', name: 'Meera', role: 'Backend', color: '#B794F6' },
  { initials: 'Z', name: 'Zoya', role: 'Designer', color: '#6EE7B7' },
];

const BARS = [
  { label: 'Skills', value: 100, color: '#FF8A3D' },
  { label: 'Meaning', value: 79, color: '#B794F6' },
  { label: 'Schedule', value: 92, color: '#6EE7B7' },
  { label: 'Work style', value: 82, color: '#FFC857' },
];

export function HomePage() {
  return (
    <main id="main">
      <section className="relative mx-auto max-w-6xl px-6 pb-20 pt-8 sm:px-10">
        <Scene />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="font-display text-6xl leading-[0.95] sm:text-8xl">
              Find your{' '}
              <br />
              people.
            </h1>
            <p className="font-display mt-4 text-3xl font-semibold sm:text-4xl">
              Build something <span className="mark">bigger.</span>
            </p>
            <p className="mt-6 font-hand text-3xl text-sunrise-deep">your circle shouldn&apos;t limit you</p>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
              Describe a project idea. Peerly picks a balanced team of classmates and shows why each person fits.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/team-builder" className="btn btn-dark">Build my team →</Link>
              <a href="#how" className="btn btn-line">How it works</a>
            </div>
          </div>

          <div className="relative hidden h-[420px] lg:block">
            <div className="card absolute left-6 top-16 w-[340px] -rotate-3 p-6">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Study planner web app</span>
                <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold">91% fit</span>
              </div>
              <ul className="mt-4 space-y-3">
                {PREVIEW.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 text-sm">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full font-semibold" style={{ background: p.color }}>{p.initials}</span>
                    <span className="flex-1">{p.name}, {p.role}</span>
                    <span className="text-muted">100% skills</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">Everyone shares free time. Work styles 82% alike.</p>
            </div>
            <div className="absolute bottom-6 right-4 w-52 rotate-3 bg-golden p-4 shadow-lg">
              <p className="font-hand text-2xl leading-tight">Every match comes with reasons.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <h2 className="font-display text-4xl sm:text-6xl">
          How it works <span className="font-hand font-semibold text-sunrise-deep">three steps</span>
        </h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className={`${s.bg} rounded-3xl p-7`}>
              <div className="font-display text-5xl">{s.n}</div>
              <h3 className="font-display mt-2 text-2xl">{s.title}</h3>
              <p className="mt-2 leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-6 sm:px-10">
        <div className="grid items-center gap-8 rounded-[28px] bg-ink p-8 text-cream sm:p-12 lg:grid-cols-2">
          <div>
            <p className="font-hand text-3xl text-golden">no mystery scores</p>
            <h2 className="font-display mt-1 text-3xl leading-tight sm:text-4xl">
              Fair, explainable, and built around real schedules.
            </h2>
            <p className="mt-4 leading-relaxed text-cream/80">
              Skills, meaning, free time and work style each get their own bar. Your ERP password is never asked for.
            </p>
          </div>
          <div className="space-y-4" role="list" aria-label="Example score breakdown">
            {BARS.map((b) => (
              <div key={b.label} role="listitem">
                <div className="flex justify-between text-sm"><span>{b.label}</span><span>{b.value}%</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-white/15"><div className="h-2.5 rounded-full" style={{ width: `${b.value}%`, background: b.color }} /></div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">Preview with demo data. Names and scores are examples.</p>
      </section>
    </main>
  );
}
