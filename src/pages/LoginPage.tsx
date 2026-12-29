import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';

type Step = 'email' | 'code';

export function LoginPage() {
  const { apiOn, me, requestCode, verifyCode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/team-builder';

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [demoCode, setDemoCode] = useState<string | undefined>();

  if (!apiOn) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 sm:px-10">
        <h1 className="text-4xl font-bold tracking-tight">Offline <span className="hl">demo</span></h1>
        <p className="card mt-6 p-5 text-soft">
          No Peerly server is connected, so there is nothing to log in to. The Team Builder shows example students.
        </p>
        <Link to="/team-builder" className="btn btn-primary mt-6">Open the Team Builder</Link>
      </div>
    );
  }
  if (me) return <Navigate to={from} replace />;

  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setDemoCode(await requestCode(email));
      setStep('code');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await verifyCode(email, code, consent);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-6 pb-20 pt-10 sm:px-10">
      <p className="eyebrow">Log in</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Find your <span className="hl">people</span></h1>

      <p className="note mt-6 text-sm leading-relaxed">
        <strong>Simulation:</strong> the students here are fictional. Peerly verifies who you are with a one-time code
        sent to your college email. <strong>We never ask for your ERP password.</strong>
      </p>

      {step === 'email' && (
        <form onSubmit={send} className="mt-8">
          <label htmlFor="email" className="block font-semibold">College email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="card mt-2 w-full p-4 text-lg text-fg placeholder:text-dim"
            placeholder="sim0001@students.peerly-sim.example"
          />
          <p className="mt-2 text-sm text-dim">Demo students: sim0001 to sim0100 at students.peerly-sim.example</p>
          {error && <p role="alert" className="mt-4 rounded-2xl border border-line bg-surface p-4 text-brand-light">{error}</p>}
          <button type="submit" className="btn btn-primary mt-6" disabled={busy || email.trim().length < 3}>
            {busy ? 'Sending…' : 'Send me a code →'}
          </button>
        </form>
      )}

      {step === 'code' && (
        <form onSubmit={verify} className="mt-8">
          <p className="text-soft">If that email belongs to a student, a code was sent.</p>
          {demoCode ? (
            <p className="note mt-4" data-testid="demo-code">
              <strong>Simulation only:</strong> this is a demo with fictional students, so the code is shown here. Your code is{' '}
              <span className="font-mono text-xl font-bold tracking-widest">{demoCode}</span>. In a real pilot it goes to your own college inbox and is never shown on screen.
            </p>
          ) : (
            <p className="mt-2 text-sm text-dim">In the local simulation the server prints the code in its terminal.</p>
          )}
          <label htmlFor="code" className="mt-6 block font-semibold">6-digit code</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={12}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="card mt-2 w-full p-4 font-mono text-2xl tracking-[0.3em] text-fg"
          />

          <fieldset className="card mt-6 p-5">
            <legend className="px-2 font-semibold">Consent (first time only)</legend>
            <p className="text-sm leading-relaxed text-soft">
              Peerly stores a salted hash of your roll number, your branch and year, and the skills, free time and work
              style you enter. It does not store your email or any ERP data and never sees an ERP password. It is used only
              for this project, results are reported without names, and you can delete everything any time from your account page.
            </p>
            <label className="mt-4 flex items-start gap-3">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5" />
              <span>I have read this and agree to take part.</span>
            </label>
          </fieldset>

          {error && <p role="alert" className="mt-4 rounded-2xl border border-line bg-surface p-4 text-brand-light">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-line" onClick={() => { setStep('email'); setCode(''); setError(''); }}>← Use another email</button>
            <button type="submit" className="btn btn-primary" disabled={busy || code.trim().length < 4}>
              {busy ? 'Checking…' : 'Log in →'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
