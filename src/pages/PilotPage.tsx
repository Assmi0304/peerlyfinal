import { Link } from 'react-router';

const STEPS = [
  ['Verify', 'A student proves who they are with a one-time code sent to their college email. Peerly never sees an ERP password.'],
  ['Consent', 'They read what is stored and agree. Without consent nothing is saved.'],
  ['Describe', 'They add skills, free time and work style, and may link GitHub for evidence.'],
  ['Match', 'They describe a project idea. Peerly suggests roles and finds the best valid team, with the reasons and a stall-risk level.'],
  ['Leave any time', 'One button on the account page deletes everything stored about them.'],
];

const SAMPLE = ['sim0001', 'sim0002', 'sim0003', 'sim0004', 'sim0005', 'sim0006'];

export function PilotPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-20 pt-10 sm:px-10">
      <p className="eyebrow">Pilot</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">How the <span className="hl">pilot</span> works</h1>

      <p className="note mt-6 text-sm leading-relaxed" role="note">
        <strong>Simulation:</strong> this is a simulated pilot with 100 fictional students. A real pilot with PSIT students
        happens only if the college approves it. Peerly is an independent student project and does not copy or imitate the college ERP.
      </p>

      <ol className="mt-8 space-y-3">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="card flex gap-4 p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
            <div><p className="font-semibold">{title}</p><p className="text-soft">{text}</p></div>
          </li>
        ))}
      </ol>

      <section className="card mt-8 p-6" aria-labelledby="priv">
        <h2 id="priv" className="text-xl font-bold">What Peerly keeps, and what it never does</h2>
        <ul className="mt-3 space-y-2 text-soft">
          <li>• Keeps: a salted hash of the roll number, branch, year, and what the student typed in.</li>
          <li>• Does not keep: email address, ERP data, passwords.</li>
          <li>• Never: asks for an ERP password, logs into the ERP, or scrapes it.</li>
          <li>• Results are reported without names. Real data is used only in a pilot the college approves.</li>
        </ul>
      </section>

      <section className="card mt-8 p-6" aria-labelledby="sample">
        <h2 id="sample" className="text-xl font-bold">Fictional students for the demo</h2>
        <p className="mt-2 text-soft">Log in with an email like these. The codes are shown by the demo server only.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SAMPLE.map((s) => <span key={s} className="chip font-mono">{s}@students.peerly-sim.example</span>)}
        </div>
        <p className="mt-3 text-sm text-dim">…up to sim0100.</p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/login" className="btn btn-primary">Try the simulation</Link>
        <Link to="/results" className="btn btn-line">See the results</Link>
      </div>
    </div>
  );
}
