import { ITeamMatchRepository, teamMatchRepository } from '../repositories/teamMatchRepository';
import { StudentProfile } from '../types';
import {
  ProjectIdea,
  ProjectRole,
  TeamMatchRequest,
  TeamMatchStrategyId,
  TeamScoreBreakdown,
  TeamSuggestedMember,
  TeamSuggestion,
  WeeklyTimeSlot,
} from '../types/teamBuilder';
import { calculateStudentCompatibility } from './matching/matchingEngine';

export interface TeamStrategyContext {
  idea: ProjectIdea;
  roles: ProjectRole[];
  candidates: StudentProfile[];
  currentStudent?: StudentProfile | null;
  womenOnlyOnly: boolean;
}

export interface ITeamMatchStrategy {
  readonly id: TeamMatchStrategyId;
  readonly label: string;
  buildTeams(context: TeamStrategyContext): TeamSuggestion[];
}

export interface ITeamMatchService {
  findTeams(request: TeamMatchRequest): Promise<TeamSuggestion[]>;
  swapTeamMember(
    suggestion: TeamSuggestion,
    roleId: string,
    newStudent: StudentProfile,
    roles: ProjectRole[],
    currentStudent?: StudentProfile | null
  ): Promise<TeamSuggestion>;
  getAvailableStrategies(): Array<{ id: TeamMatchStrategyId; label: string }>;
}

const DEFAULT_SLOTS: WeeklyTimeSlot[] = ['Weekday Evenings', 'Weekends'];

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

function getStudentSlots(student: StudentProfile): WeeklyTimeSlot[] {
  return student.weeklyAvailability?.slots?.length
    ? student.weeklyAvailability.slots
    : DEFAULT_SLOTS;
}

function computeRoleFit(student: StudentProfile, role: ProjectRole): {
  score: number;
  matchedSkills: string[];
} {
  const studentSkills = student.skills || [];
  const studentSkillSet = new Set(studentSkills.map(normalize));
  const reqSkills = role.requiredSkills || [];
  const matchedSkills = reqSkills.filter((skill) => studentSkillSet.has(normalize(skill)));

  const skillRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 0.7;
  const roleWords = role.title
    .toLowerCase()
    .split(/[\s/&]+/)
    .filter((w) => w.length > 2);
  const roleTitleHit = student.preferredRoles.some((pr) =>
    roleWords.some((word) => pr.toLowerCase().includes(word))
  );

  const experienceBonus =
    student.experienceLevel === 'Advanced' ? 8 : student.experienceLevel === 'Intermediate' ? 5 : 2;
  const raw = 54 + skillRatio * 34 + (roleTitleHit ? 8 : 0) + experienceBonus;

  return {
    score: Math.min(99, Math.max(45, Math.round(raw))),
    matchedSkills,
  };
}

