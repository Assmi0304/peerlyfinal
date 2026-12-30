import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { listTeams, type TeamSummary } from '../lib/teams';

export function TeamsPage() {
  const navigate = useNavigate();
  const { expire } = useAuth();
  const [teams, setTeams] = useState<TeamSummary[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listTeams().then(setTeams).catch((e) => {
      if (e instanceof ApiError && e.status === 401) {
        expire();
        navigate('/login', { replace: true, state: { from: '/teams' } });
      } else setError(e instanceof Error ? e.message : 'Something went wrong.');
    });
  }, [expire, navigate]);

  return (
    <div className="mx-auto max-w-3xl px-6 pb-20 pt-10 sm:px-10">
      <p className="eyebrow">My teams</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Your <span className="hl">team rooms</span></h1>
      {error && <p role="alert" className="mt-6 text-brand-light">{error}</p>}
      {teams === null && !error && <p className="mt-6 text-soft">Loading…</p>}
      {teams?.length === 0 && (
        <div className="card mt-8 p-6">
          <p className="text-soft">You are not in a team yet. Describe a project and choose an option to open a room.</p>
          <Link to="/team-builder" className="btn btn-primary mt-4">Build my team</Link>
        </div>
      )}
      <ul className="mt-8 space-y-3">
        {teams?.map((t) => (
          <li key={t.id}>
            <Link to={`/teams/${t.id}`} className="card block p-5 hover:border-brand">
              <p className="text-lg font-bold">{t.idea}</p>
              <p className="mt-1 text-sm text-soft">{t.members} people · {t.openTasks} open task{t.openTasks === 1 ? '' : 's'}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
