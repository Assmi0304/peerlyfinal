import { chemistryRepository, IChemistryRepository } from '../repositories/chemistryRepository';
import { StudentProfile } from '../types';
import { PairChemistryCheck, TeamChemistryReport, WeeklyTimeSlot } from '../types/teamBuilder';

export interface IChemistryService {
  evaluateTeamChemistry(teamId: string, members: StudentProfile[]): Promise<TeamChemistryReport>;
}

const FALLBACK_SLOTS: WeeklyTimeSlot[] = ['Weekday Evenings', 'Weekends'];

function getSlots(student: StudentProfile): WeeklyTimeSlot[] {
  return student.weeklyAvailability?.slots?.length
    ? student.weeklyAvailability.slots
    : FALLBACK_SLOTS;
}

export function evaluatePairChemistry(
  memberA: StudentProfile,
  memberB: StudentProfile
): PairChemistryCheck {
  const slotsA = getSlots(memberA);
  const slotsB = new Set(getSlots(memberB));
  const sharedSlots = slotsA.filter((slot) => slotsB.has(slot));
  const unionCount = new Set([...slotsA, ...slotsB]).size || 1;

  const scheduleOverlapScore = Math.min(
    100,
    Math.max(25, Math.round(35 + (sharedSlots.length / unionCount) * 65))
  );

  const wsA = memberA.workStyleProfile;
  const wsB = memberB.workStyleProfile;
  const warnings: string[] = [];
  const highlights: string[] = [];

  let workStyleScore = 76;

  if (wsA && wsB) {
    workStyleScore = 54;

    // Collaboration mode
    if (wsA.collaborationMode === wsB.collaborationMode) {
      workStyleScore += 15;
      highlights.push(`Aligned ${wsA.collaborationMode} collaboration preference`);
    } else if (wsA.collaborationMode === 'Hybrid' || wsB.collaborationMode === 'Hybrid') {
      workStyleScore += 9;
      highlights.push('Hybrid flexibility bridges collaboration modes');
    } else {
      warnings.push(
        `Collaboration mode gap: ${memberA.name.split(' ')[0]} prefers ${wsA.collaborationMode} while ${memberB.name.split(' ')[0]} prefers ${wsB.collaborationMode}`
      );
    }

    // Communication cadence
    if (wsA.communicationCadence === wsB.communicationCadence) {
      workStyleScore += 13;
      highlights.push(`Shared ${wsA.communicationCadence} communication rhythm`);
    } else if (
      (wsA.communicationCadence === 'Async-first' &&
        wsB.communicationCadence === 'Live Pair-Building') ||
      (wsA.communicationCadence === 'Live Pair-Building' &&
        wsB.communicationCadence === 'Async-first')
    ) {
      workStyleScore -= 2;
      warnings.push(
        `Communication friction: ${wsA.communicationCadence} vs ${wsB.communicationCadence}`
      );
    } else {
      workStyleScore += 6;
    }

    // Decision style
    if (wsA.decisionStyle === wsB.decisionStyle) {
      workStyleScore += 9;
    } else {
      workStyleScore += 4;
    }

    // Deadline pace
    if (wsA.deadlinePace === wsB.deadlinePace) {
      workStyleScore += 11;
      highlights.push(`Compatible ${wsA.deadlinePace} delivery pace`);
    } else if (
      (wsA.deadlinePace === 'Early Finisher' && wsB.deadlinePace === 'Sprint Closer') ||
      (wsA.deadlinePace === 'Sprint Closer' && wsB.deadlinePace === 'Early Finisher')
    ) {
      workStyleScore -= 10;
      warnings.push(
        `Pacing mismatch: ${wsA.deadlinePace} vs ${wsB.deadlinePace} — set internal checkpoints`
      );
    } else {
      workStyleScore += 5;
    }
  } else {
    highlights.push('Standard campus collaboration profile');
  }

  if (sharedSlots.length === 0) {
    warnings.push(
      `No overlapping weekly time slots between ${memberA.name.split(' ')[0]} and ${memberB.name.split(' ')[0]}`
    );
  } else if (sharedSlots.length === 1) {
    warnings.push(`Limited schedule overlap (only ${sharedSlots[0]})`);
  } else {
    highlights.push(`${sharedSlots.length} shared weekly windows (${sharedSlots.slice(0, 2).join(', ')})`);
  }

  return {
    pairId: `pair-${memberA.id}-${memberB.id}`,
    memberA,
    memberB,
    workStyleScore: Math.min(99, Math.max(35, workStyleScore)),
    scheduleOverlapScore,
    sharedSlots,
    warnings,
    highlights,
  };
}

export class MockChemistryService implements IChemistryService {
  constructor(private repo: IChemistryRepository = chemistryRepository) {}

  async evaluateTeamChemistry(
    teamId: string,
    members: StudentProfile[]
  ): Promise<TeamChemistryReport> {
    if (members.length === 0) {
      throw new Error('At least one member is required to run a chemistry check.');
    }

    const pairs: PairChemistryCheck[] = [];
    for (let i = 0; i < members.length; i += 1) {
      for (let j = i + 1; j < members.length; j += 1) {
        pairs.push(evaluatePairChemistry(members[i], members[j]));
      }
    }

    const overallChemistryScore =
      pairs.length > 0
        ? Math.round(
            pairs.reduce(
              (sum, p) => sum + p.workStyleScore * 0.55 + p.scheduleOverlapScore * 0.45,
              0
            ) / pairs.length
          )
        : 88;

    const aggregatedWarnings = Array.from(new Set(pairs.flatMap((p) => p.warnings)));

    const report: TeamChemistryReport = {
      teamId,
      overallChemistryScore,
      pairs,
      warnings: aggregatedWarnings,
      canLock: members.length >= 2,
    };

    return this.repo.saveReport(report);
  }
}

export const chemistryService: IChemistryService = new MockChemistryService();