export function computeTeamBreakdown(
  members: TeamSuggestedMember[],
  roles: ProjectRole[]
): TeamScoreBreakdown {
  if (members.length === 0) {
    return {
      skillCoverage: 0,
      similarity: 0,
      scheduleFit: 0,
      workStyle: 0,
      evidence: 0,
    };
  }

  // 1. Skill Coverage
  const requiredSet = new Set(roles.flatMap((r) => r.requiredSkills.map(normalize)));
  const coveredSet = new Set(members.flatMap((m) => m.student.skills.map(normalize)));
  let coveredCount = 0;
  requiredSet.forEach((req) => {
    if (coveredSet.has(req)) coveredCount += 1;
  });
  const skillCoverage =
    requiredSet.size > 0
      ? Math.min(100, Math.round((coveredCount / requiredSet.size) * 100))
      : 85;

  // 2. Similarity (shared interests + baseline goal overlap across pairs)
  let similaritySum = 0;
  let pairCount = 0;
  let scheduleSum = 0;
  let workStyleSum = 0;

  for (let i = 0; i < members.length; i += 1) {
    for (let j = i + 1; j < members.length; j += 1) {
      pairCount += 1;
      const a = members[i].student;
      const b = members[j].student;

      // Interest + availability similarity
      const interestsA = new Set((a.interests || []).map(normalize));
      const sharedInterests = (b.interests || []).filter((item) =>
        interestsA.has(normalize(item))
      ).length;
      const interestScore = Math.min(96, 62 + sharedInterests * 12);
      similaritySum += interestScore;

      // Schedule overlap
      const slotsA = getStudentSlots(a);
      const slotsB = new Set(getStudentSlots(b));
      const sharedSlots = slotsA.filter((slot) => slotsB.has(slot));
      const unionSize = new Set([...slotsA, ...slotsB]).size || 1;
      const jaccard = sharedSlots.length / unionSize;
      const availBonus =
        a.availability === 'Actively Looking' && b.availability === 'Actively Looking' ? 12 : 6;
      scheduleSum += Math.min(98, Math.round(48 + jaccard * 44 + availBonus));

      // Work style compatibility
      const wsA = a.workStyleProfile;
      const wsB = b.workStyleProfile;
      let wsScore = 76;
      if (wsA && wsB) {
        wsScore = 58;
        if (wsA.collaborationMode === wsB.collaborationMode) wsScore += 14;
        else if (wsA.collaborationMode === 'Hybrid' || wsB.collaborationMode === 'Hybrid') wsScore += 9;
        if (wsA.communicationCadence === wsB.communicationCadence) wsScore += 12;
        else wsScore += 4;
        if (wsA.decisionStyle === wsB.decisionStyle) wsScore += 9;
        if (wsA.deadlinePace === wsB.deadlinePace) wsScore += 9;
        else if (
          (wsA.deadlinePace === 'Early Finisher' && wsB.deadlinePace === 'Sprint Closer') ||
          (wsA.deadlinePace === 'Sprint Closer' && wsB.deadlinePace === 'Early Finisher')
        ) {
          wsScore -= 10;
        }
      }
      workStyleSum += Math.min(98, Math.max(45, wsScore));
    }
  }

  const similarity = pairCount > 0 ? Math.round(similaritySum / pairCount) : 82;
  const scheduleFit = pairCount > 0 ? Math.round(scheduleSum / pairCount) : 86;
  const workStyle = pairCount > 0 ? Math.round(workStyleSum / pairCount) : 84;

  // 5. Evidence (projects + hackathons + endorsements)
  const avgEvidence =
    members.reduce((acc, m) => {
      const s = m.student;
      const score = Math.min(
        98,
        52 + s.hackathonsCount * 6 + s.projectsCount * 4 + ((s.projects?.length || 0) > 0 ? 8 : 0)
      );
      return acc + score;
    }, 0) / members.length;

  return {
    skillCoverage: Math.round(skillCoverage),
    similarity,
    scheduleFit,
    workStyle,
    evidence: Math.round(avgEvidence),
  };
}

export function computeOverallFromBreakdown(breakdown: TeamScoreBreakdown): number {
  return Math.round(
    breakdown.skillCoverage * 0.32 +
      breakdown.scheduleFit * 0.22 +
      breakdown.workStyle * 0.2 +
      breakdown.similarity * 0.14 +
      breakdown.evidence * 0.12
  );
}

function buildReasons(
  members: TeamSuggestedMember[],
  breakdown: TeamScoreBreakdown,
  idea: ProjectIdea,
  womenOnlyEligible: boolean
): string[] {
  const reasons: string[] = [];

  if (breakdown.skillCoverage >= 80) {
    reasons.push(
      `Covers ${breakdown.skillCoverage}% of required ${idea.domain} skills across ${members.length} complementary roles.`
    );
  } else {
    reasons.push(
      `Strong baseline role coverage (${breakdown.skillCoverage}%) with cross-functional student backgrounds.`
    );
  }

  if (breakdown.scheduleFit >= 78) {
    reasons.push(
      `High weekly availability overlap (${breakdown.scheduleFit}%) enables regular build sprints.`
    );
  } else {
    reasons.push(
      `Moderate schedule alignment (${breakdown.scheduleFit}%) — align async standups early.`
    );
  }

  const totalShipped = members.reduce(
    (sum, m) => sum + m.student.projectsCount + m.student.hackathonsCount,
    0
  );
  reasons.push(
    `Combined delivery proof: ${totalShipped} shipped projects and hackathons across team members.`
  );

  if (womenOnlyEligible) {
    reasons.push('Every member explicitly opted into Women-Only team matching.');
  }

  return reasons;
}

function buildSwapPools(
  roles: ProjectRole[],
  candidates: StudentProfile[],
  assignedIds: Set<string>
): Record<string, StudentProfile[]> {
  const pool: Record<string, StudentProfile[]> = {};
  for (const role of roles) {
    const sorted = [...candidates]
      .filter((c) => !assignedIds.has(c.id))
      .sort((a, b) => computeRoleFit(b, role).score - computeRoleFit(a, role).score);
    pool[role.id] = sorted.slice(0, 5);
  }
  return pool;
}

