import { ITeamRepository, teamRepository } from '../repositories/teamRepository';
import { studentRepository } from '../repositories/studentRepository';
import { StudentProfile, Team, TeamMember } from '../types';
import {
  ProjectIdea,
  ProjectRole,
  TeamActivityItem,
  TeamChatMessage,
  TeamChemistryReport,
  TeamInvite,
  TeamSuggestion,
  TeamTaskItem,
} from '../types/teamBuilder';
import { chemistryService } from './chemistryService';
import { riskService } from './riskService';

export interface LockTeamWithInvitesInput {
  teamName?: string;
  idea: ProjectIdea;
  roles: ProjectRole[];
  suggestion: TeamSuggestion;
  creator: StudentProfile;
  chemistry?: TeamChemistryReport | null;
}

export class TeamService {
  constructor(private repo: ITeamRepository = teamRepository) {}

  async getFeaturedTeams(): Promise<Team[]> {
    const all = await this.repo.getAll();
    return all.slice(0, 2);
  }

  async getAllTeams(): Promise<Team[]> {
    return this.repo.getAll();
  }

  async getTeamById(id: string): Promise<Team | null> {
    return this.repo.getById(id);
  }

  async createTeam(teamData: Omit<Team, 'id' | 'createdAt' | 'strengthScore' | 'status'>): Promise<Team> {
    return this.repo.create(teamData);
  }

  /**
   * Locks a suggested team from the Project-Driven Team Builder.
   * Consent rule: ONLY the creator (or explicit pre-filled owner) starts in `members`.
   * Every other suggested teammate receives a pending `TeamInvite` and must accept before joining `members`.
   */
  async lockTeamWithInvites(input: LockTeamWithInvitesInput): Promise<Team> {
    const { idea, roles, suggestion, creator } = input;
    const teamId = `team-${Date.now()}`;
    const nowLabel = 'Just now';

    const creatorSuggested = suggestion.members.find((m) => m.student.id === creator.id);
    const creatorMember: TeamMember = {
      studentId: creator.id,
      name: creator.name,
      avatarSeed: creator.avatarSeed,
      role: creatorSuggested?.roleTitle || 'Project Lead',
      joinedAt: 'Today',
      isLead: true,
    };

    const invites: TeamInvite[] = suggestion.members
      .filter((m) => m.student.id !== creator.id)
      .map((m, idx) => ({
        id: `inv-${Date.now()}-${idx + 1}`,
        teamId,
        studentId: m.student.id,
        studentName: m.student.name,
        avatarSeed: m.student.avatarSeed,
        role: m.roleTitle,
        status: 'pending',
        sentAt: nowLabel,
      }));

    const chemistry =
      input.chemistry ||
      (await chemistryService.evaluateTeamChemistry(
        teamId,
        suggestion.members.map((m) => m.student)
      ));

    const riskAssessment = await riskService.assessTeamRisk(teamId, {
      teamName: input.teamName || idea.title,
      roles,
      members: [creatorMember],
      studentProfiles: suggestion.members.map((m) => m.student),
      invites,
      chemistry,
      tasksCount: roles.length,
    });

    const initialTasks: TeamTaskItem[] = roles.map((role, idx) => ({
      id: `task-${Date.now()}-${idx + 1}`,
      title: `Kick off ${role.title}: ${role.requiredSkills.slice(0, 2).join(' + ')}`,
      assigneeName:
        creatorSuggested?.roleId === role.id ? creator.name : `Pending (${role.title})`,
      roleTag: role.title,
      dueLabel: 'This Week',
      completed: false,
    }));

    const initialChat: TeamChatMessage[] = [
      {
        id: `msg-${Date.now()}`,
        senderId: creator.id,
        senderName: creator.name,
        avatarSeed: creator.avatarSeed,
        text: `Locked "${idea.title}" squad and sent ${invites.length} consent invite${invites.length === 1 ? '' : 's'}. Let's align on our first sprint once everyone accepts!`,
        timestamp: 'Just now',
      },
    ];

    const initialActivity: TeamActivityItem[] = [
      {
        id: `act-${Date.now()}-1`,
        type: 'team_locked',
        actorName: creator.name,
        summary: `Locked team blueprint from "${idea.title}" (${suggestion.overallScore}% compatibility)`,
        timestamp: 'Just now',
      },
      ...invites.map((inv, idx) => ({
        id: `act-${Date.now()}-${idx + 2}`,
        type: 'invite_sent' as const,
        actorName: creator.name,
        summary: `Sent ${inv.role} invite to ${inv.studentName} (awaiting consent)`,
        timestamp: 'Just now',
      })),
    ];

    const createdTeam: Team = {
      id: teamId,
      name: input.teamName?.trim() || idea.title,
      tagline: `${idea.domain} squad • ${suggestion.overallScore}% compatibility blueprint`,
      description: idea.description,
      category: idea.domain === 'Space' || idea.domain === 'IoT' ? 'Research' : 'Hackathon',
      domain: idea.domain,
      projectIdea: idea.description,
      lookingForRoles: invites.map((i) => i.role),
      members: [creatorMember],
      openSpots: invites.length,
      createdAt: 'Today',
      strengthScore: suggestion.overallScore,
      status: invites.length === 0 ? 'Active' : 'Forming',
      invites,
      tasks: initialTasks,
      chatMessages: initialChat,
      activityFeed: initialActivity,
      riskAssessment,
      scoreBreakdown: suggestion.breakdown,
      lockedFromBuilder: true,
    };

    return this.repo.update(createdTeam);
  }

