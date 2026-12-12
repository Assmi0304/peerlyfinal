import { describe, it, expect, beforeEach } from 'vitest';
import { MockChemistryService } from '../chemistryService';
import { MockChemistryRepository } from '../../repositories/chemistryRepository';
import { MOCK_STUDENTS } from '../../data/mock/students';

describe('chemistryService', () => {
  let service: MockChemistryService;

  beforeEach(() => {
    sessionStorage.clear();
    service = new MockChemistryService(new MockChemistryRepository());
  });

  it('evaluates pair chemistry with highlights for aligned collaborators', async () => {
    const ananya = MOCK_STUDENTS.find((s) => s.id === 'student-2')!;
    const nandini = MOCK_STUDENTS.find((s) => s.id === 'student-9')!;

    const report = await service.evaluateTeamChemistry('team-aligned', [ananya, nandini]);

    expect(report.pairs.length).toBe(1);
    expect(report.overallChemistryScore).toBeGreaterThanOrEqual(80);
    expect(report.warnings.length).toBe(0);
    expect(report.pairs[0].sharedSlots).toContain('Weekday Evenings');
    expect(report.canLock).toBe(true);
  });

  it('surfaces concrete warnings when work styles and weekly slots conflict', async () => {
    const pooja = MOCK_STUDENTS.find((s) => s.id === 'student-4')!; // Campus & In-Person, Weekday Evenings + Weekends
    const devansh = MOCK_STUDENTS.find((s) => s.id === 'student-7')!; // Remote, Async-first, Late Nights + Weekends
    const aarav = MOCK_STUDENTS.find((s) => s.id === 'student-1')!; // Early Finisher

    const report = await service.evaluateTeamChemistry('team-conflict', [pooja, devansh, aarav]);

    expect(report.pairs.length).toBe(3);
    expect(report.warnings.length).toBeGreaterThan(0);
    expect(
      report.warnings.some(
        (w) => w.toLowerCase().includes('collaboration mode') || w.toLowerCase().includes('pacing')
      )
    ).toBe(true);
  });
});
