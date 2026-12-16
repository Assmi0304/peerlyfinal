import { useState } from 'react';
import { findTeam, ROLE_OPTIONS, suggestRoles, type TeamResult } from '../lib/match';

type Step = 'idea' | 'roles' | 'result';

const EXAMPLES = [
  'A study planner web app that builds a weekly schedule from exam dates',
  'A chatbot that summarises lecture notes',
  'A campus lost-and-found mobile app',
];

export function TeamBuilderPage() {
  const [step, setStep] = useState<Step>('idea');
  const [idea, setIdea] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [result, setResult] = useState<TeamResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const ideaOk = idea.trim().length >= 3;
  const rolesOk = roles.length >= 2 && roles.length <= 6;

  function toRoles() {
    setRoles(suggestRoles(idea));
    setStep('roles');
  }

  function toggleRole(role: string) {
    setRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : prev.length < 6 ? [...prev, role] : prev));
  }

  async function build() {
    setLoading(true);
    setError('');
    try {
      setResult(await findTeam(idea.trim(), roles));
      setStep('result');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const stepNumber = step === 'idea' ? 1 : step === 'roles' ? 2 : 3;

  return (
    <main id="main" className="mx-auto max-w-5xl px-6 pb-20 pt-4 sm:px-10">
      <p className="font-hand text-2xl text-sunrise-deep">step {stepNumber} of 3</p>

      {step === 'idea' && (
        <section aria-labelledby="idea-h">
          <h1 id="idea-h" className="font-display text-5xl sm:text-6xl">What do you want to <span className="mark">build?</span></h1>
          <label htmlFor="idea" className="mt-8 block font-semibold">Your project idea</label>
          <textarea
            id="idea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Describe it in a sentence or two…"
            className="card mt-2 w-full resize-none border-2 border-transparent p-5 text-lg"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button key={ex} type="button" className="chip cursor-pointer text-left hover:bg-golden" onClick={() => setIdea(ex)}>{ex}</button>
            ))}
          </div>
          <button type="button" className="btn btn-dark mt-8" disabled={!ideaOk} onClick={toRoles}>Suggest roles →</button>
        </section>
      )}

      {step === 'roles' && (
        <section aria-labelledby="roles-h">
          <h1 id="roles-h" className="font-display text-5xl sm:text-6xl">Who do you <span className="mark">need?</span></h1>
          <p className="mt-4 max-w-xl text-muted">Pick 2 to 6 roles. We suggested a few from your idea.</p>
          <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="Roles">
            {ROLE_OPTIONS.map((role) => {
              const on = roles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleRole(role)}
                  className={`btn ${on ? 'btn-orange' : 'btn-line'}`}
                >
                  {role}
                </button>
              );
            })}
          </div>
          {error && <p role="alert" className="mt-6 rounded-2xl bg-cream-deep p-4 text-sunrise-deep">{error}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-line" onClick={() => setStep('idea')}>← Back</button>
            <button type="button" className="btn btn-dark" disabled={!rolesOk || loading} onClick={build}>
              {loading ? 'Finding your team…' : 'Find my team →'}
            </button>
          </div>
        </section>
      )}

      {step === 'result' && result && (
        <section aria-labelledby="res-h">
          <h1 id="res-h" className="font-display text-5xl sm:text-6xl">Your <span className="mark">best team</span></h1>
          <p className="card mt-6 p-4"><span className="font-semibold">Idea:</span> {idea}</p>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="rounded-[28px] bg-golden p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl">Best match</h2>
                <span className="rounded-full bg-ink px-4 py-2 font-semibold text-cream">{Math.round(result.score * 100)}% fit</span>
              </div>
              <ul className="mt-6 space-y-3">
                {result.members.map((m) => (
                  <li key={m.role} className="card flex items-center gap-4 p-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-extrabold" style={{ background: m.color }}>{m.initials}</span>
                    <div>
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-sm text-muted">{m.role}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <div className="rounded-3xl bg-ink p-6 text-cream">
                <p className="font-hand text-2xl text-golden">why this team</p>
                <div className="mt-4 space-y-4">
                  {result.breakdown.map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-sm"><span>{b.label}</span><span>{Math.round(b.value * 100)}%</span></div>
                      <div className="mt-1 h-2.5 rounded-full bg-white/15"><div className="h-2.5 rounded-full" style={{ width: `${Math.round(b.value * 100)}%`, background: b.color }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              <ul className="card space-y-2 p-5 text-sm leading-relaxed">
                {result.reasons.map((r) => <li key={r}>• {r}</li>)}
              </ul>
            </div>
          </div>

          {result.isDemo && <p className="mt-6 text-sm text-muted">Demo data: these are example students, not real people.</p>}
          <button type="button" className="btn btn-line mt-6" onClick={() => { setStep('idea'); setResult(null); }}>Start over</button>
        </section>
      )}
    </main>
  );
}
