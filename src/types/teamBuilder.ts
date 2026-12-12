import type { StudentProfile, TeamMember } from './index';

export type ProjectDomain = 'AI/ML' | 'Web' | 'IoT' | 'Space' | 'Hardware' | 'Other';

export type WeeklyTimeSlot =
  | 'Weekday Mornings'
  | 'Weekday Evenings'
  | 'Late Nights'
  | 'Weekends';

export interface WeeklyAvailability {
  hoursPerWeek: '5-10' | '10-20' | '20+';
  slots: WeeklyTimeSlot[];
}

export interface WorkStyleProfile {
  collaborationMode: 'Campus & In-Person' | 'Hybrid' | 'Remote';
  communicationCadence: 'Async-first' | 'Daily Standups' | 'Live Pair-Building';
  decisionStyle: 'Consensus' | 'Owner-driven' | 'Structured Sprint';
  deadlinePace: 'Early Finisher' | 'Steady Milestones' | 'Sprint Closer';
}

export interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  domain: ProjectDomain;
  createdAt: string;
  createdByStudentId?: string;
}

export type RoleSlotStatus = 'Open' | 'Filled';

export interface ProjectRole {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  status: RoleSlotStatus;
  assignedStudentId?: string;
}

export type TeamMatchStrategyId = 'project_synergy' | 'pairwise_baseline';

export interface TeamScoreBreakdown {
  skillCoverage: number;
  similarity: number;
  scheduleFit: number;
  workStyle: number;
  evidence: number;
}

export interface TeamSuggestedMember {
  roleId: string;
  roleTitle: string;
  student: StudentProfile;
  roleFitScore: number;
  matchedSkills: string[];
  isCurrentUser?: boolean;
}

export interface TeamSuggestion {
  id: string;
  name: string;
  strategyId: TeamMatchStrategyId;
  strategyLabel: string;
  overallScore: number;
  breakdown: TeamScoreBreakdown;
  members: TeamSuggestedMember[];
  reasons: string[];
  isWomenOnlyEligible: boolean;
  swapPoolByRole: Record<string, StudentProfile[]>;
}

export interface TeamMatchRequest {
  idea: ProjectIdea;
  roles: ProjectRole[];
  currentStudent?: StudentProfile | null;
  womenOnlyOnly?: boolean;
  strategyId?: TeamMatchStrategyId;
}

export interface PairChemistryCheck {
  pairId: string;
  memberA: StudentProfile;
  memberB: StudentProfile;
  workStyleScore: number;
  scheduleOverlapScore: number;
  sharedSlots: WeeklyTimeSlot[];
  warnings: string[];
  highlights: string[];
}

export interface TeamChemistryReport {
  teamId: string;
  overallChemistryScore: number;
  pairs: PairChemistryCheck[];
  warnings: string[];
  canLock: boolean;
}

export type TeamInviteStatus = 'pending' | 'accepted' | 'declined';

export interface TeamInvite {
  id: string;
  teamId: string;
  studentId: string;
  studentName: string;
  avatarSeed: string;
  role: string;
  status: TeamInviteStatus;
  sentAt: string;
  respondedAt?: string;
}

export interface TeamTaskItem {
  id: string;
  title: string;
  assigneeName?: string;
  roleTag?: string;
  dueLabel: string;
  completed: boolean;
}

export interface TeamChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  avatarSeed: string;
  text: string;
  timestamp: string;
}

export interface TeamActivityItem {
  id: string;
  type:
    | 'team_locked'
    | 'invite_sent'
    | 'invite_accepted'
    | 'invite_declined'
    | 'task_added'
    | 'task_toggled'
    | 'member_swapped'
    | 'chat_message';
  actorName: string;
  summary: string;
  timestamp: string;
}

export type TeamRiskLevel = 'Low' | 'Medium' | 'High';

export interface TeamRiskAssessment {
  level: TeamRiskLevel;
  score: number;
  reasons: string[];
  mitigations: string[];
}

export interface RiskAssessmentInput {
  teamName: string;
  roles?: ProjectRole[];
  members: Array<TeamSuggestedMember | TeamMember>;
  studentProfiles: StudentProfile[];
  invites?: TeamInvite[];
  chemistry?: TeamChemistryReport | null;
  tasksCount?: number;
}
