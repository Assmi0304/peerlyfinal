import { describe, it, expect, beforeEach } from 'vitest';
import { MockIdeaService, deriveIdeaTitle } from '../ideaService';
import { MockIdeaRepository } from '../../repositories/ideaRepository';

describe('ideaService', () => {
  let repo: MockIdeaRepository;
  let service: MockIdeaService;

  beforeEach(() => {
    sessionStorage.clear();
    repo = new MockIdeaRepository();
    service = new MockIdeaService(repo);
  });

  it('rejects project descriptions shorter than 10 characters', async () => {
    await expect(
      service.submitIdea({
        description: 'too short',
        domain: 'AI/ML',
      })
    ).rejects.toThrow(/at least 10 characters/i);
  });

  it('creates, persists, and retrieves an active ProjectIdea with derived title', async () => {
    const submitted = await service.submitIdea({
      description: 'Build an orbital debris tracking telemetry portal with React and FastAPI.',
      domain: 'Space',
      createdByStudentId: 'student-1',
    });

    expect(submitted.domain).toBe('Space');
    expect(submitted.title).toContain('Build an orbital debris tracking');

    const active = await service.getActiveIdea();
    expect(active).not.toBeNull();
    expect(active?.id).toBe(submitted.id);

    const history = await service.getHistory();
    expect(history.length).toBe(1);
  });

  it('derives clean titles with explicit title priority', () => {
    expect(deriveIdeaTitle('Some long description', 'Web', 'CampusSync')).toBe('CampusSync');
    expect(deriveIdeaTitle('   ', 'IoT')).toBe('Smart Connected Sensor Network');
  });
});
