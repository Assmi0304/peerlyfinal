import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, it, expect, beforeEach } from 'vitest';
import { AuthProvider } from '../../../context/AuthContext';
import { ToastProvider } from '../../ui/Toast';
import { TeamsPage } from '../../../pages/TeamsPage';

function renderTeams(initialEntry = '/teams?teamId=team-1') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/teams" element={<TeamsPage onNavigate={() => {}} />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('TeamsPage Team Room experience', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('renders Team Room with members, consent invites, shared tasks, chat, activity feed, and Risk Score Card', async () => {
    const user = userEvent.setup();
    renderTeams('/teams?teamId=team-1');

    expect(await screen.findByText('NexusAI Health')).toBeInTheDocument();
    expect(screen.getByText(/members & consent invites/i)).toBeInTheDocument();
    expect(screen.getByText(/risk score card/i)).toBeInTheDocument();
    expect(screen.getByText(/shared task list/i)).toBeInTheDocument();
    expect(screen.getByText(/team room chat/i)).toBeInTheDocument();
    expect(screen.getByText(/activity feed/i)).toBeInTheDocument();

    // Pending invite requires consent before entering confirmed members
    expect(screen.getByText('Rohan Gupta')).toBeInTheDocument();
    expect(screen.getAllByText(/pending consent/i).length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: /accept invite/i }));

    await waitFor(() => {
      expect(screen.getByText(/confirmed team members \(3\)/i)).toBeInTheDocument();
      expect(
        screen.getByText(/rohan gupta accepted the invite and joined/i)
      ).toBeInTheDocument();
    });

    // Add a shared task
    const taskInput = screen.getByLabelText(/new shared task/i);
    await user.type(taskInput, 'Benchmark offline ONNX latency');
    await user.click(screen.getByRole('button', { name: /add task/i }));
    expect(await screen.findByText('Benchmark offline ONNX latency')).toBeInTheDocument();

    // Send a chat message
    const chatInput = screen.getByLabelText(/team chat message/i);
    await user.type(chatInput, 'Demo build starts at 7 PM tonight.');
    await user.click(screen.getByRole('button', { name: /^send$/i }));
    expect(await screen.findByText('Demo build starts at 7 PM tonight.')).toBeInTheDocument();
  });
});
