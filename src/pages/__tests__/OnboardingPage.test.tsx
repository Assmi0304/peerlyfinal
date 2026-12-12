import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../components/ui/Toast';
import { OnboardingPage } from '../OnboardingPage';

function renderOnboarding(onNavigate = vi.fn()) {
  return {
    onNavigate,
    ...render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <OnboardingPage onNavigate={onNavigate} />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    ),
  };
}

describe('OnboardingPage multi-step wizard', () => {
  it('validates required academic fields before advancing from Step 1', async () => {
    const user = userEvent.setup();
    renderOnboarding();

    const fullNameInput = await screen.findByLabelText(/full name/i);
    await user.clear(fullNameInput);

    await user.click(screen.getByRole('button', { name: /^continue$/i }));

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/academic & university identity/i)).toBeInTheDocument();
  });

  it('requires at least 3 skills on Step 2 and completes full onboarding to dashboard', async () => {
    const user = userEvent.setup();
    const { onNavigate } = renderOnboarding();

    // Step 1: Academic Identity -> Continue
    const fullNameInput = await screen.findByLabelText(/full name/i);
    await user.clear(fullNameInput);
    await user.type(fullNameInput, 'Ananya Kulkarni');
    await user.click(screen.getByRole('button', { name: /^continue$/i }));

    // Step 2: Skills & Proficiency (verify <3 validation, then re-add to >=3)
    expect(await screen.findByText(/skills & technical proficiencies/i)).toBeInTheDocument();

    // Remove 4 of the 6 default skills so only 2 remain
    for (const skillName of ['React', 'TypeScript', 'Node.js', 'Go']) {
      await user.click(screen.getByRole('button', { name: `Remove ${skillName}` }));
    }
    await user.click(screen.getByRole('button', { name: /^continue$/i }));
    expect(
      await screen.findByText(/please select at least 3 skills to ensure accurate ai matching/i)
    ).toBeInTheDocument();

    // Re-add React to reach 3 skills and proceed
    await user.click(screen.getByRole('button', { name: 'React' }));
    await user.click(screen.getByRole('button', { name: /^continue$/i }));

    // Step 3: Collaboration Intent (weekly slots, work style, and women-only opt-in)
    expect(await screen.findByText(/collaboration intent & work style/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Weekday Mornings' }));
    await user.selectOptions(screen.getByLabelText(/deadline pace/i), 'Steady Milestones');
    await user.click(screen.getByLabelText(/opt in to women-only team matching/i));
    await user.click(screen.getByRole('button', { name: /^continue$/i }));

    // Step 4: Avatar Identity
    expect(await screen.findByRole('button', { name: /review & complete/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /review & complete/i }));

    // Step 5: Summary & Launch
    expect(
      await screen.findByText(/onboarding complete — identity card ready/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Ananya Kulkarni')).toBeInTheDocument();

    const launchBtn = screen.getByRole('button', { name: /enter peerly student workspace/i });
    await user.click(launchBtn);

    await waitFor(
      () => {
        expect(sessionStorage.getItem('peerly_onboarding_completed')).toBe('true');
        const savedRaw = sessionStorage.getItem('peerly_student_profile');
        expect(savedRaw).toBeTruthy();
        const saved = JSON.parse(savedRaw!);
        expect(saved.womenOnlyTeamOptIn).toBe(true);
        expect(saved.workStyleProfile?.deadlinePace).toBe('Steady Milestones');
        expect(saved.weeklyAvailability?.slots).toContain('Weekday Mornings');
        expect(onNavigate).toHaveBeenCalledWith('/dashboard');
      },
      { timeout: 3000 }
    );
  });
});
