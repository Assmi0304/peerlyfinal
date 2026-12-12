import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { LoadingState } from '../ui/LoadingState';
import { ErrorState } from '../ui/ErrorState';
import { StudentProfile } from '../../types';
import {
  TeamChemistryReport,
  TeamSuggestedMember,
  TeamSuggestion,
} from '../../types/teamBuilder';

export interface ChemistryCheckStepProps {
  suggestion: TeamSuggestion;
  chemistry: TeamChemistryReport | null;
  teamName: string;
  isLoadingChemistry: boolean;
  isLocking: boolean;
  error: string | null;
  onChangeTeamName: (name: string) => void;
  onSwapMember: (roleId: string, newStudent: StudentProfile) => Promise<void>;
  onLockTeam: () => Promise<void>;
  onBackToResults: () => void;
  onRetryChemistry: () => void;
}

export const ChemistryCheckStep: React.FC<ChemistryCheckStepProps> = ({
  suggestion,
  chemistry,
  teamName,
  isLoadingChemistry,
  isLocking,
  error,
  onChangeTeamName,
  onSwapMember,
  onLockTeam,
  onBackToResults,
  onRetryChemistry,
}) => {
  const [swapTargetMember, setSwapTargetMember] = useState<TeamSuggestedMember | null>(null);
  const [isSwapping, setIsSwapping] = useState(false);

  const handleSelectReplacement = async (candidate: StudentProfile) => {
    if (!swapTargetMember) return;
    setIsSwapping(true);
    try {
      await onSwapMember(swapTargetMember.roleId, candidate);
      setSwapTargetMember(null);
    } finally {
      setIsSwapping(false);
    }
  };

  const replacementPool = swapTargetMember
    ? suggestion.swapPoolByRole[swapTargetMember.roleId] || []
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1A1F26]">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
            PRE-LOCK CHEMISTRY CHECK
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
            {suggestion.name} — Work Style &amp; Schedule Overlap
          </h3>
          <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1">
            Review pair alignment before locking. Locking sends consent invites—nobody joins the confirmed roster until they accept.
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={onBackToResults}
        >
          Back to Results
        </Button>
      </div>

      {/* Team Members + Swap Controls */}
      <Card variant="default" className="p-5 border-[#1A1F26] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
            Team Roster Blueprint ({suggestion.members.length})
          </h4>
          <span className="text-xs font-mono text-[#8E97A4]">
            Overall Match: <strong className="text-emerald-400">{suggestion.overallScore}%</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestion.members.map((member) => {
            const hasReplacements = (suggestion.swapPoolByRole[member.roleId] || []).length > 0;
            return (
              <div
                key={`${member.roleId}-${member.student.id}`}
                className="p-3.5 rounded-xl bg-[#080A0C] border border-[#1A1F26] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={member.student.name} seed={member.student.avatarSeed} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {member.student.name}
                    </div>
                    <div className="text-xs font-mono text-[#38BDF8] truncate">
                      {member.roleTitle}
                    </div>
                    <div className="text-[11px] text-[#8E97A4] truncate">
                      {member.student.workStyleProfile?.collaborationMode || 'Hybrid'} •{' '}
                      {member.student.workStyleProfile?.deadlinePace || 'Steady Milestones'}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                  disabled={!hasReplacements || isSwapping}
                  onClick={() => setSwapTargetMember(member)}
                >
                  Swap member
                </Button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Pairwise Chemistry Report */}
      {isLoadingChemistry ? (
        <div className="py-10">
          <LoadingState label="Computing per-pair work style and schedule overlap..." />
        </div>
      ) : error ? (
        <ErrorState title="Chemistry evaluation failed" message={error} onRetry={onRetryChemistry} />
      ) : chemistry ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
              Pairwise Chemistry Breakdown ({chemistry.pairs.length} pairs)
            </h4>
            <Badge
              variant={chemistry.overallChemistryScore >= 78 ? 'success' : 'warning'}
              size="md"
            >
              Team Chemistry: {chemistry.overallChemistryScore}%
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chemistry.pairs.map((pair) => (
              <Card key={pair.pairId} variant="default" className="p-4 border-[#1A1F26] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-white">
                    {pair.memberA.name.split(' ')[0]} &amp; {pair.memberB.name.split(' ')[0]}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-[#38BDF8]">Style {pair.workStyleScore}%</span>
                    <span className="text-emerald-400">Schedule {pair.scheduleOverlapScore}%</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#A7ADB5]">
                  <Calendar className="w-3.5 h-3.5 text-[#8E97A4]" aria-hidden="true" />
                  {pair.sharedSlots.length > 0 ? (
                    <span>Shared slots: {pair.sharedSlots.join(', ')}</span>
                  ) : (
                    <span className="text-amber-400">No shared weekly slots</span>
                  )}
                </div>

                {pair.warnings.length > 0 && (
                  <ul className="space-y-1">
                    {pair.warnings.map((warning, idx) => (
                      <li key={idx} className="text-xs text-amber-400 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {pair.highlights.length > 0 && (
                  <ul className="space-y-1">
                    {pair.highlights.slice(0, 2).map((item, idx) => (
                      <li key={idx} className="text-xs text-emerald-400 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {/* Lock Team Bar */}
      <Card variant="default" className="p-5 border-[#1A1F26] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1 max-w-md">
          <Input
            label="Team Room Name"
            value={teamName}
            onChange={(e) => onChangeTeamName(e.target.value)}
            placeholder="Name your team workspace"
          />
        </div>
        <Button
          type="button"
          variant="primary"
          size="lg"
          isLoading={isLocking}
          icon={<Lock className="w-4 h-4" />}
          onClick={onLockTeam}
          className="w-full sm:w-auto"
        >
          Lock team
        </Button>
      </Card>

      {/* Swap Member Modal */}
      <Dialog
        isOpen={Boolean(swapTargetMember)}
        onClose={() => setSwapTargetMember(null)}
        title={
          swapTargetMember
            ? `Swap Member for ${swapTargetMember.roleTitle}`
            : 'Swap Team Member'
        }
        description="Choose a replacement candidate. Compatibility and pair chemistry will recalculate immediately."
        size="md"
      >
        <div className="space-y-3">
          {replacementPool.length === 0 ? (
            <p className="text-sm text-[#8E97A4]">
              No alternative eligible candidates available for this role under the active filter.
            </p>
          ) : (
            replacementPool.map((candidate) => (
              <div
                key={candidate.id}
                className="p-3.5 rounded-xl bg-[#080A0C] border border-[#1A1F26] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={candidate.name} seed={candidate.avatarSeed} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {candidate.name}
                    </div>
                    <div className="text-xs text-[#A7ADB5] truncate">
                      {candidate.skills.slice(0, 4).join(', ')}
                    </div>
                    <div className="text-[11px] font-mono text-[#8E97A4]">
                      {candidate.workStyleProfile?.collaborationMode || 'Hybrid'} •{' '}
                      {candidate.weeklyAvailability?.slots?.join(', ') || 'Weekends'}
                    </div>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isSwapping}
                  onClick={() => handleSelectReplacement(candidate)}
                >
                  Select
                </Button>
              </div>
            ))
          )}
        </div>
      </Dialog>
    </div>
  );
};
