import { IRiskRepository, riskRepository } from '../repositories/riskRepository';
import { RiskAssessmentInput, TeamRiskAssessment, TeamRiskLevel } from '../types/teamBuilder';

export interface IRiskService {
  assessTeamRisk(teamId: string, input: RiskAssessmentInput): Promise<TeamRiskAssessment>;
}

export class MockRiskService implements IRiskService {
  constructor(private repo: IRiskRepository = riskRepository) {}

  async assessTeamRisk(teamId: string, input: RiskAssessmentInput): Promise<TeamRiskAssessment> {
    let riskPoints = 12; // Baseline coordination overhead
    const reasons: string[] = [];
    const mitigations: string[] = [];

    const invites = input.invites || [];
    const pendingInvites = invites.filter((inv) => inv.status === 'pending');
    const declinedInvites = invites.filter((inv) => inv.status === 'declined');

    if (pendingInvites.length > 0) {
      riskPoints += Math.min(30, pendingInvites.length * 10);
      const names = pendingInvites.map((i) => i.studentName.split(' ')[0]).join(', ');
      reasons.push(
        `${pendingInvites.length} teammate invite${pendingInvites.length > 1 ? 's' : ''} awaiting consent (${names}).`
      );
      mitigations.push('Follow up on pending invites before freezing sprint commitments.');
    }

    if (declinedInvites.length > 0) {
      riskPoints += Math.min(30, declinedInvites.length * 15);
      reasons.push(
        `${declinedInvites.length} teammate${declinedInvites.length > 1 ? 's' : ''} declined; role backfill needed.`
      );
      mitigations.push('Use Peerly Swap Member or post an open role in Collaboration Posts.');
    }

    // Unfilled roles beyond confirmed + pending
    if (input.roles && input.roles.length > 0) {
      const coveredRoles = new Set([
        ...input.members.map((m) => ('roleTitle' in m ? m.roleTitle : m.role).toLowerCase()),
        ...pendingInvites.map((i) => i.role.toLowerCase()),
      ]);
      const uncoveredCount = input.roles.filter(
        (r) => !coveredRoles.has(r.title.toLowerCase())
      ).length;
      if (uncoveredCount > 0) {
        riskPoints += uncoveredCount * 14;
        reasons.push(`${uncoveredCount} project role${uncoveredCount > 1 ? 's' : ''} still unstaffed.`);
        mitigations.push('Assign remaining open roles before final demo freeze.');
      }
    }

    // Chemistry & schedule overlap risk
    if (input.chemistry) {
      if (input.chemistry.warnings.length > 0) {
        riskPoints += Math.min(24, input.chemistry.warnings.length * 8);
        reasons.push(input.chemistry.warnings[0]);
        mitigations.push('Lock two recurring weekly sync windows in the Team Room.');
      }
      if (input.chemistry.overallChemistryScore < 72) {
        riskPoints += 12;
        reasons.push(
          `Moderate team chemistry score (${input.chemistry.overallChemistryScore}%) due to cadence differences.`
        );
      }
    }

    // Evidence / experience risk
    if (input.studentProfiles.length > 0) {
      const avgShipped =
        input.studentProfiles.reduce((acc, s) => acc + s.projectsCount + s.hackathonsCount, 0) /
        input.studentProfiles.length;
      if (avgShipped < 5) {
        riskPoints += 12;
        reasons.push('Limited shared hackathon/project track record across current members.');
        mitigations.push('Break week-1 deliverables into small verified tasks.');
      }
    }

    if (input.members.length < 2 && pendingInvites.length === 0) {
      riskPoints += 22;
      reasons.push('Team currently has fewer than 2 confirmed members.');
      mitigations.push('Invite complementary builders before starting implementation.');
    }

    if (reasons.length === 0) {
      reasons.push('All core roles staffed, strong weekly slot overlap, and proven build track record.');
      mitigations.push('Maintain momentum with weekly milestone reviews in the Team Room.');
    }

    const boundedScore = Math.min(100, Math.max(8, Math.round(riskPoints)));
    let level: TeamRiskLevel = 'Low';
    if (boundedScore >= 60) {
      level = 'High';
    } else if (boundedScore >= 32) {
      level = 'Medium';
    }

    const assessment: TeamRiskAssessment = {
      level,
      score: boundedScore,
      reasons,
      mitigations,
    };

    return this.repo.saveAssessment(teamId, assessment);
  }
}

export const riskService: IRiskService = new MockRiskService();
