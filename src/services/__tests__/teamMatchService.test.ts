import { describe, it, expect, beforeEach } from 'vitest';
import { MockTeamMatchService } from '../teamMatchService';
import { MockTeamMatchRepository } from '../../repositories/teamMatchRepository';
import { MOCK_STUDENTS } from '../../data/mock/students';
import { ProjectIdea, ProjectRole } from '../../types/teamBuilder';

const SAMPLE_IDEA: ProjectIdea = {
  id: 'idea-match-1',
  title: 'Clinical Vision Triage',
  description: 'Offline-first AI diagnostics dashboard using PyTorch, Node.js, and React.',
  domain: 'AI/ML',
  createdAt: new Date().toISOString(),
};

const SAMPLE_ROLES: ProjectRole[] = [
  {
    id: 'role-ml',
    title: 'ML Engineer',
    description: 'Model training & inference',
    requiredSkills: ['Python', 'PyTorch', 'FastAPI'],
    status: 'Open',
  },
  {
    id: 'role-fe',
    title: 'Frontend Engineer',
    description: 'React dashboard UI',
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
    status: 'Open',
  },
  {
    id: 'role-pm',
    title: 'Product Strategist',
    description: 'Validation & pitch',
    requiredSkills: ['Product Management', 'Market Research'],
    status: 'Open',
  },
];

describe('teamMatchService', () => {
  let service: MockTeamMatchService;

  beforeEach(() => {
    sessionStorage.clear();
    service = new MockTeamMatchService(new MockTeamMatchRepository());
  });

  it('generates 2 to 3 complete team suggestions with 5-term breakdown via Project Synergy', async () => {
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!;
    const results = await service.findTeams({
      idea: SAMPLE_IDEA,
      roles: SAMPLE_ROLES,
      currentStudent: aarav,
      strategyId: 'project_synergy',
    });

    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results.length).toBeLessThanOrEqual(3);

    for (const team of results) {
      expect(team.members.length).toBe(3);
      expect(team.overallScore).toBeGreaterThan(0);
      expect(team.breakdown.skillCoverage).toBeGreaterThanOrEqual(0);
      expect(team.breakdown.similarity).toBeGreaterThanOrEqual(0);
      expect(team.breakdown.scheduleFit).toBeGreaterThanOrEqual(0);
      expect(team.breakdown.workStyle).toBeGreaterThanOrEqual(0);
      expect(team.breakdown.evidence).toBeGreaterThanOrEqual(0);
      expect(team.reasons.length).toBeGreaterThan(0);
    }
  });

  it('supports Pairwise Baseline strategy powered by matchingEngine', async () => {
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!;
    const results = await service.findTeams({
      idea: SAMPLE_IDEA,
      roles: SAMPLE_ROLES,
      currentStudent: aarav,
      strategyId: 'pairwise_baseline',
    });

    expect(results.length).toBe(2);
    expect(results[0].strategyId).toBe('pairwise_baseline');
    expect(results[0].reasons[0]).toMatch(/pairwise baseline/i);
  });

  it('enforces womenOnlyOnly filter strictly to students who opted in', async () => {
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!;
    // Even if a role was prefilled by a non-opted-in currentStudent, women-only teams exclude non-opted-in users
    const rolesWithNonOptedInFill: ProjectRole[] = [
      {
        ...SAMPLE_ROLES[0],
      },
      {
        ...SAMPLE_ROLES[1],
        status: 'Filled',
        assignedStudentId: aarav.id,
      },
      SAMPLE_ROLES[2],
    ];

    const results = await service.findTeams({
      idea: SAMPLE_IDEA,
      roles: rolesWithNonOptedInFill,
      currentStudent: aarav,
      womenOnlyOnly: true,
      strategyId: 'project_synergy',
    });

    expect(results.length).toBeGreaterThanOrEqual(1);
    for (const team of results) {
      expect(team.isWomenOnlyEligible).toBe(true);
      for (const member of team.members) {
        expect(member.student.womenOnlyTeamOptIn).toBe(true);
      }
      for (const pool of Object.values(team.swapPoolByRole)) {
        for (const candidate of pool) {
          expect(candidate.womenOnlyTeamOptIn).toBe(true);
        }
      }
    }
  });

  it('swaps a team member and recalculates scores cleanly', async () => {
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!;
    const results = await service.findTeams({
      idea: SAMPLE_IDEA,
      roles: SAMPLE_ROLES,
      currentStudent: aarav,
    });

    const firstTeam = results[0];
    const targetRole = SAMPLE_ROLES[1];
    const replacement = firstTeam.swapPoolByRole[targetRole.id][0];
    expect(replacement).toBeDefined();

    const updated = await service.swapTeamMember(
      firstTeam,
      targetRole.id,
      replacement,
      SAMPLE_ROLES,
      aarav
    );

    const updatedMember = updated.members.find((m) => m.roleId === targetRole.id);
    expect(updatedMember?.student.id).toBe(replacement.id);
    expect(updated.reasons[0]).toContain(replacement.name);
  });
});
