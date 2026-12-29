import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { demoTeam, fromApi, healthLabel } from '../../lib/match';

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

const opt = (ids: string[], score: number, level: string, differs: string[] = []) => ({
  members: [{ role: 'Frontend', student_id: ids[0] }, { role: 'Backend', student_id: ids[1] }],
  score, breakdown: { skill_cover: 1 }, reasons: ['ok'],
  risk: { score: level === 'low' ? 0.1 : 0.7, level, reasons: level === 'low' ? [] : ['Few shared free slots.'] },
  chemistry: [{ a: { role: 'Frontend' }, b: { role: 'Backend' }, shared_slots: 7, style_match: 0.84, label: 'strong' as const, summary: 'Frontend and Backend share 7 free slots a week; work styles 84% alike.' }],
  differs_in: differs,
});

describe('three options, health and chemistry', () => {
  beforeEach(() => sessionStorage.setItem('peerly_intro_seen', 'true'));

  it('maps risk levels to plain health words', () => {
    expect(healthLabel('low')).toBe('Healthy');
    expect(healthLabel('medium')).toBe('Watch');
    expect(healthLabel('high')).toBe('At risk');
    expect(healthLabel(undefined)).toBe('Healthy');
  });

  it('fromApi keeps all options and mirrors option 1 at the top level', () => {
    const r = fromApi({ ...opt(['s0001', 's0002'], 0.9, 'low'), options: [opt(['s0001', 's0002'], 0.9, 'low'), opt(['s0001', 's0003'], 0.88, 'high', ['Backend'])], data_is_synthetic: true });
    expect(r.options).toHaveLength(2);
    expect(r.score).toBe(0.9);
    expect(r.options[1].differsIn).toEqual(['Backend']);
    expect(r.options[0].chemistry[0].sharedSlots).toBe(7);
  });

  it('an older server answer without options still shows as one option', () => {
    expect(fromApi({ ...opt(['s0001', 's0002'], 0.9, 'low') }).options).toHaveLength(1);
  });

  it('the offline demo gives three options', () => {
    const t = demoTeam(['Frontend', 'Backend', 'Designer']);
    expect(t.options).toHaveLength(3);
    expect(t.options[1].differsIn.length).toBeGreaterThan(0);
  });

  it('shows 3 option cards, and choosing one changes the health card and details', async () => {
    const user = userEvent.setup();
    renderAt('/team-builder');
    await user.type(screen.getByLabelText(/your project idea/i), 'A study planner web app');
    await user.click(screen.getByRole('button', { name: /suggest roles/i }));
    await user.click(await screen.findByRole('button', { name: /find my team/i }));

    const group = await screen.findByRole('group', { name: /team options/i });
    const cards = within(group).getAllByRole('button');
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('health')).toHaveTextContent(/healthy/i);
    expect(screen.getByTestId('chemistry').children.length).toBeGreaterThan(0);

    await user.click(cards[2]);                                  // the demo's third option is "Watch"
    expect(cards[2]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('selected-option')).toHaveTextContent(/option 3/i);
    expect(screen.getByTestId('health')).toHaveTextContent(/watch/i);
  });
});
