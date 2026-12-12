import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { Plus, Sparkles } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../components/ui/Toast';
import { useCurrentStudent } from '../hooks/useCurrentStudent';
import { TeamRoomView } from '../components/teams/TeamRoomView';
import { TeamCard } from '../components/teams/TeamCard';
import { CreateTeamDialog, CreateTeamFormPayload } from '../components/teams/CreateTeamDialog';
import { teamService } from '../services/teamService';
import { AppRoute, Team } from '../types';

interface TeamsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function TeamsPage({ onNavigate }: TeamsPageProps) {
  const { toast } = useToast();
  const { currentStudent } = useCurrentStudent();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTeamId = searchParams.get('teamId');

  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const loadTeams = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await teamService.getAllTeams();
      setTeams(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load teams.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const activeTeam = activeTeamId
    ? teams.find((t) => t.id === activeTeamId) || null
    : null;

  useEffect(() => {
    if (activeTeam && !activeTeam.riskAssessment) {
      teamService.refreshRiskAssessment(activeTeam.id).then((updated) => {
        setTeams((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      });
    }
  }, [activeTeam]);

  const updateTeamInState = (updated: Team) => {
    setTeams((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleCreateTeam = async (payload: CreateTeamFormPayload) => {
    const created = await teamService.createTeam({
      ...payload,
      members: [
        {
          studentId: currentStudent?.id || 'student-current',
          name: currentStudent?.name || 'Assmi Singh',
          avatarSeed: currentStudent?.avatarSeed || 'assmi',
          role: 'Team Lead & Full-Stack',
          joinedAt: 'Today',
          isLead: true,
        },
      ],
      openSpots: 3,
      milestones: [
        {
          id: 'm-init',
          title: 'Phase 1: Initial Architecture & Wireframes',
          dueDate: 'Sep 01, 2026',
          completed: false,
        },
      ],
    });

    setTeams((prev) => [created, ...prev]);
    setIsFormOpen(false);
    toast.success('Team Formed', `"${created.name}" is registered and open for applicants.`);
  };

  const handleRespondInvite = async (inviteId: string, decision: 'accepted' | 'declined') => {
    if (!activeTeam) return;
    const updated = await teamService.respondToInvite(activeTeam.id, inviteId, decision);
    updateTeamInState(updated);
    toast.info(
      decision === 'accepted' ? 'Invite Accepted' : 'Invite Declined',
      decision === 'accepted'
        ? 'Teammate joined confirmed squad and Risk Score updated.'
        : 'Invite declined and Risk Score updated.'
    );
  };

  const handleAddTask = async (title: string) => {
    if (!activeTeam) return;
    const updated = await teamService.addTask(
      activeTeam.id,
      title,
      currentStudent?.name || 'Team Lead'
    );
    updateTeamInState(updated);
  };

  const handleToggleTask = async (taskId: string) => {
    if (!activeTeam) return;
    const updated = await teamService.toggleTask(
      activeTeam.id,
      taskId,
      currentStudent?.name || 'Team Lead'
    );
    updateTeamInState(updated);
  };

  const handleSendChat = async (text: string) => {
    if (!activeTeam) return;
    const sender = currentStudent || {
      id: 'student-current',
      name: 'Team Member',
      avatarSeed: 'member',
      college: 'PSIT Kanpur',
      branch: 'CSE',
      year: '3rd Year' as const,
      headline: '',
      bio: '',
      skills: [],
      interests: [],
      goals: [],
      experienceLevel: 'Intermediate' as const,
      availability: 'Actively Looking' as const,
      preferredRoles: [],
      hackathonsCount: 0,
      projectsCount: 0,
    };
    const updated = await teamService.sendChatMessage(activeTeam.id, sender, text);
    updateTeamInState(updated);
  };

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white min-h-screen">
      <Container>
        {isLoading ? (
          <div className="py-16">
            <LoadingState label="Loading project teams and rooms..." />
          </div>
        ) : error ? (
          <ErrorState title="Could not load teams" message={error} onRetry={loadTeams} />
        ) : activeTeam ? (
          <TeamRoomView
            team={activeTeam}
            currentStudent={currentStudent}
            onBack={() => setSearchParams({})}
            onRespondInvite={handleRespondInvite}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onSendChatMessage={handleSendChat}
          />
        ) : (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#1A1F26]">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#3B82FF] text-xs font-mono border border-[#2563FF]/20">
                    TEAM COLLABORATION SUITE
                  </span>
                  <span className="text-xs font-mono text-[#8E97A4]">{teams.length} TEAMS ACTIVE</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Project &amp; Hackathon Teams
                </h1>
                <p className="text-sm sm:text-base text-[#A7ADB5] mt-1 max-w-2xl">
                  Open any Team Room to coordinate chat, shared tasks, consent invites, and risk diagnostics, or launch the Project Team Builder.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  size="md"
                  icon={<Sparkles className="w-4 h-4" />}
                  onClick={() => onNavigate('/team-builder')}
                >
                  Build from Idea
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={() => setIsFormOpen(true)}
                >
                  Form New Team
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
              {teams.map((team) => (
                <TeamCard
                  key={team.id}
                  team={team}
                  onApply={(t) =>
                    toast.success(
                      'Application Sent',
                      `You applied to join ${t.name}. The team lead has been notified.`
                    )
                  }
                  onOpenRoom={(teamId) => setSearchParams({ teamId })}
                />
              ))}
            </div>
          </>
        )}

        <CreateTeamDialog
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onCreate={handleCreateTeam}
          onValidationError={() =>
            toast.error('Validation Error', 'Please enter team name and tagline.')
          }
        />
      </Container>
    </div>
  );
}