  async respondToInvite(
    teamId: string,
    inviteId: string,
    decision: 'accepted' | 'declined'
  ): Promise<Team> {
    const team = await this.repo.getById(teamId);
    if (!team) {
      throw new Error('Team not found.');
    }

    const invites = team.invites || [];
    const targetInvite = invites.find((i) => i.id === inviteId);
    if (!targetInvite) {
      throw new Error('Invite not found.');
    }

    const updatedInvites = invites.map((inv) =>
      inv.id === inviteId ? { ...inv, status: decision, respondedAt: 'Just now' } : inv
    );

    const updatedMembers = [...team.members];
    let updatedLookingFor = [...team.lookingForRoles];

    if (decision === 'accepted') {
      const alreadyMember = updatedMembers.some((m) => m.studentId === targetInvite.studentId);
      if (!alreadyMember) {
        updatedMembers.push({
          studentId: targetInvite.studentId,
          name: targetInvite.studentName,
          avatarSeed: targetInvite.avatarSeed,
          role: targetInvite.role,
          joinedAt: 'Today',
        });
      }
      updatedLookingFor = updatedLookingFor.filter(
        (role) => role.toLowerCase() !== targetInvite.role.toLowerCase()
      );
    }

    const activityItem: TeamActivityItem = {
      id: `act-${Date.now()}`,
      type: decision === 'accepted' ? 'invite_accepted' : 'invite_declined',
      actorName: targetInvite.studentName,
      summary:
        decision === 'accepted'
          ? `${targetInvite.studentName} accepted the invite and joined as ${targetInvite.role}`
          : `${targetInvite.studentName} declined the ${targetInvite.role} invite`,
      timestamp: 'Just now',
    };

    const allStudents = await studentRepository.getAll();
    const memberProfiles = updatedMembers
      .map((m) => allStudents.find((s) => s.id === m.studentId))
      .filter((s): s is StudentProfile => Boolean(s));

    const chemistry =
      memberProfiles.length >= 2
        ? await chemistryService.evaluateTeamChemistry(team.id, memberProfiles)
        : null;

    const riskAssessment = await riskService.assessTeamRisk(team.id, {
      teamName: team.name,
      members: updatedMembers,
      studentProfiles: memberProfiles,
      invites: updatedInvites,
      chemistry,
      tasksCount: team.tasks?.length || 0,
    });

    const pendingCount = updatedInvites.filter((i) => i.status === 'pending').length;
    const declinedCount = updatedInvites.filter((i) => i.status === 'declined').length;

    const updatedTeam: Team = {
      ...team,
      members: updatedMembers,
      invites: updatedInvites,
      lookingForRoles: updatedLookingFor,
      openSpots: pendingCount + declinedCount,
      status: pendingCount === 0 && declinedCount === 0 ? 'Active' : 'Forming',
      activityFeed: [activityItem, ...(team.activityFeed || [])],
      riskAssessment,
    };

    return this.repo.update(updatedTeam);
  }

