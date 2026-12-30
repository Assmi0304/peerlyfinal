import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChemistryList, HealthCard } from '../components/TeamParts';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import {
  addRole, addTask, assignRole, changeTask, getRoom, leaveTeam, removeRole, removeTask,
  STATUSES, STATUS_LABEL, type Room, type RoomMember, type Task, type TaskStatus,
} from '../lib/teams';

const TRAITS: Record<string, string> = { planning: 'Planning', pace: 'Pace', communication: 'Communication', initiative: 'Initiative' };

export function TeamRoomPage() {
  const { teamId = '' } = useParams();
  const navigate = useNavigate();
  const { expire } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState('');
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const fail = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) {
      expire();
      navigate('/login', { replace: true, state: { from: `/teams/${teamId}` } });
    } else if (e instanceof ApiError && e.status === 404) setMissing(true);
    else setError(e instanceof Error ? e.message : 'Something went wrong.');
  }, [expire, navigate, teamId]);

  useEffect(() => {
    getRoom(teamId).then(setRoom).catch(fail);
  }, [teamId, fail]);

  async function run(action: () => Promise<Room>) {
    setBusy(true);
    setError('');
    try {
      setRoom(await action());
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function leave() {
    try {
      await leaveTeam(teamId);
      navigate('/teams', { replace: true });
    } catch (e) {
      fail(e);
    }
  }

  if (missing) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 sm:px-10">
        <h1 className="text-4xl font-bold tracking-tight">Team not found</h1>
        <p className="mt-4 text-soft">This team does not exist, or you are not in it.</p>
        <Link to="/teams" className="btn btn-primary mt-6">My teams</Link>
      </div>
    );
  }
  if (!room) return <div className="mx-auto max-w-xl px-6 py-16 sm:px-10 text-soft">{error ? <p role="alert">{error}</p> : 'Loading the room…'}</div>;

  const nameOf = (handle: string | null) => room.members.find((m) => m.handle === handle)?.name ?? '';

  return (
    <div className="mx-auto max-w-6xl px-6 pb-20 pt-8 sm:px-10">
      <div className="mb-3 flex flex-wrap items-center gap-1">
        <Link to="/teams" className="rounded-lg px-3 py-2 text-xs font-medium text-soft transition-colors hover:text-fg">← My teams</Link>
      </div>
      <p className="eyebrow">Team room</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{room.idea}</h1>
      {error && <p role="alert" className="mt-4 rounded-2xl border border-line bg-surface p-4 text-brand-light">{error}</p>}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <MembersCard room={room} />
          <RolesCard room={room} busy={busy} run={run} nameOf={nameOf} />
        </div>
        <div className="space-y-6">
          <HealthCard risk={room.health} />
          <div className="card p-5">
            <p className="eyebrow">Chemistry check</p>
            <ChemistryList pairs={room.chemistry} />
          </div>
        </div>
      </div>

      <TaskBoard room={room} busy={busy} run={run} nameOf={nameOf} />

      <div className="mt-10">
        {!confirmLeave ? (
          <button type="button" className="btn btn-line" onClick={() => setConfirmLeave(true)}>Leave this team…</button>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={leave}>Yes, leave the team</button>
            <button type="button" className="btn btn-line" onClick={() => setConfirmLeave(false)}>Cancel</button>
          </div>
        )}
      </div>
      <p className="mt-6 text-sm text-soft">Simulation: teammates are fictional students.</p>
    </div>
  );
}

