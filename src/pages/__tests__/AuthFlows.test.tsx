import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../components/ui/Toast';
import { LoginPage } from '../LoginPage';
import { SignupPage } from '../SignupPage';

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ToastProvider>{ui}</ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Auth Flows (LoginPage & SignupPage)', () => {
  it('shows an error alert when logging in with an unknown student identifier', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    renderWithProviders(<LoginPage onNavigate={onNavigate} />);

    const identifierInput = await screen.findByLabelText(/college roll number or email/i);
    const passwordInput = screen.getByLabelText(/^password/i);
    const submitBtn = screen.getByRole('button', { name: /log in to campus workspace/i });

    await user.type(identifierInput, 'unknown.student@psit.edu');
    await user.type(passwordInput, 'secret123');
    await user.click(submitBtn);

    expect(
      await screen.findByText(/no active student account found matching this identifier/i, {}, { timeout: 2500 })
    ).toBeInTheDocument();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('logs in immediately via a demo student persona button and redirects to dashboard', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    renderWithProviders(<LoginPage onNavigate={onNavigate} />);

    const demoBtn = await screen.findByRole('button', { name: /aarav sharma/i });
    await user.click(demoBtn);

    await waitFor(
      () => {
        expect(onNavigate).toHaveBeenCalledWith('/dashboard');
      },
      { timeout: 2500 }
    );
  });

  it('completes the 4-step college-restricted signup wizard and navigates to onboarding', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    renderWithProviders(<SignupPage onNavigate={onNavigate} />);

    // Step 1: Select campus institution (PSIT Kanpur)
    const psitOption = await screen.findByRole('button', {
      name: /pranveer singh institute of technology/i,
    });
    await user.click(psitOption);
    await user.click(screen.getByRole('button', { name: /continue to identity verification/i }));

    // Step 2: Roll number format validation & progression
    const rollInput = await screen.findByLabelText(/college roll number/i);
    const proceedBtn = screen.getByRole('button', { name: /proceed to account setup/i });
    expect(proceedBtn).toBeDisabled();

    await user.type(rollInput, '123');
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid format for psit kanpur/i);
    expect(proceedBtn).toBeDisabled();

    await user.clear(rollInput);
    await user.type(rollInput, '2101640100099');
    expect(await screen.findByText(/format verified for psit kanpur/i)).toBeInTheDocument();
    expect(proceedBtn).toBeEnabled();
    await user.click(proceedBtn);

    // Step 3: Account credentials
    const nameInput = await screen.findByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/student email/i);
    const passwordInput = screen.getByLabelText(/^create password/i);
    const confirmPasswordInput = screen.getByLabelText(/^confirm password/i);
    const reviewBtn = screen.getByRole('button', { name: /review student identity/i });

    await user.type(nameInput, 'Kavya Mishra');
    await user.type(emailInput, 'kavya.mishra@psit.edu');
    await user.type(passwordInput, 'peerlyPass2026');
    await user.type(confirmPasswordInput, 'peerlyPass2026');

    expect(await screen.findByText(/verified institutional domain \(@psit\.edu\)/i)).toBeInTheDocument();
    expect(reviewBtn).toBeEnabled();
    await user.click(reviewBtn);

    // Step 4: Review & Submit
    expect(await screen.findByText(/review your peerly student identity/i)).toBeInTheDocument();
    expect(screen.getByText('2101640100099')).toBeInTheDocument();
    expect(screen.getByText('kavya.mishra@psit.edu')).toBeInTheDocument();

    const createAccountBtn = screen.getByRole('button', { name: /create peerly account/i });
    await user.click(createAccountBtn);

    await waitFor(
      () => {
        expect(onNavigate).toHaveBeenCalledWith('/onboarding');
      },
      { timeout: 3000 }
    );
  });
});
