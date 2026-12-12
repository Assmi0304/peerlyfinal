import { describe, it, expect, beforeEach } from 'vitest';
import { MockRiskService } from '../riskService';
import { MockRiskRepository } from '../../repositories/riskRepository';
import { MOCK_STUDENTS } from '../../data/mock/students';

describe('riskService', () => {
  let service: MockRiskService;

  beforeEach(() => {
    sessionStorage.clear();
    service = new MockRiskService(new MockRiskRepository());
  });

  it('returns Low risk when all members are confirmed, experienced, and aligned', async () => {
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!;
    const ananya = MOCK_STUDENTS.find((s) => s.id === 'student-2')!;
    const nandini = MOCK_STUDENTS.find((s) => s.id === 'student-9')!;

    const assessment = await service.assessTeamRisk('team-low', {
      teamName: 'Low Risk Squad',
      members: [
        { studentId: aarav.id, name: aarav.name, role: 'Backend', joinedAt: 'Today' },
        { studentId: ananya.id, name: ananya.name, role: 'ML', joinedAt: 'Today' },
        { studentId: nandini.id, name: nandini.name, role: 'Frontend', joinedAt: 'Today' },
      ],
      studentProfiles: [aarav, ananya, nandini],
      invites: [],
      chemistry: {
        teamId: 'team-low',
        overallChemistryScore: 92,
        pairs: [],
        warnings: [],
        canLock: true,
      },
    });

    expect(assessment.level).toBe('Low');
    expect(assessment.score).toBeLessThan(32);
    expect(assessment.reasons.length).toBeGreaterThan(0);
  });

  it('elevates risk to High when pending/declined invites, uncovered roles, and chemistry warnings exist', async () => {
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!;

    const assessment = await service.assessTeamRisk('team-high', {
      teamName: 'High Risk Squad',
      roles: [
        {
          id: 'r1',
          title: 'Backend',
          description: 'API',
          requiredSkills: ['Node.js'],
          status: 'Filled',
        },
        {
          id: 'r2',
          title: 'Security Lead',
          description: 'Auth',
          requiredSkills: ['OAuth'],
          status: 'Open',
        },
      ],
      members: [{ studentId: aarav.id, name: aarav.name, role: 'Backend', joinedAt: 'Today' }],
      studentProfiles: [aarav],
      invites: [
        {
          id: 'i1',
          teamId: 'team-high',
          studentId: 'student-2',
          studentName: 'Ananya Verma',
          avatarSeed: 'ananya',
          role: 'ML Engineer',
          status: 'pending',
          sentAt: 'Just now',
        },
        {
          id: 'i2',
          teamId: 'team-high',
          studentId: 'student-3',
          studentName: 'Rohan Gupta',
          avatarSeed: 'rohan',
          role: 'Designer',
          status: 'declined',
          sentAt: 'Just now',
        },
      ],
      chemistry: {
        teamId: 'team-high',
        overallChemistryScore: 64,
        pairs: [],
        warnings: ['Pacing mismatch: Early Finisher vs Sprint Closer'],
        canLock: true,
      },
    });

    expect(assessment.level).toBe('High');
    expect(assessment.score).toBeGreaterThanOrEqual(60);
    expect(assessment.reasons.some((r) => r.toLowerCase().includes('consent'))).toBe(true);
    expect(assessment.reasons.some((r) => r.toLowerCase().includes('declined'))).toBe(true);
    expect(assessment.reasons.some((r) => r.toLowerCase().includes('unstaffed'))).toBe(true);
  });
});
