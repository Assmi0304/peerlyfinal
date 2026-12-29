import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { setToken } from '../../lib/api';

type Handler = (init: RequestInit) => { status?: number; body: unknown };
let calls: { path: string; init: RequestInit }[] = [];

function mockServer(routes: Record<string, Handler>) {
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname;
    calls.push({ path: `${init.method ?? 'GET'} ${path}`, init });
    const h = routes[`${init.method ?? 'GET'} ${path}`];
    const r = h ? h(init) : { status: 404, body: { detail: 'nope' } };
    return { ok: (r.status ?? 200) < 400, status: r.status ?? 200, json: async () => r.body } as Response;
  }));
}

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

const ME = { id: 'abc', branch: 'CSE', year: 3, consented_at: '2026-12-20T10:00:00Z' };
const MATCH = {
  members: [{ role: 'Frontend', student_id: 'sim0001' }, { role: 'Backend', student_id: 'sim0002' }],
  score: 0.8, breakdown: { skill_cover: 1 }, reasons: ['ok'],
  risk: { score: 0.62, level: 'high', reasons: ['Few shared free slots.'] }, data_is_synthetic: true,
};

async function login(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/college email/i), 'sim0001@students.peerly-sim.example');
  await user.click(screen.getByRole('button', { name: /send me a code/i }));
  await user.type(await screen.findByLabelText(/6-digit code/i), '123456');
  await user.click(screen.getByLabelText(/i have read this/i));
  await user.click(screen.getByRole('button', { name: /log in/i }));
}

describe('login and server mode', () => {
  beforeEach(() => {
    sessionStorage.setItem('peerly_intro_seen', 'true');
    vi.stubEnv('VITE_API_BASE_URL', 'http://api.test');
    setToken(null);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    setToken(null);
  });

  it('sends a visitor who is not logged in to the login page', () => {
    mockServer({});
    renderAt('/team-builder');
    expect(screen.getByRole('heading', { name: /find your people/i })).toBeInTheDocument();
    expect(screen.getByText(/simulation:/i)).toBeInTheDocument();
  });

  it('logs in, keeps the token out of browser storage, and matches with the token and risk', async () => {
    const user = userEvent.setup();
    mockServer({
      'POST /auth/request-code': () => ({ body: { ok: true } }),
      'POST /auth/verify-code': () => ({ body: { access_token: 'tok123' } }),
      'GET /me': () => ({ body: ME }),
      'POST /roles': () => ({ body: { roles: ['Frontend', 'Backend'], source: 'keyword rules' } }),
      'POST /match': () => ({ body: MATCH }),
    });
    renderAt('/login');
    await login(user);
    expect(await screen.findByRole('heading', { name: /what do you want to build/i })).toBeInTheDocument();

    const verify = calls.find((c) => c.path === 'POST /auth/verify-code')!;
    expect(JSON.parse(verify.init.body as string)).toMatchObject({ code: '123456', consent: true });
    expect(JSON.stringify(localStorage)).not.toContain('tok123');
    expect(JSON.stringify(sessionStorage)).not.toContain('tok123');

    await user.type(screen.getByLabelText(/your project idea/i), 'A study planner web app');
    await user.click(screen.getByRole('button', { name: /suggest roles/i }));
    expect(await screen.findByText(/using keyword rules/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /find my team/i }));
    expect(await screen.findByTestId('health')).toHaveTextContent(/at risk/i);
    expect(screen.getByText(/few shared free slots/i)).toBeInTheDocument();

    const match = calls.find((c) => c.path === 'POST /match')!;
    expect((match.init.headers as Record<string, string>).Authorization).toBe('Bearer tok123');
  });

  it('shows the code in a marked simulation box when the demo server sends it', async () => {
    const user = userEvent.setup();
    mockServer({ 'POST /auth/request-code': () => ({ body: { status: 'ok', demo_code: '482913' } }) });
    renderAt('/login');
    await user.type(screen.getByLabelText(/college email/i), 'sim0001@students.peerly-sim.example');
    await user.click(screen.getByRole('button', { name: /send me a code/i }));
    const box = await screen.findByTestId('demo-code');
    expect(box).toHaveTextContent(/simulation only/i);
    expect(box).toHaveTextContent('482913');
  });

  it('shows the server message for a wrong code and stays on the code step', async () => {
    const user = userEvent.setup();
    mockServer({
      'POST /auth/request-code': () => ({ body: { ok: true } }),
      'POST /auth/verify-code': () => ({ status: 400, body: { detail: 'That code is not right.' } }),
    });
    renderAt('/login');
    await login(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(/not right/i);
    expect(screen.getByLabelText(/6-digit code/i)).toBeInTheDocument();
  });

  it('goes back to login when the server says 401 during matching', async () => {
    const user = userEvent.setup();
    mockServer({
      'POST /auth/request-code': () => ({ body: { ok: true } }),
      'POST /auth/verify-code': () => ({ body: { access_token: 't' } }),
      'GET /me': () => ({ body: ME }),
      'POST /roles': () => ({ body: { roles: ['Frontend', 'Backend'], source: 'keyword rules' } }),
      'POST /match': () => ({ status: 401, body: { detail: 'expired' } }),
    });
    renderAt('/login');
    await login(user);
    await user.type(await screen.findByLabelText(/your project idea/i), 'A study planner web app');
    await user.click(screen.getByRole('button', { name: /suggest roles/i }));
    await user.click(await screen.findByRole('button', { name: /find my team/i }));
    expect(await screen.findByLabelText(/college email/i)).toBeInTheDocument();
  });

  it('deletes the account after a confirmation and returns home', async () => {
    const user = userEvent.setup();
    mockServer({
      'POST /auth/request-code': () => ({ body: { ok: true } }),
      'POST /auth/verify-code': () => ({ body: { access_token: 't' } }),
      'GET /me': () => ({ body: ME }),
      'DELETE /me': () => ({ body: { deleted: true } }),
    });
    renderAt('/login');
    await login(user);
    await user.click(await screen.findByRole('link', { name: /account/i }));
    expect(screen.getByText('CSE')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /delete my data/i }));
    expect(calls.some((c) => c.path === 'DELETE /me')).toBe(false);
    await user.click(screen.getByRole('button', { name: /yes, delete everything/i }));
    expect(await screen.findByRole('heading', { level: 1, name: /find your people/i })).toBeInTheDocument();
    expect(calls.some((c) => c.path === 'DELETE /me')).toBe(true);
    expect(screen.getByRole('link', { name: /log in/i })).toBeInTheDocument();
  });
});
