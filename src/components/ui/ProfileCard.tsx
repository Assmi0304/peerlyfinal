import React from 'react';
import { cn } from '../../lib/utils/cn';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Button } from './Button';
import { MatchScore } from './MatchScore';
import { StudentProfile } from '../../types';
import { Trophy, Code2, GraduationCap, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';

export interface ProfileCardProps {
  profile: StudentProfile;
  onConnect?: (profileId: string) => void;
  onViewProfile?: (profileId: string) => void;
  className?: string;
  showMatchScore?: boolean;
  matchScoreMode?: 'compact' | 'default' | 'ai';
  isConnected?: boolean;
  isPending?: boolean;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  onConnect,
  onViewProfile,
  className,
  showMatchScore = true,
  matchScoreMode = 'default',
  isConnected = false,
  isPending = false,
}) => {
  if (!profile) return null;
  const safeName = profile.name || 'Student';

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between rounded-2xl bg-[#0B0D10] border border-[#1A1F26] p-5 sm:p-6 transition-all duration-300 hover:border-[#2563FF]/40 hover:bg-[#11151A]/80 shadow-sm',
        className
      )}
    >
      {/* Top Header: Avatar + Identity + Match Score */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5">
            <Avatar
              name={safeName}
              seed={profile.avatarSeed}
              bgColor={profile.avatarBgColor}
              size="lg"
              status={profile.availability === 'Actively Looking' ? 'online' : 'away'}
            />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-base font-semibold text-white tracking-tight truncate group-hover:text-white transition-colors">
                  {safeName}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#8E97A4] font-mono mt-0.5">
                <GraduationCap className="w-3.5 h-3.5 shrink-0 text-[#2563FF]" />
                <span className="truncate">{profile.branch} • {profile.year}</span>
              </div>
            </div>
          </div>

          {showMatchScore && profile.matchScore !== undefined && (
            <div className="shrink-0">
              <MatchScore score={profile.matchScore} mode={matchScoreMode} />
            </div>
          )}
        </div>

        {/* Headline / Role Statement */}
        <p className="text-xs text-[#A7ADB5] line-clamp-2 leading-relaxed mb-4">
          {profile.headline}
        </p>

        {/* Skill Badges */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {profile.skills.slice(0, 4).map((skill) => (
            <Badge key={skill} variant="neutral" size="sm">
              {skill}
            </Badge>
          ))}
          {profile.skills.length > 4 && (
            <Badge variant="outline" size="sm">
              +{profile.skills.length - 4}
            </Badge>
          )}
        </div>

        {/* Key Metrics / Verified Activity */}
        <div className="grid grid-cols-2 gap-2 py-3 px-3 rounded-xl bg-[#080A0C] border border-[#141920] mb-5 text-[11px] font-mono text-[#8E97A4]">
          <div className="flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#3B82FF]" />
            <span>{profile.hackathonsCount} Hackathons</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{profile.projectsCount} Projects</span>
          </div>
        </div>
      </div>

      {/* Footer Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-[#141920]">
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          onClick={() => onViewProfile?.(profile.id)}
          icon={<ArrowUpRight className="w-3.5 h-3.5" />}
          iconPosition="right"
        >
          Profile
        </Button>
        <Button
          variant={isConnected ? 'outline' : isPending ? 'secondary' : 'primary'}
          size="sm"
          fullWidth
          disabled={isConnected || isPending}
          onClick={() => onConnect?.(profile.id)}
          icon={
            isConnected ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : isPending ? (
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            ) : undefined
          }
        >
          {isConnected ? 'Connected' : isPending ? 'Requested' : 'Connect'}
        </Button>
      </div>
    </div>
  );
};
