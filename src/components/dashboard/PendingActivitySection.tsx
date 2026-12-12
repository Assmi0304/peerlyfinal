import React from 'react';
import { 
  Bell, 
  UserPlus, 
  Check, 
  X, 
  ShieldCheck, 
  Users, 
  ArrowRight,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Connection, Notification, AppRoute } from '../../types';

export interface PendingActivitySectionProps {
  pendingConnections: Connection[];
  notifications: Notification[];
  onAcceptConnection: (connectionId: string, studentName: string) => void;
  onDeclineConnection: (connectionId: string, studentName: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export const PendingActivitySection: React.FC<PendingActivitySectionProps> = ({
  pendingConnections,
  notifications,
  onAcceptConnection,
  onDeclineConnection,
  onNavigate,
}) => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1A1F26]">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-purple-400" />
          <h3 className="font-bold text-white text-sm">
            Pending Activity
          </h3>
        </div>
        <span className="text-[11px] font-mono text-[#8E97A4]">
          {pendingConnections.length + notifications.filter(n => !n.read).length} PENDING
        </span>
      </div>

      {/* Inbound Connection Requests */}
      {pendingConnections.length > 0 && (
        <div className="space-y-2.5">
          <span className="text-[11px] font-mono uppercase text-[#8E97A4] block">
            Inbound Connection Requests
          </span>

          {pendingConnections.map((conn) => {
            const student = conn.student;
            if (!student) return null;

            return (
              <div
                key={conn.id}
                className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    name={student.name}
                    seed={student.avatarSeed}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-white truncate">
                      {student.name}
                    </h4>
                    <p className="text-[11px] text-[#8E97A4] font-mono truncate">
                      {student.branch} • {student.year}
                    </p>
                  </div>
                </div>

                {conn.note && (
                  <p className="text-xs text-[#A7ADB5] italic bg-[#050709] p-2 rounded-lg border border-[#141920]">
                    "{conn.note}"
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => onAcceptConnection(conn.id, student.name)}
                    icon={<Check className="w-3.5 h-3.5" />}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => onDeclineConnection(conn.id, student.name)}
                    className="text-[#8E97A4] hover:text-rose-400"
                    icon={<X className="w-3.5 h-3.5" />}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Alerts / Notifications */}
      <div className="space-y-2.5 pt-2">
        <span className="text-[11px] font-mono uppercase text-[#8E97A4] block">
          Recent Notifications
        </span>

        <div className="space-y-2">
          {notifications.slice(0, 3).map((n) => (
            <div
              key={n.id}
              onClick={() => n.actionUrl && onNavigate(n.actionUrl as AppRoute)}
              className="p-3 rounded-xl bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/30 transition-all cursor-pointer text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  {n.type === 'match_alert' && <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />}
                  {n.type === 'team_invite' && <Users className="w-3.5 h-3.5 text-amber-400" />}
                  {n.type === 'message' && <MessageSquare className="w-3.5 h-3.5 text-purple-400" />}
                  {n.type === 'system' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
                  <span className="truncate">{n.title}</span>
                </div>
                {!n.read && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563FF] shrink-0 mt-1" />
                )}
              </div>
              <p className="text-[11px] text-[#A7ADB5] mt-1 line-clamp-2 leading-relaxed">
                {n.body}
              </p>
              <span className="text-[10px] font-mono text-[#8E97A4] mt-1.5 block">
                {n.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