function resolveMemberForFilledRole(
  role: ProjectRole,
  currentStudent: StudentProfile | null | undefined,
  candidates: StudentProfile[],
  womenOnlyOnly: boolean
): StudentProfile | null {
  if (role.status !== 'Filled') return null;
  if (role.assignedStudentId && currentStudent && role.assignedStudentId === currentStudent.id) {
    if (womenOnlyOnly && !currentStudent.womenOnlyTeamOptIn) {
      return null;
    }
    return currentStudent;
  }
  if (role.assignedStudentId) {
    const found = candidates.find((c) => c.id === role.assignedStudentId);
    if (found && (!womenOnlyOnly || found.womenOnlyTeamOptIn)) {
      return found;
    }
  }
  return null;
}

/**
 * Baseline strategy reusing the Phase 10 pairwise matchingEngine.
 */
export class PairwiseBaselineTeamStrategy implements ITeamMatchStrategy {
  readonly id: TeamMatchStrategyId = 'pairwise_baseline';
  readonly label = 'Pairwise Baseline';

  buildTeams(context: TeamStrategyContext): TeamSuggestion[] {
    const { idea, roles, candidates, currentStudent, womenOnlyOnly } = context;
    if (candidates.length === 0 || roles.length === 0) return [];

    const anchor: StudentProfile = currentStudent || candidates[0];
    const rankedCandidates = [...candidates]
      .map((candidate) => ({
        candidate,
        pairwise: calculateStudentCompatibility(anchor, candidate),
      }))
      .sort((a, b) => b.pairwise.overallScore - a.pairwise.overallScore);

    const variantConfigs = [
      { idSuffix: '1', name: 'Baseline Top Pairwise Squad', offset: 0 },
      { idSuffix: '2', name: 'Baseline Balanced Rotation', offset: 1 },
    ];

    const suggestions: TeamSuggestion[] = [];

    for (const variant of variantConfigs) {
      const usedIds = new Set<string>();
      const members: TeamSuggestedMember[] = [];

      for (const role of roles) {
        const prefilled = resolveMemberForFilledRole(role, currentStudent, candidates, womenOnlyOnly);
        if (prefilled && !usedIds.has(prefilled.id)) {
          usedIds.add(prefilled.id);
          const fit = computeRoleFit(prefilled, role);
          members.push({
            roleId: role.id,
            roleTitle: role.title,
            student: prefilled,
            roleFitScore: fit.score,
            matchedSkills: fit.matchedSkills,
            isCurrentUser: currentStudent ? prefilled.id === currentStudent.id : false,
          });
          continue;
        }

        const rotated = [
          ...rankedCandidates.slice(variant.offset),
          ...rankedCandidates.slice(0, variant.offset),
        ];
        const chosen = rotated
          .filter((item) => !usedIds.has(item.candidate.id))
          .sort((a, b) => {
            const scoreA = a.pairwise.overallScore * 0.55 + computeRoleFit(a.candidate, role).score * 0.45;
            const scoreB = b.pairwise.overallScore * 0.55 + computeRoleFit(b.candidate, role).score * 0.45;
            return scoreB - scoreA;
          })[0];

        if (chosen) {
          usedIds.add(chosen.candidate.id);
          const fit = computeRoleFit(chosen.candidate, role);
          members.push({
            roleId: role.id,
            roleTitle: role.title,
            student: chosen.candidate,
            roleFitScore: Math.round((fit.score + chosen.pairwise.overallScore) / 2),
            matchedSkills: fit.matchedSkills,
          });
        }
      }

      if (members.length === 0) continue;
      const breakdown = computeTeamBreakdown(members, roles);
      const overallScore = computeOverallFromBreakdown(breakdown);
      const isWomenOnlyEligible = members.every((m) => Boolean(m.student.womenOnlyTeamOptIn));

      suggestions.push({
        id: `team-sug-baseline-${variant.idSuffix}`,
        name: variant.name,
        strategyId: this.id,
        strategyLabel: this.label,
        overallScore,
        breakdown,
        members,
        reasons: [
          'Built using Peerly Pairwise Baseline (matchingEngine) compatibility scores.',
          ...buildReasons(members, breakdown, idea, isWomenOnlyEligible).slice(0, 2),
        ],
        isWomenOnlyEligible,
        swapPoolByRole: buildSwapPools(roles, candidates, usedIds),
      });
    }

    return suggestions.sort((a, b) => b.overallScore - a.overallScore);
  }
}

