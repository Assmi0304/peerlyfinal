import React from 'react';
import { Sparkles, Trophy, Briefcase, GraduationCap } from 'lucide-react';
import { StudentProfile } from '../../types';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils/cn';

export interface StudentPreviewCardProps {
  student: StudentProfile;
  className?: string;
  onConnect?: () => void;
  showMatchScore?: boolean;
}

export const StudentPreviewCard: React.FC<StudentPreviewCardProps> = ({
  student,
  className,
  onConnect,
  showMatchScore = true,
}) => {
  if (!student) return null;
  const safeName = student.name || 'Peer Student';
  const initials = safeName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('') || 'P';

  return (
    <div
      className={cn(
        'rounded-2xl bg-[#0B0D10] border border-[#1A1F26] p-6 relative overflow-hidden transition-all duration-300 hover:border-[#2563FF]/50',
        className
      )}
    >
      {/* Top Header: Avatar & Key Badges */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3.5">
          {/* Avatar Identity */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base text-white border border-[#1A1F26] shadow-inner"
            style={{ backgroundColor: student.avatarBgColor || '#1E293B' }}
          >
            {initials}
          </div>

          <div>
            <h4 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              {safeName}
            </h4>
            <div className="flex items-center gap-1.5 text-xs text-[#8E97A4] mt-0.5">
              <GraduationCap size={13} className="text-[#2563FF]" />
              <span className="truncate">{student.branch} • {student.year}</span>
            </div>
          </div>
        </div>

        {/* Match Compatibility Badge */}
        {showMatchScore && student.matchScore && (
          <div className="text-right shrink-0">
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2563FF]/15 border border-[#2563FF]/30 text-[#3B82FF] font-mono font-semibold text-xs">
              <Sparkles size={11} />
              <span>{student.matchScore}% MATCH</span>
            </div>
          </div>
        )}
      </div>

      {/* Headline & Bio */}
      <p className="text-xs font-medium text-[#FFFFFF]/90 mb-1.5 line-clamp-1">
        {student.headline}
      </p>
      <p className="text-xs text-[#8E97A4] mb-4 line-clamp-2 leading-relaxed">
        {student.bio}
      </p>

      {/* Skills Matrix */}
      <div className="mb-4">
        <div className="text-[10px] uppercase font-mono tracking-wider text-[#8E97A4] mb-1.5">
          Verified Skills
        </div>
        <div className="flex flex-wrap gap-1.5">
          {student.skills.slice(0, 4).map((skill) => (
            <Badge key={skill} variant="neutral" size="sm">
              {skill}
            </Badge>
          ))}
          {student.skills.length > 4 && (
            <Badge variant="outline" size="sm">
              +{student.skills.length - 4}
            </Badge>
          )}
        </div>
      </div>

      {/* Activity Indicators */}
      <div className="pt-3.5 border-t border-[#1A1F26] flex items-center justify-between text-xs text-[#8E97A4]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Trophy size={13} className="text-amber-400" />
            <strong className="text-white">{student.hackathonsCount}</strong> hackathons
          </span>
          <span className="flex items-center gap-1">
            <Briefcase size={13} className="text-[#2563FF]" />
            <strong className="text-white">{student.projectsCount}</strong> builds
          </span>
        </div>

        {onConnect && (
          <button
            onClick={onConnect}
            className="text-xs font-semibold uppercase tracking-wider text-[#2563FF] hover:text-white transition-colors"
          >
            Connect →
          </button>
        )}
      </div>
    </div>
  );
};
