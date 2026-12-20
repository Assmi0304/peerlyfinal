import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../lib/auth';
import { AuthRequiredError, fetchRoles, findTeam, ROLE_OPTIONS, type TeamResult } from '../lib/match';

type Step = 'idea' | 'roles' | 'result';

const EXAMPLES = [
  'A study planner web app that builds a weekly schedule from exam dates',
  'A chatbot that summarises lecture notes',
  'A campus lost-and-found mobile app',
];

export function TeamBuilderPage() {
  const navigate = useNavigate();
  const { expire } = useAuth();
  const [roleSource, setRoleSource] = useState('');
  const [step, setStep] = useState<Step>('idea');
  const [idea, setIdea] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [result, setResult] = useState<TeamResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const ideaOk = idea.trim().length >= 3;
  const rolesOk = roles.length >= 2 && roles.length <= 6;

  function sessionOver() {
    expire();
    navigate('/login', { replace: true, state: { from: '/team-builder' } });
  }

  async function toRoles() {
    setLoading(true);
    setError('');
    try {
      const found = await fetchRoles(idea.trim());
      setRoles(found.roles);
      setRoleSource(found.source);
      setStep('roles');
    } catch (e) {
      if (e instanceof AuthRequiredError) sessionOver();
      else setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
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
      if (e instanceof AuthRequiredError) sessionOver();
      else setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const stepNumber = step === 'idea' ? 1 : step === 'roles' ? 2 : 3;

  return (
    <div className="mx-auto max-w-5xl px-6 pb-20 pt-8 sm:px-10">
      <div className="mb-3 flex flex-wrap items-center gap-1">
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-xs font-medium text-soft transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
          disabled={step === 'idea'}
          onClick={() => setStep(step === 'result' ? 'roles' : 'idea')}
        >
          ← {step === 'result' ? 'Back to roles' : 'Back'}
        </button>
        <Link to="/" className="rounded-lg px-3 py-2 text-xs font-medium text-soft transition-colors hover:text-fg">Return home</Link>
      </div>
      <p className="eyebrow">Step {stepNumber} of 3</p>

      {step === 'idea' && (
        <section aria-labelledby="idea-h">
          <h1 id="idea-h" className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">What do you want to <span className="hl">build?</span></h1>
          <label htmlFor="idea" className="mt-8 block font-semibold">Your project idea</label>
          <textarea
            id="idea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Describe it in a sentence or two…"
            className="card mt-2 w-full resize-none p-5 text-lg text-fg placeholder:text-dim"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button key={ex} type="button" className="chip cursor-pointer text-left hover:border-brand" onClick={() => setIdea(ex)}>{ex}</button>
            ))}
          </div>
          {error && <p role="alert" className="mt-6 rounded-2xl border border-line bg-surface p-4 text-brand-light">{error}</p>}
          <button type="button" className="btn btn-primary mt-8" disabled={!ideaOk || loading} onClick={toRoles}>
            {loading ? 'Thinking…' : 'Suggest roles →'}
          </button>
        </section>
      )}

      {step === 'roles' && (
        <section aria-labelledby="roles-h">
          <h1 id="roles-h" className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Who do you <span className="hl">need?</span></h1>
          <p className="mt-4 max-w-xl text-soft">Pick 2 to 6 roles. We suggested a few from your idea{roleSource ? ` (using ${roleSource})` : ''}.</p>
          <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="Roles">
            {ROLE_OPTIONS.map((role) => {
              const on = roles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleRole(role)}
                  className={`btn ${on ? 'btn-primary' : 'btn-line'}`}
                >
                  {role}
                </button>
              );
            })}
          </div>
          {error && <p role="alert" className="mt-6 rounded-2xl border border-line bg-surface p-4 text-brand-light">{error}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-line" onClick={() => setStep('idea')}>← Back</button>
            <button type="button" className="btn btn-primary" disabled={!rolesOk || loading} onClick={build}>
              {loading ? 'Finding your team…' : 'Find my team →'}
            </button>
          </div>
        </section>
      )}

      {step === 'result' && result && (
        <section aria-labelledby="res-h">
          <h1 id="res-h" className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Your <span className="hl">best team</span></h1>
          <p className="card mt-6 p-4 text-soft"><span className="font-semibold">Idea:</span> {idea}</p>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
            <div className="card panel-main p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">Best match</h2>
                <span className="rounded-full bg-[#10B981]/15 px-4 py-2 font-semibold text-ok">{Math.round(result.score * 100)}% fit</span>
              </div>
              <ul className="mt-6 space-y-3">
                {result.members.map((m) => (
                  <li key={m.role} className="member-row flex items-center gap-4 rounded-2xl p-4">
                    <span className={`avatar tone-${m.tone} flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold`}>{m.initials}</span>
                    <div>
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-sm text-soft">{m.role}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.skills.map((k) => <span key={k} className="chip !py-0.5 !text-xs">{k}</span>)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <div className="card panel-ink p-6">
                <p className="eyebrow">Why this team</p>
                <div className="mt-4 space-y-4">
                  {result.breakdown.map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-sm"><span>{b.label}</span><span>{Math.round(b.value * 100)}%</span></div>
                      <div className="mt-1 h-2 rounded-full bg-track"><div className={`h-2 rounded-full fill-${b.tone}`} style={{ width: `${Math.round(b.value * 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              {result.risk && (
                <div className="card p-5" data-testid="risk">
                  <p className="eyebrow">Risk this team stalls</p>
                  <p className="mt-2 text-xl font-bold capitalize">{result.risk.level} <span className="text-base font-normal text-soft">({Math.round(result.risk.score * 100)}%)</span></p>
                  {result.risk.reasons.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-soft">
                      {result.risk.reasons.map((r) => <li key={r}>• {r}</li>)}
                    </ul>
                  )}
                </div>
              )}
              <ul className="note space-y-2 text-sm leading-relaxed">
                {result.reasons.map((r) => <li key={r}>• {r}</li>)}
              </ul>
            </div>
          </div>

          {result.isDemo && <p className="mt-6 text-sm text-soft">Demo data: these are example students, not real people.</p>}
          <button type="button" className="btn btn-line mt-6" onClick={() => { setStep('idea'); setResult(null); }}>Start over</button>
        </section>
      )}
    </div>
  );
}
