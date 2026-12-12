import { describe, it, expect } from 'vitest';
import { calculateProfileCompleteness } from '../profileCompleteness';
import { StudentProfile } from '../../../types';

function makeBaseStudent(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    id: 'student-1',
    name: 'Aarav Sharma',
    avatarSeed: 'aarav',
    avatarBgColor: '#0B0D10',
    college: 'PSIT Kanpur',
    branch: 'CSE',
    year: '3rd Year',
    rollNumber: '2101640100012',
    headline: 'Full-Stack Systems Developer & Hackathon Builder',
    bio: 'Building reliable distributed services and interactive web products with campus peers.',
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    interests: ['Distributed Systems', 'Open Source', 'Hackathons'],
    goals: ['Win Smart India Hackathon', 'Launch developer tool'],
    experienceLevel: 'Advanced',
    availability: 'Actively Looking',
    preferredRoles: ['Full-Stack Developer', 'Backend Architect'],
    hackathonsCount: 3,
    projectsCount: 5,
    ...overrides,
  };
}

describe('profileCompleteness', () => {
  it('returns 0 score and full missing field list when student is null', () => {
    const result = calculateProfileCompleteness(null);

    expect(result.score).toBe(0);
    expect(result.isComplete).toBe(false);
    expect(result.missingFields).toContain('Student Profile');
    expect(result.missingFields).toContain('Skills');
    expect(result.tips.length).toBeGreaterThan(0);
  });

  it('returns 100 and isComplete true for a fully populated student profile', () => {
    const completeStudent = makeBaseStudent();
    const result = calculateProfileCompleteness(completeStudent);

    expect(result.score).toBe(100);
    expect(result.isComplete).toBe(true);
    expect(result.missingFields).toEqual([]);
  });

  it('penalizes missing skills, roles, goals, and unavailable status with actionable tips', () => {
    const sparseStudent = makeBaseStudent({
      skills: ['React'],
      preferredRoles: [],
      interests: [],
      goals: [],
      availability: 'Unavailable',
      headline: '',
      bio: '',
    });

    const result = calculateProfileCompleteness(sparseStudent);

    expect(result.score).toBeLessThan(75);
    expect(result.isComplete).toBe(false);
    expect(result.missingFields).toEqual(
      expect.arrayContaining([
        'Additional Skills',
        'Preferred Roles',
        'Collaboration Interests',
        'Project Goals',
        'Bio & Headline',
      ])
    );
    expect(result.tips.some((tip) => tip.includes('Actively Looking'))).toBe(true);
  });
});
