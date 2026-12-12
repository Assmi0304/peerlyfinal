import React from 'react';
import { ShieldCheck, Sparkles, ArrowLeft, Check, Users } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { LoadingState } from '../ui/LoadingState';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState } from '../ui/ErrorState';
import { StudentProfile } from '../../types';
import { TeamMatchStrategyId, TeamSuggestion } from '../../types/teamBuilder';

export interface TeamResultsStepProps {
  suggestions: TeamSuggestion[];
  currentStudent?: StudentProfile | null;
  womenOnlyOnly: boolean;
  strategyId: TeamMatchStrategyId;
  isLoading: boolean;
  error: string | null;
  onToggleWomenOnly: (next: boolean) => void;
  onChangeStrategy: (strategyId: TeamMatchStrategyId) => void;
  onSelectTeam: (suggestion: TeamSuggestion) => void;
  onBackToRoles: () => void;
  onRetry: () => void;
}

const BREAKDOWN_LABELS: Array<{
  key: keyof TeamSuggestion['breakdown'];
  label: string;
}> = [
  { key: 'skillCoverage', label: 'Skill coverage' },
  { key: 'similarity', label: 'Similarity' },
  { key: 'scheduleFit', label: 'Schedule fit' },
  { key: 'workStyle', label: 'Work style' },
  { key: 'evidence', label: 'Evidence' },
];

export const TeamResultsStep: React.FC<TeamResultsStepProps> = ({
  suggestions,
  currentStudent,
  womenOnlyOnly,
  strategyId,
  isLoading,
  error,
  onToggleWomenOnly,
  onChangeStrategy,
  onSelectTeam,
  onBackToRoles,
  onRetry,
}) => {
  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1A1F26]">
        <div>
          <h3 className="text-xl font-bold text-white">Suggested Teams</h3>
          <p className="text-xs sm:text-sm text-[#A7ADB5] mt-0.5">
            Compare top complete teams side-by-side, inspect formula breakdowns, and run a chemistry check before locking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Strategy Selector */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0D10] border border-[#1A1F26]" role="group" aria-label="Matching strategy">
            <button
              type="button"
              aria-pressed={strategyId === 'project_synergy'}
              onClick={() => onChangeStrategy('project_synergy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                strategyId === 'project_synergy'
                  ? 'bg-[#2563FF] text-white font-semibold'
                  : 'text-[#A7ADB5] hover:text-white'
              }`}
            >
              Project Synergy
            </button>
            <button
              type="button"
              aria-pressed={strategyId === 'pairwise_baseline'}
              onClick={() => onChangeStrategy('pairwise_baseline')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                strategyId === 'pairwise_baseline'
                  ? 'bg-[#2563FF] text-white font-semibold'
                  : 'text-[#A7ADB5] hover:text-white'
              }`}
            >
              Pairwise Baseline
            </button>
          </div>

          {/* Women-Only Opt-In Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={womenOnlyOnly}
            onClick={() => onToggleWomenOnly(!womenOnlyOnly)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
              womenOnlyOnly
                ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-white font-semibold'
                : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:text-white hover:border-white/25'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
            <span>Women-only team</span>
          </button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={onBackToRoles}
          >
            Edit Roles
          </Button>
        </div>
      </div>

      {/* Opt-In Transparency Notice */}
      {womenOnlyOnly && (
        <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#38BDF8]/30 text-xs text-[#A7ADB5] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            <strong className="text-white">Women-Only Filter Active:</strong> Only students who explicitly opted in on their profile are eligible.
          </span>
          {currentStudent && !currentStudent.womenOnlyTeamOptIn && (
            <span className="text-[#38BDF8] font-mono">
              Note: Your profile is not opted in; enable opt-in in Profile Preferences to join directly.
            </span>
          )}
        </div>
      )}

      {/* Loading / Error / Empty / Results */}
      {isLoading ? (
        <div className="py-12">
          <LoadingState label="Scoring role coverage, schedule overlap, and work-style synergy..." />
        </div>
      ) : error ? (
        <ErrorState title="Could not generate teams" message={error} onRetry={onRetry} />
      ) : suggestions.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6 text-[#8E97A4]" />}
          title="No matching teams found"
          description={
            womenOnlyOnly
              ? 'No complete squads matched with the current Women-only opt-in filter and role constraints.'
              : 'Adjust your role skills or add more roles to generate team suggestions.'
          }
          actionLabel={womenOnlyOnly ? 'Clear Women-Only Filter' : 'Back to Role Breakdown'}
          onAction={womenOnlyOnly ? () => onToggleWomenOnly(false) : onBackToRoles}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {suggestions.map((suggestion) => (
            <Card
              key={suggestion.id}
              variant="default"
              className="p-5 sm:p-6 border-[#1A1F26] flex flex-col justify-between gap-5 hover:border-[#2563FF]/50 transition-colors"
            >
              <div className="space-y-5">
                {/* Team Title + Compatibility % */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#1A1F26]">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <Badge variant="tech" size="sm">{suggestion.strategyLabel}</Badge>
                      {suggestion.isWomenOnlyEligible && (
                        <Badge variant="success" size="sm">Women-Only Opt-In</Badge>
                      )}
                    </div>
                    <h4 className="text-lg font-bold text-white">{suggestion.name}</h4>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold font-mono text-emerald-400">
                      {suggestion.overallScore}%
                    </div>
                    <div className="text-[10px] font-mono uppercase text-[#8E97A4]">
                      Compatibility
                    </div>
                  </div>
                </div>

                {/* Member Cards */}
                <div className="space-y-2.5">
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
                    Proposed Members ({suggestion.members.length})
                  </span>
                  {suggestion.members.map((member) => (
                    <div
                      key={`${suggestion.id}-${member.roleId}-${member.student.id}`}
                      className="p-3 rounded-xl bg-[#080A0C] border border-[#1A1F26] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          name={member.student.name}
                          seed={member.student.avatarSeed}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                            {member.student.name}
                            {member.isCurrentUser && (
                              <span className="text-[10px] font-mono text-[#38BDF8]">(You)</span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-[#A7ADB5] truncate">
                            {member.roleTitle}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-emerald-400 shrink-0">
                        {member.roleFitScore}% fit
                      </span>
                    </div>
                  ))}
                </div>

                {/* Formula Breakdown Bar */}
                <div className="space-y-2 pt-2 border-t border-[#1A1F26]">
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
                    Compatibility Formula Breakdown
                  </span>
                  <div className="space-y-1.5">
                    {BREAKDOWN_LABELS.map((item) => {
                      const val = suggestion.breakdown[item.key];
                      return (
                        <div key={item.key} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#A7ADB5]">{item.label}</span>
                            <span className="font-mono text-white">{val}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#11151A] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#2563FF] to-[#38BDF8]"
                              style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Why This Team */}
                <div className="space-y-2 pt-2 border-t border-[#1A1F26]">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E97A4] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                    Why this team
                  </span>
                  <ul className="space-y-1.5">
                    {suggestion.reasons.map((reason, idx) => (
                      <li key={idx} className="text-xs text-[#A7ADB5] flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => onSelectTeam(suggestion)}
              >
                Inspect Chemistry
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
