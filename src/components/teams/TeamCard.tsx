import React from 'react';
import {
  Target,
  Calendar,
  CheckCircle2,
  Circle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Team } from '../../types';

export interface TeamCardProps {
  team: Team;
  onApply: (team: Team) => void;
  onOpenRoom: (teamId: string) => void;
}

export const TeamCard: React.FC<TeamCardProps> = ({ team, onApply, onOpenRoom }) => {
  const pendingInvitesCount = (team.invites || []).filter(
    (i) => i.status === 'pending'
  ).length;

  return (
    <Card
      variant="default"
      className="p-6 sm:p-7 border-[#1A1F26] flex flex-col justify-between hover:border-[#2563FF]/40 transition-colors"
    >
      <div>
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1A1F26]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-white">{team.name}</h3>
              <Badge variant="tech" size="sm">
                {team.domain || team.category}
              </Badge>
              {pendingInvitesCount > 0 && (
                <Badge variant="warning" size="sm">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  {pendingInvitesCount} pending invite{pendingInvitesCount > 1 ? 's' : ''}
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 font-medium">{team.tagline}</p>
          </div>

          <div className="text-right shrink-0">
            <div className="text-xs font-mono text-[#8E97A4]">STRENGTH</div>
            <div className="text-lg font-bold font-mono text-emerald-400">
              {team.strengthScore}%
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-[#8E97A4] mt-3">
          {team.targetCompetition && (
            <span className="flex items-center gap-1 text-[#3B82FF]">
              <Target className="w-3.5 h-3.5" aria-hidden="true" /> {team.targetCompetition}
            </span>
          )}
          {team.meetingSchedule && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> {team.meetingSchedule}
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm text-[#A7ADB5] mt-3 leading-relaxed">
          {team.description}
        </p>

        <div className="mt-5">
          <div className="text-xs font-mono uppercase text-[#8E97A4] mb-2.5">
            Confirmed Members ({team.members.length}):
          </div>
          <div className="flex flex-wrap gap-2">
            {(team.members || []).map((member) => (
              <div
                key={member.studentId}
                className="flex items-center gap-2 p-2 rounded-lg bg-[#0B0D10] border border-[#1A1F26]"
              >
                <Avatar
                  name={member?.name || 'Member'}
                  seed={member?.avatarSeed}
                  size="sm"
                />
                <div>
                  <div className="text-xs font-semibold text-white flex items-center gap-1">
                    {member?.name || 'Member'}
                    {member?.isLead && <span className="text-[10px] text-[#3B82FF] font-mono">(Lead)</span>}
                  </div>
                  <div className="text-[10px] font-mono text-[#8E97A4]">{member?.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {team.lookingForRoles.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-[#1A1F26]">
            <div className="text-xs font-mono uppercase text-[#8E97A4] mb-2">
              Recruiting for Roles ({team.openSpots} open spots):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {team.lookingForRoles.map((role) => (
                <Badge key={role} variant="primary" size="sm">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {team.milestones && team.milestones.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[#1A1F26] space-y-1.5">
            <div className="text-xs font-mono uppercase text-[#8E97A4] mb-1">
              Project Roadmap:
            </div>
            {team.milestones.slice(0, 2).map((m) => (
              <div key={m.id} className="flex items-center justify-between text-xs font-mono">
                <span className="flex items-center gap-1.5 text-[#A7ADB5]">
                  {m.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-[#8E97A4]" aria-hidden="true" />
                  )}
                  {m.title}
                </span>
                <span className="text-[#8E97A4]">{m.dueDate}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-5 mt-5 border-t border-[#1A1F26]">
        <span className="text-xs font-mono text-[#8E97A4]">
          Created {team.createdAt}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onApply(team)}>
            Apply to Team
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<ArrowRight className="w-3.5 h-3.5" />}
            iconPosition="right"
            onClick={() => onOpenRoom(team.id)}
          >
            Open Team Room
          </Button>
        </div>
      </div>
    </Card>
  );
};
