import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Sparkles, Check } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../components/ui/Toast';
import { useCurrentStudent } from '../hooks/useCurrentStudent';
import { ProjectIdeaBuilderCard } from '../components/dashboard/ProjectIdeaBuilderCard';
import { RoleBreakdownStep } from '../components/team-builder/RoleBreakdownStep';
import { TeamResultsStep } from '../components/team-builder/TeamResultsStep';
import { ChemistryCheckStep } from '../components/team-builder/ChemistryCheckStep';
import { ideaService } from '../services/ideaService';
import { roleService } from '../services/roleService';
import { teamMatchService } from '../services/teamMatchService';
import { chemistryService } from '../services/chemistryService';
import { teamService } from '../services/teamService';
import { AppRoute, StudentProfile } from '../types';
import {
  ProjectIdea,
  ProjectRole,
  TeamChemistryReport,
  TeamMatchStrategyId,
  TeamSuggestion,
} from '../types/teamBuilder';

type BuilderStep = 'idea' | 'roles' | 'results' | 'chemistry';

interface TeamBuilderPageProps {
  onNavigate?: (route: AppRoute) => void;
}

const STEPS: Array<{ id: BuilderStep; label: string }> = [
  { id: 'idea', label: '1. Project Idea' },
  { id: 'roles', label: '2. Role Breakdown' },
  { id: 'results', label: '3. Team Results' },
  { id: 'chemistry', label: '4. Chemistry & Lock' },
];

