import React from 'react';
import { Check, X, Users, Inbox } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { EmptyState } from '../ui/EmptyState';
import { AppRoute, Connection, StudentProfile } from '../../types';

interface IncomingRequestsTabProps {
  incomingList: Connection[];
  onAccept: (id: string, name: string) => void;
  onDecline: (id: string, name: string) => void;
  onOpenPreview: (student: StudentProfile) => void;
  onNavigate: (route: AppRoute) => void;
}

export const IncomingRequestsTab: React.FC<IncomingRequestsTabProps> = ({
  incomingList,
  onAccept,
  onDecline,
  onOpenPreview,
  onNavigate,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[#1A1F26]">
        <div className="flex items-center gap-2">
          <Inbox className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Incoming Collaboration Requests
          </h2>
        </div>
        <span className="text-xs font-mono text-[#8E97A4]">
          {incomingList.length} PENDING INVITATIONS
        </span>
      </div>

      {incomingList.length > 0 ? (
        <div className="space-y-4">
          {incomingList.map((conn) => {
            const student = conn.student;
            if (!student) return null;

            return (
              <div
                key={conn.id}
                className="p-5 sm:p-6 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <Avatar
                    name={student.name}
                    seed={student.avatarSeed}
                    bgColor={student.avatarBgColor}
                    size="lg"
                    status="online"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-semibold text-white text-base truncate">
                        <button
                          type="button"
                          onClick={() => onOpenPreview(student)}
                          className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded"
                        >
                          {student.name}
                        </button>
                      </h3>
                      <Badge variant="blue" size="sm">
                        Wants to connect
                      </Badge>
                      <span className="text-xs font-mono text-[#8E97A4]">
                        {student.college}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono text-[#60A5FA] mt-0.5">
                      <span>{student.branch}</span>
                      <span aria-hidden="true">•</span>
                      <span>{student.year}</span>
                    </div>

                    {student.headline && (
                      <p className="text-xs text-[#A7ADB5] mt-1.5 line-clamp-1">
                        {student.headline}
                      </p>
                    )}

                    {conn.note && (
                      <div className="mt-3 p-3 rounded-xl bg-[#07090C] border border-[#141920] text-xs text-[#CBD5E1] italic">
                        <span className="font-mono text-[#8E97A4] text-[10px] not-italic block uppercase mb-1">
                          Invitation Note:
                        </span>
                        &ldquo;{conn.note}&rdquo;
                      </div>
                    )}

                    {student.skills && student.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {student.skills.slice(0, 5).map((skill) => (
                          <Badge key={skill} variant="neutral" size="sm">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="text-[11px] font-mono text-[#8E97A4] mt-2.5 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                      <span>{conn.mutualConnectionsCount} mutual connections on campus</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center gap-2.5 shrink-0 self-stretch md:self-center border-t md:border-t-0 pt-3 md:pt-0 border-[#141920]">
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    icon={<Check className="w-3.5 h-3.5" />}
                    onClick={() => onAccept(conn.id, student.name)}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    icon={<X className="w-3.5 h-3.5" />}
                    onClick={() => onDecline(conn.id, student.name)}
                  >
                    Decline
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => onOpenPreview(student)}
                    className="text-[#8E97A4] hover:text-white"
                  >
                    Profile
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No incoming requests"
          description="You are completely caught up on your incoming collaboration requests."
          actionLabel="Discover Peers"
          onAction={() => onNavigate('/discover')}
        />
      )}
    </div>
  );
};
