import React from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  UserPlus, 
  Clock, 
  MessageSquare,
  GraduationCap
} from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { MatchScore } from '../ui/MatchScore';
import { Match, StudentProfile } from '../../types';

interface MatchAnalysisModalProps {
  match: Match | null;
  isOpen: boolean;
  onClose: () => void;
  isConnected: boolean;
  isPending: boolean;
  onConnect: (match: Match) => void;
  onMessage?: (student: StudentProfile) => void;
}

export const MatchAnalysisModal: React.FC<MatchAnalysisModalProps> = ({
  match,
  isOpen,
  onClose,
  isConnected,
  isPending,
  onConnect,
  onMessage,
}) => {
  if (!match || !match.targetStudent) return null;

  const student = match.targetStudent;
  const dimensions = match.dimensionScores || {
    skillsSynergy: match.skillCompatibility,
    roleCompatibility: match.roleCompatibility,
    interestOverlap: 75,
    projectGoals: 80,
    scheduleFit: match.availabilityCompatibility,
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Synergy Analysis: ${student.name}`}
      description={`${match.overallScore}% Deterministic Compatibility Profile`}
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
          <div className="flex items-center gap-2">
            {onMessage && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onMessage(student);
                  onClose();
                }}
                icon={<MessageSquare className="w-3.5 h-3.5" />}
              >
                Message
              </Button>
            )}
            <Button
              variant={isConnected ? 'outline' : isPending ? 'secondary' : 'primary'}
              size="sm"
              disabled={isConnected || isPending}
              onClick={() => {
                onConnect(match);
              }}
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
          </div>
        </div>
      }
    >
      <div className="space-y-6 pt-2 text-white">
        {/* Profile preview header */}
        <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#000000] border border-[#1E293B]">
          <div className="flex items-center gap-3.5">
            <Avatar
              name={student.name}
              seed={student.avatarSeed}
              bgColor={student.avatarBgColor}
              size="lg"
              status={student.availability === 'Actively Looking' ? 'online' : 'away'}
            />
            <div>
              <h3 className="font-bold text-lg text-white">{student.name}</h3>
              <p className="text-xs font-mono text-[#38BDF8] flex items-center gap-1.5 mt-0.5">
                <GraduationCap className="w-3.5 h-3.5" />
                {student.branch} • {student.year} • {student.college}
              </p>
              <p className="text-xs text-[#A7ADB5] mt-1 line-clamp-1">{student.headline}</p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <MatchScore score={match.overallScore} mode="ai" size="md" />
          </div>
        </div>

        {/* 5-Dimension Diagnostic Matrix */}
        <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1E293B] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-[#38BDF8] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              DIMENSION SCORING MATRIX
            </span>
            <span className="text-[11px] font-mono text-[#8E97A4]">WEIGHTED 100%</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div className="p-3 rounded-lg bg-[#000000] border border-[#141920]">
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Skills Synergy (30%)</span>
                <span className="text-white font-bold">{dimensions.skillsSynergy}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2563FF] to-[#38BDF8] rounded-full"
                  style={{ width: `${dimensions.skillsSynergy}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#000000] border border-[#141920]">
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Role Compatibility (25%)</span>
                <span className="text-white font-bold">{dimensions.roleCompatibility}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#3B82F6] to-indigo-400 rounded-full"
                  style={{ width: `${dimensions.roleCompatibility}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#000000] border border-[#141920]">
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Interest Overlap (20%)</span>
                <span className="text-white font-bold">{dimensions.interestOverlap}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-rose-400 rounded-full"
                  style={{ width: `${dimensions.interestOverlap}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#000000] border border-[#141920]">
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Project Goals (15%)</span>
                <span className="text-white font-bold">{dimensions.projectGoals}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full"
                  style={{ width: `${dimensions.projectGoals}%` }}
                />
              </div>
            </div>

            <div className="sm:col-span-2 p-3 rounded-lg bg-[#000000] border border-[#141920]">
              <div className="flex justify-between text-xs font-mono text-[#A7ADB5] mb-1">
                <span>Schedule Fit / Availability (10%)</span>
                <span className="text-white font-bold">{dimensions.scheduleFit}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#141920] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  style={{ width: `${dimensions.scheduleFit}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Strengths */}
        <div>
          <h4 className="text-xs font-mono uppercase text-emerald-400 mb-2.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> IDENTIFIED COLLABORATIVE STRENGTHS
          </h4>
          <div className="space-y-2">
            {match.analysis.strengths.map((s, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#000000] border border-[#141920] text-xs text-[#D1D5DB] leading-relaxed flex items-start gap-2.5"
              >
                <span className="text-emerald-400 text-sm leading-none mt-0.5">✓</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Considerations & Gaps */}
        {match.analysis.potentialGaps.length > 0 && (
          <div>
            <h4 className="text-xs font-mono uppercase text-amber-400 mb-2.5 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" /> CONSIDERATIONS & TEAM DYNAMICS
            </h4>
            <div className="space-y-2">
              {match.analysis.potentialGaps.map((g, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#000000] border border-[#141920] text-xs text-[#D1D5DB] leading-relaxed flex items-start gap-2.5"
                >
                  <span className="text-amber-400 text-sm leading-none mt-0.5">!</span>
                  <span>{g}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendation Note */}
        <div className="p-4 rounded-xl bg-[#2563FF]/10 border border-[#2563FF]/30 space-y-1.5">
          <h4 className="text-xs font-mono text-[#38BDF8] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            COLLABORATION RECOMMENDATION
          </h4>
          <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
            {match.analysis.recommendationNote}
          </p>
        </div>
      </div>
    </Dialog>
  );
};
