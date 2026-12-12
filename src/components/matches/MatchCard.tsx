import React from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  UserPlus, 
  Info, 
  Zap,
  Target,
  Users
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { MatchScore } from '../ui/MatchScore';
import { Match, StudentProfile, AppRoute } from '../../types';

interface MatchCardProps {
  match: Match;
  currentStudentSkills?: string[];
  isConnected: boolean;
  isPending: boolean;
  onConnect: (match: Match) => void;
  onSelectDeepAnalysis: (match: Match) => void;
  onViewProfile?: (student: StudentProfile) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  currentStudentSkills = [],
  isConnected,
  isPending,
  onConnect,
  onSelectDeepAnalysis,
  onViewProfile,
}) => {
  const student = match.targetStudent;
  if (!student) return null;

  const currentSkillSet = new Set(currentStudentSkills.map((s) => s.toLowerCase().trim()));

  const dimensions = match.dimensionScores || {
    skillsSynergy: match.skillCompatibility,
    roleCompatibility: match.roleCompatibility,
    interestOverlap: 75,
    projectGoals: 80,
    scheduleFit: match.availabilityCompatibility,
  };

  return (
    <Card
      variant="ai"
      className="p-6 sm:p-7 relative overflow-hidden transition-all duration-300 border-[#2563FF]/20 hover:border-[#2563FF]/45 shadow-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        {/* Left / Main Section: Profile details, signals, narrative, skills */}
        <div className="flex-1 space-y-4">
          {/* Header row: Avatar, Name, Branch, Year, Availability badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar
                name={student.name}
                seed={student.avatarSeed}
                bgColor={student.avatarBgColor}
                size="lg"
                status={student.availability === 'Actively Looking' ? 'online' : 'away'}
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {student.name}
                  </h3>
                  <Badge variant="tech" size="sm">
                    {student.college}
                  </Badge>
                  {student.availability && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#101F18] text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {student.availability}
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-[#38BDF8] mt-0.5">
                  {student.branch} • {student.year}
                </p>
                <p className="text-xs text-[#A7ADB5] mt-1 line-clamp-1">
                  {student.headline || student.bio}
                </p>
              </div>
            </div>

            {/* Mobile-only score display */}
            <div className="lg:hidden flex items-center justify-between pt-2 border-t border-[#141920]">
              <span className="text-xs font-mono text-[#8E97A4] uppercase">Overall Match</span>
              <MatchScore score={match.overallScore} mode="ai" size="md" />
            </div>
          </div>

          {/* Explainable Matching Signals */}
          {match.matchingSignals && match.matchingSignals.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {match.matchingSignals.slice(0, 3).map((sig, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg bg-[#000000] border border-[#2563FF]/30 text-[#E0E7FF]"
                >
                  {sig.type === 'skill' && <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  {sig.type === 'role' && <Users className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />}
                  {sig.type === 'goal' && <Target className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  {sig.type === 'schedule' && <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                  {sig.type === 'interest' && <Sparkles className="w-3.5 h-3.5 text-pink-400 shrink-0" />}
                  <span className="text-[#93C5FD] font-semibold">{sig.label}:</span>
                  <span className="text-[#D1D5DB] truncate max-w-[280px]">{sig.detail}</span>
                </div>
              ))}
            </div>
          )}

          {/* Plain-Language Explainability Narrative */}
          <div className="p-4 rounded-xl bg-[#000000]/60 border border-[#1E293B] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono text-[#38BDF8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SYNERGY ANALYSIS & EXPLANATION</span>
            </div>
            <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
              {match.explanation}
            </p>
          </div>

          {/* Skills Breakdown: Shared foundation vs Complementary */}
          <div className="space-y-1.5 pt-1">
            <span className="text-xs font-mono text-[#8E97A4] uppercase tracking-wider block">
              Key Technical Capabilities
            </span>
            <div className="flex flex-wrap gap-1.5">
              {student.skills.map((skill) => {
                const isShared = currentSkillSet.has(skill.toLowerCase().trim());
                return (
                  <Badge
                    key={skill}
                    variant={isShared ? 'primary' : 'neutral'}
                    size="sm"
                    className={isShared ? 'border-[#2563FF]/60 shadow-sm' : ''}
                  >
                    {isShared && <span className="mr-1 text-[10px] text-[#93C5FD]">★</span>}
                    {skill}
                  </Badge>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Section: Score Diagnostic Matrix & Direct Actions */}
        <div className="lg:w-84 shrink-0 p-5 rounded-2xl bg-[#0B0D10] border border-[#1E293B] space-y-4">
          <div className="hidden lg:flex items-center justify-between">
            <div>
              <span className="text-xs font-mono uppercase text-[#8E97A4] block">Overall Synergy</span>
              <span className="text-[11px] text-[#A7ADB5]">Deterministic scoring</span>
            </div>
            <MatchScore score={match.overallScore} mode="ai" size="lg" />
          </div>

          {/* Dimension Diagnostics Breakdown */}
          <div className="space-y-2.5 pt-2 border-t border-[#141920]">
            <div>
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Skills Synergy (30%)</span>
                <span className="text-white font-semibold">{dimensions.skillsSynergy}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2563FF] to-[#38BDF8] rounded-full"
                  style={{ width: `${dimensions.skillsSynergy}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Role Compatibility (25%)</span>
                <span className="text-white font-semibold">{dimensions.roleCompatibility}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#3B82F6] to-indigo-400 rounded-full"
                  style={{ width: `${dimensions.roleCompatibility}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Interest Overlap (20%)</span>
                <span className="text-white font-semibold">{dimensions.interestOverlap}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-rose-400 rounded-full"
                  style={{ width: `${dimensions.interestOverlap}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Project Goals (15%)</span>
                <span className="text-white font-semibold">{dimensions.projectGoals}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full"
                  style={{ width: `${dimensions.projectGoals}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Schedule Fit (10%)</span>
                <span className="text-white font-semibold">{dimensions.scheduleFit}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  style={{ width: `${dimensions.scheduleFit}%` }}
                />
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2 pt-2 border-t border-[#141920]">
            <Button
              variant={isConnected ? 'outline' : isPending ? 'secondary' : 'primary'}
              className="w-full"
              size="sm"
              disabled={isConnected || isPending}
              onClick={() => onConnect(match)}
              icon={
                isConnected ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : isPending ? (
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5" />
                )
              }
            >
              {isConnected
                ? 'Connected'
                : isPending
                ? 'Request Sent'
                : `Connect with ${student.name.split(' ')[0]}`}
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="ghost"
                className="w-full text-xs text-[#A7ADB5] hover:text-white"
                size="sm"
                onClick={() => onSelectDeepAnalysis(match)}
                icon={<Info className="w-3.5 h-3.5" />}
              >
                Analysis
              </Button>

              {onViewProfile && (
                <Button
                  variant="ghost"
                  className="w-full text-xs text-[#A7ADB5] hover:text-white"
                  size="sm"
                  onClick={() => onViewProfile(student)}
                  icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                  iconPosition="right"
                >
                  Profile
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
