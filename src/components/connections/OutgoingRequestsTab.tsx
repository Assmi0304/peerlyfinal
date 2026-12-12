import React from 'react';
import { Clock, Send, Undo2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { EmptyState } from '../ui/EmptyState';
import { AppRoute, Connection, StudentProfile } from '../../types';

interface OutgoingRequestsTabProps {
  outgoingList: Connection[];
  onCancel: (id: string, name: string) => void;
  onOpenPreview: (student: StudentProfile) => void;
  onNavigate: (route: AppRoute) => void;
}

export const OutgoingRequestsTab: React.FC<OutgoingRequestsTabProps> = ({
  outgoingList,
  onCancel,
  onOpenPreview,
  onNavigate,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[#1A1F26]">
        <div className="flex items-center gap-2">
          <Send className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Outgoing Requests Awaiting Approval
          </h2>
        </div>
        <span className="text-xs font-mono text-[#8E97A4]">
          {outgoingList.length} AWAITING RESPONSE
        </span>
      </div>

      {outgoingList.length > 0 ? (
        <div className="space-y-3">
          {outgoingList.map((conn) => {
            const student = conn.student;
            if (!student) return null;

            return (
              <div
                key={conn.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar
                    name={student.name}
                    seed={student.avatarSeed}
                    bgColor={student.avatarBgColor}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-white text-sm sm:text-base truncate">
                        <button
                          type="button"
                          onClick={() => onOpenPreview(student)}
                          className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded"
                        >
                          {student.name}
                        </button>
                      </h3>
                      <Badge variant="dark" size="sm">
                        <Clock className="w-3 h-3 text-amber-400 mr-1 inline" aria-hidden="true" />
                        Awaiting Approval
                      </Badge>
                    </div>
                    <p className="text-xs text-[#A7ADB5] truncate mt-0.5">
                      {student.branch} • {student.year} • {student.college}
                    </p>
                    {conn.note && (
                      <p className="text-[11px] text-[#8E97A4] italic mt-1 line-clamp-1">
                        Note: &ldquo;{conn.note}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenPreview(student)}
                    className="text-[#8E97A4] hover:text-white"
                  >
                    Profile
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCancel(conn.id, student.name)}
                    icon={<Undo2 className="w-3.5 h-3.5" />}
                    className="text-rose-400 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50"
                  >
                    Withdraw
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No outgoing requests"
          description="You haven't sent any pending connection requests."
          actionLabel="Find Peers to Connect"
          onAction={() => onNavigate('/discover')}
        />
      )}
    </div>
  );
};
