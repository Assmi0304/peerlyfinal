import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';

export function AccountPage() {
  const { me, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onLogout() {
    await logout();
    navigate('/', { replace: true });
  }

  async function onDelete() {
    setBusy(true);
    setError('');
    try {
      await deleteAccount();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-6 pb-20 pt-10 sm:px-10">
      <p className="eyebrow">Account</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Your <span className="hl">account</span></h1>

      {me ? (
        <dl className="card mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 p-6">
          <dt className="text-soft">Branch</dt><dd className="font-semibold">{me.branch}</dd>
          <dt className="text-soft">Year</dt><dd className="font-semibold">{me.year}</dd>
          <dt className="text-soft">Consent given</dt><dd className="font-semibold">{new Date(me.consented_at).toLocaleDateString()}</dd>
        </dl>
      ) : (
        <p className="card mt-8 p-6 text-soft">No server is connected, so there is no account in the offline demo.</p>
      )}

      {me && (
        <>
          <button type="button" className="btn btn-line mt-6" onClick={onLogout}>Log out</button>

          <section className="card mt-10 p-6" aria-labelledby="del-h">
            <h2 id="del-h" className="text-xl font-bold">Delete my data</h2>
            <p className="mt-2 text-soft">This removes your account and everything stored about you. It cannot be undone.</p>
            {error && <p role="alert" className="mt-4 text-brand-light">{error}</p>}
            {!confirming ? (
              <button type="button" className="btn btn-line mt-4" onClick={() => setConfirming(true)}>Delete my data…</button>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="btn btn-primary" disabled={busy} onClick={onDelete}>
                  {busy ? 'Deleting…' : 'Yes, delete everything'}
                </button>
                <button type="button" className="btn btn-line" disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
