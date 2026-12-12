import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  UserPlus, 
  MessageSquare, 
  CheckCircle2, 
  GraduationCap,
  ArrowUpRight
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { MatchScore } from '../ui/MatchScore';
import { Match, StudentProfile, AppRoute } from '../../types';

export interface RecommendedPeersSectionProps {
  matches: Match[];
  onConnect: (student: StudentProfile) => void;
  onMessage: (student: StudentProfile) => void;
  onViewProfile: (student: StudentProfile) => void;
  connectedIds: Set<string>;
  onNavigate: (route: AppRoute) => void;
}

export const RecommendedPeersSection: React.FC<RecommendedPeersSectionProps> = ({
  matches,
  onConnect,
  onMessage,
  onViewProfile,
  connectedIds,
  onNavigate,
}) => {
  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#2563FF]/15 border border-[#2563FF]/30 text-[#38BDF8]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Recommended for you
            </h2>
            <p className="text-xs text-[#A7ADB5]">
              High-synergy peers curated by Peerly AI matching algorithms
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('/matches')}
          className="text-xs font-mono text-[#38BDF8] hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
        >
          View all matches <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid of Recommended Matches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {matches.map((m) => {
          const student = m.targetStudent;
          if (!student) return null;
          const isConnected = connectedIds.has(student.id);

          return (
            <Card
              key={m.id}
              variant="ai"
              className="p-5 sm:p-6 flex flex-col justify-between border-[#2563FF]/20 hover:border-[#2563FF]/50 transition-all duration-300 shadow-sm"
            >
              <div>
                {/* Header: Avatar, Name, Branch & MatchScore */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar
                      name={student.name}
                      seed={student.avatarSeed}
                      bgColor={student.avatarBgColor}
                      size="lg"
                      status={student.availability === 'Actively Looking' ? 'online' : 'away'}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white text-base truncate">
                          {student.name}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#8E97A4] font-mono mt-0.5">
                        <GraduationCap className="w-3.5 h-3.5 text-[#2563FF] shrink-0" />
                        <span className="truncate">{student.branch} • {student.year}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <MatchScore score={m.overallScore} mode="ai" size="sm" />
                  </div>
                </div>

                {/* Compatibility explanation */}
                <p className="text-xs text-[#D1D5DB] mt-3.5 line-clamp-2 leading-relaxed bg-[#000000]/40 p-2.5 rounded-xl border border-[#141920]">
                  {m.explanation}
                </p>

                {/* Skills Preview */}
                <div className="flex flex-wrap gap-1.5 mt-3.5">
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

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-[#1A1F26] flex items-center justify-between gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewProfile(student)}
                  className="text-[#A7ADB5] hover:text-white"
                  icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                  iconPosition="right"
                >
                  Profile
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onMessage(student)}
                    icon={<MessageSquare className="w-3.5 h-3.5" />}
                  >
                    Message
                  </Button>

                  <Button
                    variant={isConnected ? 'outline' : 'primary'}
                    size="sm"
                    onClick={() => onConnect(student)}
                    disabled={isConnected}
                    icon={isConnected ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <UserPlus className="w-3.5 h-3.5" />}
                  >
                    {isConnected ? 'Connected' : 'Connect'}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
