import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { setToken } from '../../lib/api';

type Json = Record<string, unknown>;
let calls: { key: string; body: Json | null }[] = [];

const member = (handle: string, role: string, owner = false) => ({
  handle, role, is_owner: owner, style: { planning: 0.6, pace: 0.5, communication: 0.7, initiative: 0.4 },
  top_skills: ['react'], free_slots: 9,
});
const baseRoom = () => ({
  id: 't1', idea: 'A study planner web app', created_at: '2026-12-30T10:00:00Z', owner: 'sim0001', you: 'sim0001',
  members: [member('sim0001', 'Frontend', true), member('sim0002', 'Backend'), member('sim0003', 'Designer')],
  roles: [] as Json[], tasks: [] as Json[],
  style_summary: [{ trait: 'planning', mean: 0.6, spread: 0.2, note: 'similar' }, { trait: 'pace', mean: 0.5, spread: 0.7, note: 'very different' }],
  health: { score: 0.2, level: 'low', reasons: [] },
  chemistry: [{ a: { role: 'Frontend' }, b: { role: 'Backend' }, shared_slots: 8, style_match: 0.8, label: 'strong', summary: 'Frontend and Backend share 8 free slots a week; work styles 80% alike.' }],
});

function mockServer() {
  calls = [];
  const room = baseRoom();
  const ME = { id: 'u', handle: 'sim0001', branch: 'CSE', year: 1, consented_at: '2026-12-30T10:00:00Z' };
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname;
    const method = init.method ?? 'GET';
    const body = init.body ? (JSON.parse(init.body as string) as Json) : null;
    calls.push({ key: `${method} ${path}`, body });
    const send = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
    if (path === '/auth/request-code') return send({ status: 'ok' });
    if (path === '/auth/verify-code') return send({ access_token: 'tok' });
    if (path === '/me') return send(ME);
    if (path === '/roles') return send({ roles: ['Frontend', 'Backend', 'Designer'], source: 'keyword rules' });
    if (path === '/match') {
      const opt = (n: number) => ({
        members: [{ role: 'Frontend', student_id: 'sim0001' }, { role: 'Backend', student_id: `sim000${n + 1}` }],
        score: 0.9 - n * 0.01, breakdown: { skill_cover: 1 }, reasons: ['ok'], risk: { score: 0.1, level: 'low', reasons: [] },
        chemistry: [], differs_in: [], option_token: `offer-${n}`,
      });
      return send({ ...opt(0), options: [opt(0), opt(1), opt(2)], data_is_synthetic: true });
    }
    if (path === '/teams' && method === 'POST') return send(room);
    if (path === '/teams' && method === 'GET') return send({ teams: [{ id: 't1', idea: room.idea, created_at: room.created_at, members: 3, open_tasks: room.tasks.length }] });
    if (path === '/teams/missing') return send({ detail: 'Team not found.' }, 404);
    if (path === '/teams/t1' && method === 'GET') return send(room);
    if (path === '/teams/t1/members/me') return send({ status: 'you left the team' });
    if (path === '/teams/t1/tasks' && method === 'POST') {
      room.tasks.push({ id: `k${room.tasks.length}`, title: body?.title, status: 'todo', assignee: body?.assignee ?? null, created_by: 'sim0001', created_at: 'now', done_at: null });
      return send(room);
    }
    const task = path.match(/^\/teams\/t1\/tasks\/(k\d+)$/);
    if (task && method === 'PATCH') {
      const t = room.tasks.find((x) => x.id === task[1])!;
      if (body?.status) t.status = body.status;
      return send(room);
    }
    if (task && method === 'DELETE') { room.tasks = room.tasks.filter((x) => x.id !== task[1]); return send(room); }
    if (path === '/teams/t1/roles' && method === 'POST') {
      room.roles.push({ id: 'r1', name: body?.name, assignee: body?.assignee ?? null });
      return send(room);
    }
    return send({ detail: 'nope' }, 404);
  }));
}

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

async function loginAs(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/college email/i), 'sim0001@students.peerly-sim.example');
  await user.click(screen.getByRole('button', { name: /send me a code/i }));
  await user.type(await screen.findByLabelText(/6-digit code/i), '123456');
  await user.click(screen.getByLabelText(/i have read this/i));
  await user.click(screen.getByRole('button', { name: /log in/i }));
}

