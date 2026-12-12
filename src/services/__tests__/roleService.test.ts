import { describe, it, expect, beforeEach } from 'vitest';
import { MockRoleService } from '../roleService';
import { MockRoleRepository } from '../../repositories/roleRepository';
import { MOCK_STUDENTS } from '../../data/mock/students';
import { ProjectIdea } from '../../types/teamBuilder';

describe('roleService', () => {
  let repo: MockRoleRepository;
  let service: MockRoleService;

  beforeEach(() => {
    sessionStorage.clear();
    repo = new MockRoleRepository();
    service = new MockRoleService(repo);
  });

  it('generates domain-tailored roles and marks best creator fit as Filled', async () => {
    const idea: ProjectIdea = {
      id: 'idea-test-1',
      title: 'Telemetry Dashboard',
      description: 'Build an IoT campus solar energy monitor with ESP32 and React analytics.',
      domain: 'IoT',
      createdAt: new Date().toISOString(),
    };

    const pooja = MOCK_STUDENTS.find((s) => s.id === 'student-4')!;
    const roles = await service.generateRolesForIdea(idea, pooja);

    expect(roles.length).toBe(4);
    expect(roles.some((r) => r.status === 'Filled' && r.assignedStudentId === pooja.id)).toBe(true);
    expect(roles.some((r) => r.status === 'Open')).toBe(true);
    expect(roles.some((r) => r.requiredSkills.includes('ESP32'))).toBe(true);
  });

  it('persists edited roles and rejects saving an empty role list', async () => {
    const idea: ProjectIdea = {
      id: 'idea-test-2',
      title: 'Web Tool',
      description: 'Build a collaborative hackathon planner web application.',
      domain: 'Web',
      createdAt: new Date().toISOString(),
    };

    const initial = await service.generateRolesForIdea(idea);
    const updated = initial.slice(0, 2).map((r) => ({
      ...r,
      requiredSkills: [...r.requiredSkills, 'GraphQL'],
    }));

    const saved = await service.saveRolesForIdea(idea.id, updated);
    expect(saved.length).toBe(2);
    expect(saved[0].requiredSkills).toContain('GraphQL');

    await expect(service.saveRolesForIdea(idea.id, [])).rejects.toThrow(/at least one role/i);
  });
});