/**
 * Full-team multi-objective strategy optimizing skill coverage, schedule overlap,
 * work style harmony, similarity, and shipped project evidence.
 */
export class ProjectSynergyTeamStrategy implements ITeamMatchStrategy {
  readonly id: TeamMatchStrategyId = 'project_synergy';
  readonly label = 'Project Synergy';

  buildTeams(context: TeamStrategyContext): TeamSuggestion[] {
    const { idea, roles, candidates, currentStudent, womenOnlyOnly } = context;
    if (candidates.length === 0 || roles.length === 0) return [];

    const variants: Array<{
      idSuffix: string;
      name: string;
      weights: { fit: number; schedule: number; evidence: number };
      skipFirstForOpen: number;
    }> = [
      {
        idSuffix: '1',
        name: 'Optimal Synergy Squad',
        weights: { fit: 0.55, schedule: 0.25, evidence: 0.2 },
        skipFirstForOpen: 0,
      },
      {
        idSuffix: '2',
        name: 'High-Velocity Sprint Squad',
        weights: { fit: 0.35, schedule: 0.45, evidence: 0.2 },
        skipFirstForOpen: 1,
      },
      {
        idSuffix: '3',
        name: 'Proven Builders Squad',
        weights: { fit: 0.4, schedule: 0.2, evidence: 0.4 },
        skipFirstForOpen: 2,
      },
    ];

    const seenSignatures = new Set<string>();
    const suggestions: TeamSuggestion[] = [];

    for (const variant of variants) {
      const usedIds = new Set<string>();
      const members: TeamSuggestedMember[] = [];
      let openRoleIndex = 0;

      for (const role of roles) {
        const prefilled = resolveMemberForFilledRole(role, currentStudent, candidates, womenOnlyOnly);
        if (prefilled && !usedIds.has(prefilled.id)) {
          usedIds.add(prefilled.id);
          const fit = computeRoleFit(prefilled, role);
          members.push({
            roleId: role.id,
            roleTitle: role.title,
            student: prefilled,
            roleFitScore: fit.score,
            matchedSkills: fit.matchedSkills,
            isCurrentUser: currentStudent ? prefilled.id === currentStudent.id : false,
          });
          continue;
        }

        const scoredPool = candidates
          .filter((c) => !usedIds.has(c.id))
          .map((candidate) => {
            const fit = computeRoleFit(candidate, role);
            const anchorSlots = new Set(
              members.length > 0
                ? getStudentSlots(members[0].student)
                : currentStudent
                  ? getStudentSlots(currentStudent)
                  : DEFAULT_SLOTS
            );
            const shared = getStudentSlots(candidate).filter((slot) => anchorSlots.has(slot)).length;
            const scheduleHint = Math.min(98, 60 + shared * 15);
            const evidenceHint = Math.min(
              98,
              52 + candidate.hackathonsCount * 6 + candidate.projectsCount * 4
            );
            const composite =
              fit.score * variant.weights.fit +
              scheduleHint * variant.weights.schedule +
              evidenceHint * variant.weights.evidence;

            return { candidate, fit, composite };
          })
          .sort((a, b) => b.composite - a.composite);

        if (scoredPool.length === 0) continue;
        const pickIndex =
          openRoleIndex === 0 && scoredPool.length > variant.skipFirstForOpen
            ? variant.skipFirstForOpen
            : 0;
        openRoleIndex += 1;

        const chosen = scoredPool[pickIndex] || scoredPool[0];
        usedIds.add(chosen.candidate.id);
        members.push({
          roleId: role.id,
          roleTitle: role.title,
          student: chosen.candidate,
          roleFitScore: chosen.fit.score,
          matchedSkills: chosen.fit.matchedSkills,
        });
      }

      if (members.length === 0) continue;
      const signature = members
        .map((m) => `${m.roleId}:${m.student.id}`)
        .sort()
        .join('|');
      if (seenSignatures.has(signature) && suggestions.length >= 2) {
        continue;
      }
      seenSignatures.add(signature);

      const breakdown = computeTeamBreakdown(members, roles);
      const overallScore = computeOverallFromBreakdown(breakdown);
      const isWomenOnlyEligible = members.every((m) => Boolean(m.student.womenOnlyTeamOptIn));

      suggestions.push({
        id: `team-sug-synergy-${variant.idSuffix}`,
        name: variant.name,
        strategyId: this.id,
        strategyLabel: this.label,
        overallScore,
        breakdown,
        members,
        reasons: buildReasons(members, breakdown, idea, isWomenOnlyEligible),
        isWomenOnlyEligible,
        swapPoolByRole: buildSwapPools(roles, candidates, usedIds),
      });
    }

    return suggestions.sort((a, b) => b.overallScore - a.overallScore);
  }
}