  async addTask(
    teamId: string,
    title: string,
    actorName: string,
    dueLabel = 'This Week',
    assigneeName?: string,
    roleTag?: string
  ): Promise<Team> {
    const trimmed = title.trim();
    if (!trimmed) {
      throw new Error('Task title cannot be empty.');
    }

    const team = await this.repo.getById(teamId);
    if (!team) throw new Error('Team not found.');

    const newTask: TeamTaskItem = {
      id: `task-${Date.now()}`,
      title: trimmed,
      assigneeName: assigneeName || actorName,
      roleTag,
      dueLabel,
      completed: false,
    };

    const activity: TeamActivityItem = {
      id: `act-${Date.now()}`,
      type: 'task_added',
      actorName,
      summary: `Added task "${trimmed}"`,
      timestamp: 'Just now',
    };

    const updatedTeam: Team = {
      ...team,
      tasks: [...(team.tasks || []), newTask],
      activityFeed: [activity, ...(team.activityFeed || [])],
    };

    return this.repo.update(updatedTeam);
  }

  async toggleTask(teamId: string, taskId: string, actorName: string): Promise<Team> {
    const team = await this.repo.getById(teamId);
    if (!team) throw new Error('Team not found.');

    let toggledTitle = 'Task';
    let nextCompleted = false;

    const updatedTasks = (team.tasks || []).map((task) => {
      if (task.id !== taskId) return task;
      toggledTitle = task.title;
      nextCompleted = !task.completed;
      return { ...task, completed: nextCompleted };
    });

    const activity: TeamActivityItem = {
      id: `act-${Date.now()}`,
      type: 'task_toggled',
      actorName,
      summary: `${nextCompleted ? 'Completed' : 'Reopened'} "${toggledTitle}"`,
      timestamp: 'Just now',
    };

    const updatedTeam: Team = {
      ...team,
      tasks: updatedTasks,
      activityFeed: [activity, ...(team.activityFeed || [])],
    };

    return this.repo.update(updatedTeam);
  }

  async sendChatMessage(teamId: string, sender: StudentProfile, text: string): Promise<Team> {
    const trimmed = text.trim();
    if (!trimmed) {
      throw new Error('Message cannot be empty.');
    }

    const team = await this.repo.getById(teamId);
    if (!team) throw new Error('Team not found.');

    const message: TeamChatMessage = {
      id: `tc-${Date.now()}`,
      senderId: sender.id,
      senderName: sender.name,
      avatarSeed: sender.avatarSeed,
      text: trimmed,
      timestamp: 'Just now',
    };

    const activity: TeamActivityItem = {
      id: `act-${Date.now()}`,
      type: 'chat_message',
      actorName: sender.name,
      summary: `Posted in team chat: "${trimmed.slice(0, 48)}${trimmed.length > 48 ? '...' : ''}"`,
      timestamp: 'Just now',
    };

    const updatedTeam: Team = {
      ...team,
      chatMessages: [...(team.chatMessages || []), message],
      activityFeed: [activity, ...(team.activityFeed || [])],
    };

    return this.repo.update(updatedTeam);
  }

  async refreshRiskAssessment(teamId: string): Promise<Team> {
    const team = await this.repo.getById(teamId);
    if (!team) throw new Error('Team not found.');

    const allStudents = await studentRepository.getAll();
    const memberProfiles = team.members
      .map((m) => allStudents.find((s) => s.id === m.studentId))
      .filter((s): s is StudentProfile => Boolean(s));

    const chemistry =
      memberProfiles.length >= 2
        ? await chemistryService.evaluateTeamChemistry(team.id, memberProfiles)
        : null;

    const riskAssessment = await riskService.assessTeamRisk(team.id, {
      teamName: team.name,
      members: team.members,
      studentProfiles: memberProfiles,
      invites: team.invites || [],
      chemistry,
      tasksCount: team.tasks?.length || 0,
    });

    const updatedTeam: Team = {
      ...team,
      riskAssessment,
    };

    return this.repo.update(updatedTeam);
  }
}

export const teamService = new TeamService();
