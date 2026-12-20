import { Link } from 'react-router';
import {
  BASELINES, BASELINES_NOTE, EMBED_NOTE, EMBED_ROWS, RISK_NOTE, RISK_ROWS, ROLES_NOTE, ROLES_ROWS,
} from '../lib/results';

const th = 'px-3 py-2 text-left text-sm font-semibold text-soft';
const td = 'px-3 py-2 text-sm';

export function ResultsPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-20 pt-10 sm:px-10">
      <p className="eyebrow">Results</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">What the <span className="hl">evidence</span> says</h1>
      <p className="note mt-6 text-sm leading-relaxed">
        <strong>Simulation:</strong> every number on this page comes from <strong>synthetic (made-up) students</strong>.
        It shows the method works on test data. It does not say how real PSIT teams would do. No names or personal data appear here.
      </p>

      <section className="mt-10" aria-labelledby="t1">
        <h2 id="t1" className="text-2xl font-bold">Table 1: Peerly against simple methods</h2>
        <p className="mt-2 text-sm text-soft">{BASELINES_NOTE}</p>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem]">
            <thead><tr><th className={th}>Method</th><th className={th}>Valid teams</th><th className={th}>Avg score</th><th className={th}>Skill cover</th><th className={th}>Shared free time</th></tr></thead>
            <tbody>
              {BASELINES.map((r) => (
                <tr key={r.method} className={r.highlight ? 'font-semibold text-ok' : ''}>
                  <td className={td}>{r.method}</td><td className={td}>{r.valid}</td><td className={td}>{r.score}</td><td className={td}>{r.skill}</td><td className={td}>{r.schedule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="t2">
        <h2 id="t2" className="text-2xl font-bold">Table 2: Will this team stall?</h2>
        <p className="mt-2 text-sm text-soft">{RISK_NOTE}</p>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[28rem]">
            <thead><tr><th className={th}>Method</th><th className={th}>Precision</th><th className={th}>Recall</th><th className={th}>F1</th><th className={th}>AUC</th></tr></thead>
            <tbody>
              {RISK_ROWS.map((r) => (
                <tr key={r.method} className={r.highlight ? 'font-semibold text-ok' : ''}>
                  <td className={td}>{r.method}</td><td className={td}>{r.precision}</td><td className={td}>{r.recall}</td><td className={td}>{r.f1}</td><td className={td}>{r.auc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="t3">
        <h2 id="t3" className="text-2xl font-bold">Table 3: Language parts</h2>
        <p className="mt-2 text-sm text-soft">{ROLES_NOTE}</p>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[22rem]">
            <thead><tr><th className={th}>Role finder</th><th className={th}>F1</th><th className={th}>Exact match</th></tr></thead>
            <tbody>{ROLES_ROWS.map((r) => <tr key={r.method}><td className={td}>{r.method}</td><td className={td}>{r.f1}</td><td className={td}>{r.exact}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="mt-6 text-sm text-soft">{EMBED_NOTE}</p>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[22rem]">
            <thead><tr><th className={th}>Embedding</th><th className={th}>Top-1</th><th className={th}>Precision@5</th></tr></thead>
            <tbody>{EMBED_ROWS.map((r) => <tr key={r.model}><td className={td}>{r.model}</td><td className={td}>{r.top1}</td><td className={td}>{r.p5}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <Link to="/pilot" className="btn btn-line mt-10">← How the pilot works</Link>
    </div>
  );
}
