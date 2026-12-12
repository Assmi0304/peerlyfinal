import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { PeerlyIntro } from '../../components/branding/PeerlyIntro';
import { HomePage } from '../HomePage';
import { INTRO_TIMING } from '../../lib/constants/theme';

describe('PeerlyIntro & Redesigned HomePage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('draws wordmark immediately and completes within 1.5s', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    render(<PeerlyIntro onComplete={onComplete} />);

    // Wordmark SVG is immediately present with zero dead black-screen wait
    expect(screen.getByLabelText('peerly')).toBeInTheDocument();
    expect(INTRO_TIMING.WORDMARK_DRAW_START_MS).toBe(0);
    expect(INTRO_TIMING.TOTAL_DURATION_MS).toBeLessThanOrEqual(1500);

    act(() => {
      vi.advanceTimersByTime(INTRO_TIMING.TOTAL_DURATION_MS);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('dismisses intro immediately when Skip button is clicked', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<PeerlyIntro onComplete={onComplete} />);
    await user.click(screen.getByRole('button', { name: /skip/i }));

    expect(onComplete).toHaveBeenCalled();
  });

  it('renders HomePage cleanly with WebGL fallback and interactive sections', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    render(<HomePage onNavigate={onNavigate} />);

    expect(
      screen.getByRole('heading', { name: /find your people/i })
    ).toBeInTheDocument();

    // Switch Hero live pair preview tab
    await user.click(screen.getByRole('tab', { name: /frontend \+ design/i }));
    expect(
      screen.getByText(/react architecture \+ design systems ready for 48h sprint/i)
    ).toBeInTheDocument();

    // Switch Product Journey tab
    await user.click(screen.getByRole('tab', { name: /02.*match/i }));
    expect(await screen.findByText(/94% overall match/i)).toBeInTheDocument();

    // Switch Live Opportunities tab
    await user.click(screen.getByRole('tab', { name: /active squads/i }));
    expect(await screen.findByText(/browse all hackathon squads/i)).toBeInTheDocument();

    // Primary CTA routes cleanly
    const ctaButtons = screen.getAllByRole('button', { name: /find your people/i });
    await user.click(ctaButtons[0]);
    expect(onNavigate).toHaveBeenCalledWith('/signup');
  });
});