export function TeamBuilderPage({ onNavigate: _onNavigate }: TeamBuilderPageProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentStudent } = useCurrentStudent();

  const [step, setStep] = useState<BuilderStep>('idea');
  const [idea, setIdea] = useState<ProjectIdea | null>(null);
  const [roles, setRoles] = useState<ProjectRole[]>([]);
  const [suggestions, setSuggestions] = useState<TeamSuggestion[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<TeamSuggestion | null>(null);
  const [chemistry, setChemistry] = useState<TeamChemistryReport | null>(null);
  const [teamName, setTeamName] = useState('');

  const [womenOnlyOnly, setWomenOnlyOnly] = useState(false);
  const [strategyId, setStrategyId] = useState<TeamMatchStrategyId>('project_synergy');

  const [isInitializing, setIsInitializing] = useState(true);
  const [isFindingTeams, setIsFindingTeams] = useState(false);
  const [isLoadingChemistry, setIsLoadingChemistry] = useState(false);
  const [isLocking, setIsLocking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRolesForIdea = useCallback(
    async (activeIdea: ProjectIdea) => {
      setError(null);
      const generated = await roleService.generateRolesForIdea(activeIdea, currentStudent);
      setRoles(generated);
      setTeamName(activeIdea.title);
      setStep('roles');
    },
    [currentStudent]
  );

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      setIsInitializing(true);
      try {
        const active = await ideaService.getActiveIdea();
        if (cancelled) return;
        if (active) {
          setIdea(active);
          await loadRolesForIdea(active);
        } else {
          setStep('idea');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load active project idea.');
        }
      } finally {
        if (!cancelled) setIsInitializing(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [loadRolesForIdea]);

  const runTeamSearch = useCallback(
    async (
      targetIdea: ProjectIdea,
      targetRoles: ProjectRole[],
      nextWomenOnly: boolean,
      nextStrategy: TeamMatchStrategyId
    ) => {
      setIsFindingTeams(true);
      setError(null);
      try {
        await roleService.saveRolesForIdea(targetIdea.id, targetRoles);
        const found = await teamMatchService.findTeams({
          idea: targetIdea,
          roles: targetRoles,
          currentStudent,
          womenOnlyOnly: nextWomenOnly,
          strategyId: nextStrategy,
        });
        setSuggestions(found);
        setStep('results');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to match candidate teams.');
      } finally {
        setIsFindingTeams(false);
      }
    },
    [currentStudent]
  );

  const runChemistryCheck = useCallback(async (team: TeamSuggestion) => {
    setIsLoadingChemistry(true);
    setError(null);
    try {
      const report = await chemistryService.evaluateTeamChemistry(
        team.id,
        team.members.map((m) => m.student)
      );
      setChemistry(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to evaluate team chemistry.');
    } finally {
      setIsLoadingChemistry(false);
    }
  }, []);

  const handleIdeaCreated = async (created: ProjectIdea) => {
    setIdea(created);
    setIsInitializing(true);
    try {
      await loadRolesForIdea(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to break down roles.');
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSelectTeam = async (team: TeamSuggestion) => {
    setSelectedSuggestion(team);
    setStep('chemistry');
    await runChemistryCheck(team);
  };

  const handleSwapMember = async (roleId: string, newStudent: StudentProfile) => {
    if (!selectedSuggestion) return;
    const updated = await teamMatchService.swapTeamMember(
      selectedSuggestion,
      roleId,
      newStudent,
      roles,
      currentStudent
    );
    setSelectedSuggestion(updated);
    setSuggestions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    await runChemistryCheck(updated);
    toast.info('Member Swapped', `Assigned ${newStudent.name} and recalculated chemistry.`);
  };

  const handleLockTeam = async () => {
    if (!idea || !selectedSuggestion) return;
    const creator = currentStudent || selectedSuggestion.members[0]?.student;
    if (!creator) {
      toast.error('Creator Missing', 'Sign in to lock a team and send invites.');
      return;
    }

    setIsLocking(true);
    try {
      const createdTeam = await teamService.lockTeamWithInvites({
        teamName,
        idea,
        roles,
        suggestion: selectedSuggestion,
        creator,
        chemistry,
      });
      toast.success(
        'Team Locked & Invites Sent',
        `${createdTeam.name} created in Teams. Teammates must accept invites before joining.`
      );
      navigate(`/teams?teamId=${encodeURIComponent(createdTeam.id)}`);
    } catch (err) {
      toast.error('Unable to lock team', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setIsLocking(false);
    }
  };

  const currentStepIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="min-h-screen py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        <div className="space-y-8">
          {/* Top Header & Progress */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#1A1F26]">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                PROJECT-DRIVEN TEAM BUILDER
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Build Your Project Squad
              </h1>
            </div>

            <nav aria-label="Team builder steps" className="flex flex-wrap gap-2">
              {STEPS.map((s, idx) => {
                const isActive = s.id === step;
                const isDone = idx < currentStepIndex;
                return (
                  <span
                    key={s.id}
                    aria-current={isActive ? 'step' : undefined}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border ${
                      isActive
                        ? 'bg-[#2563FF]/20 border-[#2563FF] text-white font-semibold'
                        : isDone
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-[#0B0D10] border-[#1A1F26] text-[#8E97A4]'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3" aria-hidden="true" />}
                    {s.label}
                  </span>
                );
              })}
            </nav>
          </div>

          {isInitializing ? (
            <div className="py-16">
              <LoadingState label="Preparing your project-driven team builder..." />
            </div>
          ) : error && step === 'idea' ? (
            <ErrorState
              title="Team Builder Initialization Error"
              message={error}
              onRetry={() => setError(null)}
            />
          ) : step === 'idea' || !idea ? (
            <ProjectIdeaBuilderCard initialIdea={idea} onIdeaCreated={handleIdeaCreated} />
          ) : step === 'roles' ? (
            <RoleBreakdownStep
              idea={idea}
              roles={roles}
              currentStudentId={currentStudent?.id}
              isFindingTeams={isFindingTeams}
              onChangeRoles={setRoles}
              onEditIdea={() => setStep('idea')}
              onFindTeams={() => runTeamSearch(idea, roles, womenOnlyOnly, strategyId)}
            />
          ) : step === 'results' ? (
            <TeamResultsStep
              suggestions={suggestions}
              currentStudent={currentStudent}
              womenOnlyOnly={womenOnlyOnly}
              strategyId={strategyId}
              isLoading={isFindingTeams}
              error={error}
              onToggleWomenOnly={(next) => {
                setWomenOnlyOnly(next);
                runTeamSearch(idea, roles, next, strategyId);
              }}
              onChangeStrategy={(nextStrategy) => {
                setStrategyId(nextStrategy);
                runTeamSearch(idea, roles, womenOnlyOnly, nextStrategy);
              }}
              onSelectTeam={handleSelectTeam}
              onBackToRoles={() => setStep('roles')}
              onRetry={() => runTeamSearch(idea, roles, womenOnlyOnly, strategyId)}
            />
          ) : selectedSuggestion ? (
            <ChemistryCheckStep
              suggestion={selectedSuggestion}
              chemistry={chemistry}
              teamName={teamName}
              isLoadingChemistry={isLoadingChemistry}
              isLocking={isLocking}
              error={error}
              onChangeTeamName={setTeamName}
              onSwapMember={handleSwapMember}
              onLockTeam={handleLockTeam}
              onBackToResults={() => setStep('results')}
              onRetryChemistry={() => runChemistryCheck(selectedSuggestion)}
            />
          ) : null}
        </div>
      </Container>
    </div>
  );
}