export class MockTeamMatchService implements ITeamMatchService {
  private strategies: Record<TeamMatchStrategyId, ITeamMatchStrategy>;

  constructor(
    private repo: ITeamMatchRepository = teamMatchRepository,
    strategies?: ITeamMatchStrategy[]
  ) {
    const list = strategies || [
      new ProjectSynergyTeamStrategy(),
      new PairwiseBaselineTeamStrategy(),
    ];
    this.strategies = list.reduce(
      (acc, strategy) => {
        acc[strategy.id] = strategy;
        return acc;
      },
      {} as Record<TeamMatchStrategyId, ITeamMatchStrategy>
    );
  }

  getAvailableStrategies(): Array<{ id: TeamMatchStrategyId; label: string }> {
    return Object.values(this.strategies).map((s) => ({ id: s.id, label: s.label }));
  }

  async findTeams(request: TeamMatchRequest): Promise<TeamSuggestion[]> {
    const { idea, roles, currentStudent, womenOnlyOnly = false, strategyId = 'project_synergy' } =
      request;

    if (!roles || roles.length === 0) {
      throw new Error('Add at least one project role before generating team suggestions.');
    }

    if (this.repo.requestBackendSuggestions) {
      try {
        return await this.repo.requestBackendSuggestions(request);
      } catch {
        // Fallback if backend route is unavailable
      }
    }

    const pool = await this.repo.getCandidatePool(currentStudent);
    const filteredCandidates = womenOnlyOnly
      ? pool.filter((student) => student.womenOnlyTeamOptIn === true)
      : pool;

    if (filteredCandidates.length === 0) {
      return [];
    }

    const strategy = this.strategies[strategyId] || this.strategies.project_synergy;
    const suggestions = strategy.buildTeams({
      idea,
      roles,
      candidates: filteredCandidates,
      currentStudent,
      womenOnlyOnly,
    });

    const cacheKey = `${idea.id}:${strategy.id}:${womenOnlyOnly ? 'women' : 'all'}`;
    await this.repo.saveSuggestions(cacheKey, suggestions);

    return suggestions;
  }

  async swapTeamMember(
    suggestion: TeamSuggestion,
    roleId: string,
    newStudent: StudentProfile,
    roles: ProjectRole[],
    currentStudent?: StudentProfile | null
  ): Promise<TeamSuggestion> {
    const targetRole = roles.find((r) => r.id === roleId);
    if (!targetRole) {
      throw new Error('Target role not found for member swap.');
    }

    const previousMember = suggestion.members.find((m) => m.roleId === roleId);
    const fit = computeRoleFit(newStudent, targetRole);

    const updatedMembers = suggestion.members.map((member) => {
      if (member.roleId !== roleId) return member;
      return {
        roleId: targetRole.id,
        roleTitle: targetRole.title,
        student: newStudent,
        roleFitScore: fit.score,
        matchedSkills: fit.matchedSkills,
        isCurrentUser: currentStudent ? newStudent.id === currentStudent.id : false,
      };
    });

    const breakdown = computeTeamBreakdown(updatedMembers, roles);
    const overallScore = computeOverallFromBreakdown(breakdown);
    const isWomenOnlyEligible = updatedMembers.every((m) => Boolean(m.student.womenOnlyTeamOptIn));

    const updatedSwapPool: Record<string, StudentProfile[]> = { ...suggestion.swapPoolByRole };
    const existingPoolForRole = updatedSwapPool[roleId] || [];
    const nextPool = existingPoolForRole.filter((s) => s.id !== newStudent.id);
    if (previousMember && !nextPool.some((s) => s.id === previousMember.student.id)) {
      nextPool.unshift(previousMember.student);
    }
    updatedSwapPool[roleId] = nextPool;

    return {
      ...suggestion,
      members: updatedMembers,
      breakdown,
      overallScore,
      isWomenOnlyEligible,
      swapPoolByRole: updatedSwapPool,
      reasons: [
        `Updated ${targetRole.title} to ${newStudent.name} (${fit.score}% role fit).`,
        ...suggestion.reasons.slice(1),
      ],
    };
  }
}

export const teamMatchService: ITeamMatchService = new MockTeamMatchService();
