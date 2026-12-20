import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

describe('pilot and results pages', () => {
  beforeEach(() => sessionStorage.setItem('peerly_intro_seen', 'true'));

  it('pilot page is labelled as a simulation and promises no ERP password', () => {
    renderAt('/pilot');
    expect(screen.getByRole('heading', { level: 1, name: /pilot/i })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/simulat.*fictional/i);
    expect(screen.getByText(/never: asks for an erp password/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see the results/i })).toHaveAttribute('href', '/results');
  });

  it('results page says synthetic and shows Peerly full beating the baselines', () => {
    renderAt('/results');
    expect(screen.getByText(/synthetic \(made-up\) students/i)).toBeInTheDocument();
    const row = screen.getByRole('row', { name: /peerly \(full\)/i });
    expect(within(row).getByText('0.825')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /random/i })).toHaveTextContent('0.043');
    expect(screen.getByText(/no public dataset/i)).toBeInTheDocument();
  });

  it('nav links reach both pages', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Pilot' })).toHaveAttribute('href', '/pilot');
    expect(screen.getByRole('link', { name: 'Results' })).toHaveAttribute('href', '/results');
  });
});