function MembersCard({ room }: { room: Room }) {
  return (
    <section className="card panel-main p-6" aria-labelledby="mem-h">
      <h2 id="mem-h" className="text-2xl font-bold">Members and working style</h2>
      <ul className="mt-5 space-y-4">
        {room.members.map((m: RoomMember) => (
          <li key={m.handle} className="member-row rounded-2xl p-4" data-testid="member">
            <div className="flex items-center gap-4">
              <span className={`avatar tone-${m.tone} flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold`}>{m.initials}</span>
              <div>
                <p className="font-semibold">{m.name}{m.handle === room.you && <span className="ml-2 text-sm text-soft">(you)</span>}{m.isOwner && <span className="chip ml-2 !py-0.5 !text-xs">owner</span>}</p>
                <p className="text-sm text-soft">{m.role} · {m.freeSlots} free slots a week</p>
              </div>
            </div>
            <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {Object.entries(TRAITS).map(([key, label]) => (
                <div key={key}>
                  <div className="flex justify-between text-xs"><span>{label}</span><span>{Math.round((m.style[key] ?? 0) * 100)}%</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-track"><div className="h-1.5 rounded-full fill-0" style={{ width: `${Math.round((m.style[key] ?? 0) * 100)}%` }} /></div>
                </div>
              ))}
            </div>
            {m.topSkills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">{m.topSkills.map((k) => <span key={k} className="chip !py-0.5 !text-xs">{k.replace('_', ' ')}</span>)}</div>
            )}
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-lg font-bold">How alike is the team?</h3>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2" data-testid="style-summary">
        {room.styleSummary.map((s) => (
          <li key={s.trait} className="rounded-2xl border border-line p-3 text-sm">
            <span className="font-semibold">{TRAITS[s.trait] ?? s.trait}</span>
            <span className="text-soft"> · {s.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Run = (action: () => Promise<Room>) => Promise<void>;

function AssigneeSelect({ room, value, label, onChange, disabled }: {
  room: Room; value: string | null; label: string; onChange: (handle: string | null) => void; disabled: boolean;
}) {
  return (
    <select aria-label={label} value={value ?? ''} disabled={disabled} onChange={(e) => onChange(e.target.value || null)}
      className="card px-3 py-2 text-sm text-fg">
      <option value="">Nobody</option>
      {room.members.map((m) => <option key={m.handle} value={m.handle}>{m.name}</option>)}
    </select>
  );
}

function RolesCard({ room, busy, run }: { room: Room; busy: boolean; run: Run; nameOf: (h: string | null) => string }) {
  const [name, setName] = useState('');
  const [who, setWho] = useState<string | null>(null);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    void run(() => addRole(room.id, name.trim(), who)).then(() => setName(''));
  }
  return (
    <section className="card p-6" aria-labelledby="roles-h">
      <h2 id="roles-h" className="text-xl font-bold">Team roles</h2>
      <p className="mt-1 text-sm text-soft">Add your own roles, like Presenter or Tester, and give each to a teammate.</p>
      <ul className="mt-4 space-y-2">
        {room.roles.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-3">
            <span className="font-semibold">{r.name}</span>
            <AssigneeSelect room={room} value={r.assignee} label={`Who has ${r.name}`} disabled={busy}
              onChange={(h) => void run(() => assignRole(room.id, r.id, h))} />
            <button type="button" className="ml-auto text-sm text-soft hover:text-fg" onClick={() => void run(() => removeRole(room.id, r.id))}
              aria-label={`Remove role ${r.name}`}>Remove</button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="new-role" className="sr-only">New team role</label>
        <input id="new-role" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="New role, e.g. Presenter"
          className="card min-w-0 flex-1 px-4 py-2 text-fg placeholder:text-dim" />
        <AssigneeSelect room={room} value={who} label="Give the new role to" disabled={busy} onChange={setWho} />
        <button type="submit" className="btn btn-primary" disabled={busy || !name.trim()}>Add role</button>
      </form>
    </section>
  );
}

function TaskBoard({ room, busy, run, nameOf }: { room: Room; busy: boolean; run: Run; nameOf: (h: string | null) => string }) {
  const [title, setTitle] = useState('');
  const [who, setWho] = useState<string | null>(null);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    void run(() => addTask(room.id, title.trim(), who)).then(() => setTitle(''));
  }
  const move = (t: Task, to: TaskStatus) => void run(() => changeTask(room.id, t.id, { status: to }));
  return (
    <section className="mt-10" aria-labelledby="board-h">
      <h2 id="board-h" className="text-2xl font-bold">Task board</h2>
      <form onSubmit={submit} className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="new-task" className="sr-only">New task</label>
        <input id="new-task" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task…"
          className="card min-w-0 flex-1 px-4 py-2 text-fg placeholder:text-dim" />
        <AssigneeSelect room={room} value={who} label="Give the new task to" disabled={busy} onChange={setWho} />
        <button type="submit" className="btn btn-primary" disabled={busy || !title.trim()}>Add task</button>
      </form>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {STATUSES.map((status, col) => (
          <div key={status} className="card p-4" data-testid={`col-${status}`}>
            <h3 className="font-bold">{STATUS_LABEL[status]} <span className="text-sm font-normal text-soft">({room.tasks.filter((t) => t.status === status).length})</span></h3>
            <ul className="mt-3 space-y-3">
              {room.tasks.filter((t) => t.status === status).map((t) => (
                <li key={t.id} className="rounded-2xl border border-line p-3">
                  <p className="font-medium">{t.title}</p>
                  <p className="mt-1 text-xs text-soft">{t.assignee ? nameOf(t.assignee) : 'Nobody yet'}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {col > 0 && <button type="button" disabled={busy} className="text-sm text-soft hover:text-fg" aria-label={`Move ${t.title} to ${STATUS_LABEL[STATUSES[col - 1]]}`} onClick={() => move(t, STATUSES[col - 1])}>←</button>}
                    {col < 2 && <button type="button" disabled={busy} className="text-sm text-soft hover:text-fg" aria-label={`Move ${t.title} to ${STATUS_LABEL[STATUSES[col + 1]]}`} onClick={() => move(t, STATUSES[col + 1])}>→</button>}
                    <AssigneeSelect room={room} value={t.assignee} label={`Who does ${t.title}`} disabled={busy}
                      onChange={(h) => void run(() => changeTask(room.id, t.id, h ? { assignee: h } : { clear_assignee: true }))} />
                    <button type="button" disabled={busy} className="ml-auto text-sm text-soft hover:text-fg" aria-label={`Delete task ${t.title}`} onClick={() => void run(() => removeTask(room.id, t.id))}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
