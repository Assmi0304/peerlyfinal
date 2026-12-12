import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthProvider } from '../../../context/AuthContext';
import { ToastProvider } from '../../ui/Toast';
import { ProjectIdeaBuilderCard } from '../../dashboard/ProjectIdeaBuilderCard';
import { TeamBuilderPage } from '../../../pages/TeamBuilderPage';
import { teamService } from '../../../services/teamService';

function renderWithProviders(ui: React.ReactElement, initialEntries = ['/team-builder']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/team-builder" element={ui} />
            <Route path="/teams" element={<div>Teams Route Destination</div>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Project-driven Team Builder UI flows', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('validates idea input on ProjectIdeaBuilderCard and submits valid idea', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <ProjectIdeaBuilderCard onNavigate={onNavigate} />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /build my team/i }));
    expect(await screen.findByText(/at least 10 characters/i)).toBeInTheDocument();

    const textarea = screen.getByLabelText(/project idea/i);
    await user.type(
      textarea,
      'Build an orbital telemetry dashboard and debris avoidance assistant.'
    );
    await user.click(screen.getByRole('button', { name: 'Space' }));
    await user.click(screen.getByRole('button', { name: /build my team/i }));

    await waitFor(() => {
      expect(onNavigate).toHaveBeenCalledWith('/team-builder');
    });
  });

  it('runs Role Breakdown -> Team Results (with Women-only toggle) -> Chemistry Check -> Swap -> Lock Team', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TeamBuilderPage />);

    // Step 1: Enter idea directly on TeamBuilderPage
    const textarea = await screen.findByLabelText(/project idea/i);
    await user.type(
      textarea,
      'Autonomous campus energy analytics and AI scheduling assistant with React.'
    );
    await user.click(screen.getByRole('button', { name: 'AI/ML' }));
    await user.click(screen.getByRole('button', { name: /build my team/i }));

    // Step 2: Role Breakdown
    expect(await screen.findByRole('heading', { name: /role breakdown/i })).toBeInTheDocument();
    const addSkillInput = screen.getByLabelText(/add required skill to ml engineer/i);
    await user.type(addSkillInput, 'ONNX{enter}');
    expect(await screen.findByText('ONNX')).toBeInTheDocument();

    // Add a custom role
    await user.click(screen.getByRole('button', { name: /add role/i }));
    await user.type(screen.getByLabelText(/new role title/i), 'QA Lead');
    await user.click(screen.getByRole('button', { name: /^add$/i }));
    expect(await screen.findByDisplayValue('QA Lead')).toBeInTheDocument();

    // Remove the custom role before finding teams
    await user.click(screen.getByRole('button', { name: /remove role qa lead/i }));

    await user.click(screen.getByRole('button', { name: /find my team/i }));

    // Step 3: Team Results
    expect(await screen.findByRole('heading', { name: /suggested teams/i })).toBeInTheDocument();
    expect(screen.getAllByText(/why this team/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/skill coverage/i).length).toBeGreaterThanOrEqual(2);

    // Toggle Women-only team filter
    const womenOnlySwitch = screen.getByRole('switch', { name: /women-only team/i });
    await user.click(womenOnlySwitch);

    await waitFor(() => {
      expect(screen.getByText(/women-only filter active/i)).toBeInTheDocument();
      expect(screen.getAllByText(/women-only opt-in/i).length).toBeGreaterThanOrEqual(1);
    });

    // Select first team for chemistry check
    const inspectButtons = screen.getAllByRole('button', { name: /inspect chemistry/i });
    await user.click(inspectButtons[0]);

    // Step 4: Chemistry Check
    expect(await screen.findByText(/pre-lock chemistry check/i)).toBeInTheDocument();
    expect(await screen.findByText(/pairwise chemistry breakdown/i)).toBeInTheDocument();

    // Swap a member
    const swapButtons = screen.getAllByRole('button', { name: /swap member/i });
    const enabledSwapBtn = swapButtons.find((btn) => !(btn as HTMLButtonElement).disabled);
    if (enabledSwapBtn) {
      await user.click(enabledSwapBtn);
      const selectBtns = await screen.findAllByRole('button', { name: /^select$/i });
      await user.click(selectBtns[0]);
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    }

    // Lock team -> creates team with pending consent invites
    await user.click(screen.getByRole('button', { name: /lock team/i }));

    await waitFor(async () => {
      expect(screen.getByText('Teams Route Destination')).toBeInTheDocument();
      const teams = await teamService.getAllTeams();
      const locked = teams.find((t) => t.lockedFromBuilder);
      expect(locked).toBeDefined();
      expect(locked?.members.length).toBe(1); // Only creator confirmed until teammates accept
      expect((locked?.invites || []).length).toBeGreaterThanOrEqual(1);
      expect(locked?.invites?.every((i) => i.status === 'pending')).toBe(true);
    });
  });
});
