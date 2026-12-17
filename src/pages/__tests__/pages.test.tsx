import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { demoTeam, suggestRoles } from '../../lib/match';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Peerly pages', () => {
  beforeEach(() => {
    sessionStorage.setItem('peerly_intro_seen', 'true');
  });

  it('renders the home hero with a way into the team builder', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: /find your people/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /build my team/i })).toHaveAttribute('href', '/team-builder');
  });

  it('walks idea, roles and result in the team builder', async () => {
    const user = userEvent.setup();
    renderAt('/team-builder');
    expect(screen.getByRole('button', { name: /back/i })).toBeDisabled();
    expect(screen.getByRole('link', { name: /return home/i })).toBeInTheDocument();
    const next = screen.getByRole('button', { name: /suggest roles/i });
    expect(next).toBeDisabled();
    await user.type(screen.getByLabelText(/your project idea/i), 'A study planner web app');
    await user.click(next);
    expect(screen.getByRole('heading', { name: /who do you need/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /find my team/i }));
    expect(await screen.findByRole('heading', { name: /your best team/i })).toBeInTheDocument();
    expect(screen.getByText(/example students/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /back to roles/i }));
    expect(screen.getByRole('heading', { name: /who do you need/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /find my team/i }));
    expect(await screen.findByRole('heading', { name: /your best team/i })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /return home/i }));
    expect(screen.getByRole('heading', { level: 1, name: /find your people/i })).toBeInTheDocument();
  });

  it('lets anyone publish a community post', async () => {
    const user = userEvent.setup();
    renderAt('/community');
    await user.type(screen.getByLabelText(/write a post/i), 'Looking for a designer');
    await user.click(screen.getByRole('button', { name: /^post$/i }));
    expect(screen.getByText('Looking for a designer')).toBeInTheDocument();
  });

  it('shows a friendly page for unknown routes', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});

describe('top bar arrows', () => {
  beforeEach(() => {
    sessionStorage.setItem('peerly_intro_seen', 'true');
  });

  it('start switched off, then go back and forward through visited pages', async () => {
    const user = userEvent.setup();
    renderAt('/');
    const prev = screen.getByRole('button', { name: /previous page/i });
    const next = screen.getByRole('button', { name: /next page/i });
    expect(prev).toBeDisabled();
    expect(next).toBeDisabled();

    await user.click(within(screen.getByRole('navigation', { name: /main/i })).getByRole('link', { name: /^community$/i }));
    expect(screen.getByRole('heading', { level: 1, name: /community board/i })).toBeInTheDocument();
    expect(prev).toBeEnabled();
    expect(next).toBeDisabled();

    await user.click(prev);
    expect(screen.getByRole('heading', { level: 1, name: /find your people/i })).toBeInTheDocument();
  });
});

describe('theme switch', () => {
  it('opens in the cream look, switches to dark and remembers the choice', async () => {
    sessionStorage.setItem('peerly_intro_seen', 'true');
    localStorage.clear();
    const user = userEvent.setup();
    renderAt('/');
    expect(document.documentElement.dataset.theme).toBe('cream');
    await user.click(screen.getByRole('button', { name: /switch to dark look/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('peerly_theme')).toBe('dark');
    await user.click(screen.getByRole('button', { name: /switch to cream look/i }));
    expect(document.documentElement.dataset.theme).toBe('cream');
  });
});

describe('match helpers', () => {
  it('suggests at least two roles', () => {
    expect(suggestRoles('something vague').length).toBeGreaterThanOrEqual(2);
  });
  it('builds a demo team with one member per role', () => {
    const t = demoTeam(['Frontend', 'Backend', 'Designer']);
    expect(t.members.map((m) => m.role)).toEqual(['Frontend', 'Backend', 'Designer']);
    expect(t.isDemo).toBe(true);
  });
});