describe('team room', () => {
  beforeEach(() => {
    sessionStorage.setItem('peerly_intro_seen', 'true');
    vi.stubEnv('VITE_API_BASE_URL', 'http://api.test');
    setToken(null);
    mockServer();
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); setToken(null); });

  it('choosing an option sends only the signed offer and opens the room with style, health and chemistry', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await loginAs(user);
    await user.type(await screen.findByLabelText(/your project idea/i), 'A study planner web app');
    await user.click(screen.getByRole('button', { name: /suggest roles/i }));
    await user.click(await screen.findByRole('button', { name: /find my team/i }));
    const group = await screen.findByRole('group', { name: /team options/i });
    await user.click(within(group).getAllByRole('button')[1]);
    await user.click(screen.getByRole('button', { name: /choose option 2/i }));

    expect(await screen.findByRole('heading', { level: 1, name: /study planner web app/i })).toBeInTheDocument();
    const create = calls.find((c) => c.key === 'POST /teams')!;
    expect(create.body).toEqual({ option_token: 'offer-1' });              // never a member list
    expect(screen.getAllByTestId('member')).toHaveLength(3);
    expect(screen.getByText(/\(you\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('style-summary')).toHaveTextContent(/very different/i);
    expect(screen.getByTestId('health')).toHaveTextContent(/healthy/i);
    expect(screen.getByTestId('chemistry')).toHaveTextContent(/share 8 free slots/i);
  });

  it('adds a task, moves it across the board, and deletes it', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await loginAs(user);
    await screen.findByRole('heading', { name: /what do you want to build/i });
    await user.click(screen.getByRole('link', { name: /my teams/i }));
    await user.click(await screen.findByRole('link', { name: /study planner web app/i }));
    await screen.findByRole('heading', { name: /task board/i });

    await user.type(screen.getByLabelText(/^new task$/i), 'Draw wireframes');
    await user.click(screen.getByRole('button', { name: /add task/i }));
    const todo = await screen.findByTestId('col-todo');
    expect(within(todo).getByText('Draw wireframes')).toBeInTheDocument();

    await user.click(within(todo).getByRole('button', { name: /move draw wireframes to doing/i }));
    expect(await within(screen.getByTestId('col-doing')).findByText('Draw wireframes')).toBeInTheDocument();
    expect(calls.some((c) => c.key === 'PATCH /teams/t1/tasks/k0' && c.body?.status === 'doing')).toBe(true);

    await user.click(within(screen.getByTestId('col-doing')).getByRole('button', { name: /delete task draw wireframes/i }));
    expect(screen.queryByText('Draw wireframes')).not.toBeInTheDocument();
  });

  it('adds a hand-made team role', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await loginAs(user);
    await screen.findByRole('heading', { name: /what do you want to build/i });
    await user.click(screen.getByRole('link', { name: /my teams/i }));
    await user.click(await screen.findByRole('link', { name: /study planner web app/i }));
    await user.type(await screen.findByLabelText(/new team role/i), 'Presenter');
    await user.click(screen.getByRole('button', { name: /add role/i }));
    expect(await screen.findByText('Presenter')).toBeInTheDocument();
    expect(calls.find((c) => c.key === 'POST /teams/t1/roles')!.body).toMatchObject({ name: 'Presenter' });
  });

  it('shows a friendly page for a team you are not in (after logging in)', async () => {
    const user = userEvent.setup();
    renderAt('/teams/missing');                    // not logged in yet: sent to login, then back here
    await loginAs(user);
    expect(await screen.findByRole('heading', { name: /team not found/i })).toBeInTheDocument();
    expect(screen.getByText(/does not exist, or you are not in it/i)).toBeInTheDocument();
  });

  it('leaving a team asks twice and goes back to My teams', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await loginAs(user);
    await screen.findByRole('heading', { name: /what do you want to build/i });
    await user.click(screen.getByRole('link', { name: /my teams/i }));
    await user.click(await screen.findByRole('link', { name: /study planner web app/i }));
    await user.click(await screen.findByRole('button', { name: /leave this team/i }));
    expect(calls.some((c) => c.key === 'DELETE /teams/t1/members/me')).toBe(false);
    await user.click(screen.getByRole('button', { name: /yes, leave the team/i }));
    expect(await screen.findByRole('heading', { name: /your team rooms/i })).toBeInTheDocument();
    expect(calls.some((c) => c.key === 'DELETE /teams/t1/members/me')).toBe(true);
  });
});
