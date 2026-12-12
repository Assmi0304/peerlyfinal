import { describe, it, expect } from 'vitest';
import {
  calculateStudentCompatibility,
  MATCH_DIMENSION_WEIGHTS,
} from '../matchingEngine';
import { StudentProfile } from '../../../types';

function makeStudent(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    id: 'student-a',
    name: 'Aarav Sharma',
    avatarSeed: 'aarav',
    avatarBgColor: '#0B0D10',
    college: 'PSIT Kanpur',
    branch: 'Computer Science & Engineering',
    year: '3rd Year',
    rollNumber: '2101640100012',
    headline: 'Frontend & Full-Stack Developer',
    bio: 'Building hackathon web platforms and React tooling.',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    interests: ['Hackathons', 'Distributed Systems', 'Open Source'],
    goals: ['Win Smart India Hackathon'],
    experienceLevel: 'Advanced',
    availability: 'Actively Looking',
    preferredRoles: ['Frontend Developer'],
    hackathonsCount: 4,
    projectsCount: 6,
    ...overrides,
  };
}

describe('matchingEngine', () => {
  it('has dimension weights summing cleanly to 1.0', () => {
    const total =
      MATCH_DIMENSION_WEIGHTS.skillsSynergy +
      MATCH_DIMENSION_WEIGHTS.roleCompatibility +
      MATCH_DIMENSION_WEIGHTS.interestOverlap +
      MATCH_DIMENSION_WEIGHTS.projectGoals +
      MATCH_DIMENSION_WEIGHTS.scheduleFit;

    expect(total).toBeCloseTo(1.0, 5);
  });

  it('produces deterministic compatibility results for identical inputs', () => {
    const current = makeStudent();
    const candidate = makeStudent({
      id: 'student-b',
      name: 'Ananya Verma',
      skills: ['PyTorch', 'Python', 'FastAPI', 'TypeScript'],
      preferredRoles: ['ML Engineer'],
      experienceLevel: 'Intermediate',
    });

    const first = calculateStudentCompatibility(current, candidate);
    const second = calculateStudentCompatibility(current, candidate);

    expect(first.overallScore).toBe(second.overallScore);
    expect(first.dimensionScores).toEqual(second.dimensionScores);
    expect(first.matchingSignals).toEqual(second.matchingSignals);
    expect(first.explanation).toBe(second.explanation);
    expect(first.analysis).toEqual(second.analysis);
  });

  it('scores complementary full-stack and AI/ML synergy higher than unrelated low-fit profiles', () => {
    const frontendLead = makeStudent({
      skills: ['React', 'TypeScript', 'Next.js'],
      preferredRoles: ['Frontend Lead'],
      interests: ['Hackathons', 'AI Applications', 'Open Source'],
      goals: ['Win SIH hackathon'],
      availability: 'Actively Looking',
    });

    const complementaryBackend = makeStudent({
      id: 'stu-complementary',
      name: 'Dev Singh',
      skills: ['Go', 'PostgreSQL', 'Docker', 'TypeScript'],
      preferredRoles: ['Backend Engineer'],
      interests: ['Hackathons', 'AI Applications', 'Open Source'],
      goals: ['Build SIH hackathon backend'],
      availability: 'Actively Looking',
      experienceLevel: 'Intermediate',
    });

    const lowFitPeer = makeStudent({
      id: 'stu-low',
      name: 'Karan Mehta',
      skills: ['AutoCAD'],
      preferredRoles: ['Lead Architect'],
      interests: ['Robotics'],
      goals: ['Thesis study'],
      headline: 'CAD draftsman',
      bio: 'Working solo on mechanical CAD assemblies.',
      availability: 'Unavailable',
      experienceLevel: 'Beginner',
    });

    const highMatch = calculateStudentCompatibility(frontendLead, complementaryBackend);
    const lowMatch = calculateStudentCompatibility(frontendLead, lowFitPeer);

    expect(highMatch.overallScore).toBeGreaterThan(lowMatch.overallScore);
    expect(highMatch.dimensionScores).toBeDefined();
    expect(lowMatch.dimensionScores).toBeDefined();
    expect(highMatch.dimensionScores?.skillsSynergy ?? 0).toBeGreaterThan(
      lowMatch.dimensionScores?.skillsSynergy ?? 100
    );
    expect(highMatch.dimensionScores?.scheduleFit ?? 0).toBeGreaterThan(
      lowMatch.dimensionScores?.scheduleFit ?? 100
    );
    expect((highMatch.matchingSignals ?? []).some((s) => s.label === 'Full-Stack Synergy')).toBe(true);
    expect((highMatch.matchingSignals ?? []).some((s) => s.label === 'Immediate Readiness')).toBe(true);
  });

  it('flags dual leadership in analysis gaps when both candidates prefer lead roles', () => {
    const leadA = makeStudent({ preferredRoles: ['Tech Lead'] });
    const leadB = makeStudent({
      id: 'lead-b',
      name: 'Riya Kapoor',
      preferredRoles: ['Team Lead'],
      skills: ['Go', 'Docker'],
      experienceLevel: 'Beginner',
    });

    const match = calculateStudentCompatibility(leadA, leadB);

    expect((match.matchingSignals ?? []).some((s) => s.label === 'Dual Leadership')).toBe(true);
    expect(
      match.analysis.potentialGaps.some((g) => g.toLowerCase().includes('leadership'))
    ).toBe(true);
  });
});
