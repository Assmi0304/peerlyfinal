import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  MessageSquare,
  Plus,
  Send,
  Users,
  XCircle,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Input } from '../ui/Input';
import { TeamRiskCard } from './TeamRiskCard';
import { StudentProfile, Team } from '../../types';

export interface TeamRoomViewProps {
  team: Team;
  currentStudent?: StudentProfile | null;
  onBack: () => void;
  onRespondInvite: (inviteId: string, decision: 'accepted' | 'declined') => Promise<void>;
  onAddTask: (title: string) => Promise<void>;
  onToggleTask: (taskId: string) => Promise<void>;
  onSendChatMessage: (text: string) => Promise<void>;
}

export const TeamRoomView: React.FC<TeamRoomViewProps> = ({
  team,
  onBack,
  onRespondInvite,
  onAddTask,
  onToggleTask,
  onSendChatMessage,
}) => {
  const [taskDraft, setTaskDraft] = useState('');
  const [chatDraft, setChatDraft] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const invites = team.invites || [];
  const tasks = team.tasks || [];
  const chatMessages = team.chatMessages || [];
  const activityFeed = team.activityFeed || [];

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDraft.trim()) return;
    setIsBusy(true);
    try {
      await onAddTask(taskDraft.trim());
      setTaskDraft('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    setIsBusy(true);
    try {
      await onSendChatMessage(chatDraft.trim());
      setChatDraft('');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Room Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#1A1F26]">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#38BDF8] hover:text-white transition-colors cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to All Teams
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{team.name}</h1>
            <Badge variant="tech" size="sm">
              {team.domain || team.category || 'Team Room'}
            </Badge>
            <Badge variant={team.status === 'Active' ? 'success' : 'warning'} size="sm">
              {team.status}
            </Badge>
          </div>
          <p className="text-sm text-[#A7ADB5] max-w-2xl">
            {team.projectIdea || team.description || team.tagline}
          </p>
        </div>

        <div className="text-left md:text-right shrink-0">
          <div className="text-xs font-mono uppercase text-[#8E97A4]">TEAM STRENGTH</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {team.strengthScore || 85}%
          </div>
        </div>
      </div>

      {/* Room Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Area (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Members & Consent-Based Invites */}
          <Card variant="default" className="p-5 sm:p-6 border-[#1A1F26] space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1A1F26]">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2563FF]" aria-hidden="true" />
                Members &amp; Consent Invites
              </h2>
              <span className="text-xs font-mono text-[#8E97A4]">
                {team.members.length} confirmed •{' '}
                {invites.filter((i) => i.status === 'pending').length} pending consent
              </span>
            </div>

            {/* Confirmed Members */}
            <div className="space-y-2.5">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
                Confirmed Team Members ({team.members.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {team.members.map((member) => (
                  <div
                    key={member.studentId}
                    className="p-3 rounded-xl bg-[#080A0C] border border-[#1A1F26] flex items-center gap-3"
                  >
                    <Avatar
                      name={member.name || 'Member'}
                      seed={member.avatarSeed}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate flex items-center gap-1.5">
                        {member.name || 'Team Member'}
                        {member.isLead && (
                          <span className="text-[10px] font-mono text-[#38BDF8]">(Lead)</span>
                        )}
                      </div>
                      <div className="text-xs font-mono text-[#8E97A4] truncate">
                        {member.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Invites Requiring Consent */}
            {invites.length > 0 && (
              <div className="space-y-2.5 pt-3 border-t border-[#1A1F26]">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
                  Member Invites (Consent Required Before Joining)
                </span>
                <div className="space-y-2.5">
                  {invites.map((invite) => (
                    <div
                      key={invite.id}
                      className="p-3.5 rounded-xl bg-[#080A0C] border border-[#1A1F26] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={invite.studentName} seed={invite.avatarSeed} size="sm" />
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {invite.studentName}
                          </div>
                          <div className="text-xs font-mono text-[#A7ADB5]">
                            Invited as {invite.role} • {invite.sentAt}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {invite.status === 'pending' ? (
                          <>
                            <Badge variant="warning" size="sm">
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              Pending Consent
                            </Badge>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => onRespondInvite(invite.id, 'accepted')}
                            >
                              Accept Invite
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => onRespondInvite(invite.id, 'declined')}
                            >
                              Decline
                            </Button>
                          </>
                        ) : invite.status === 'accepted' ? (
                          <Badge variant="success" size="sm">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            Accepted
                          </Badge>
                        ) : (
                          <Badge variant="danger" size="sm">
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                            Declined
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Shared Task List */}
          <Card variant="default" className="p-5 sm:p-6 border-[#1A1F26] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1F26]">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Shared Task List ({tasks.filter((t) => t.completed).length}/{tasks.length})
              </h2>
            </div>

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <p className="text-xs text-[#8E97A4]">No tasks created yet. Add your first sprint task below.</p>
              ) : (
                tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-pressed={task.completed}
                    className="w-full p-3 rounded-xl bg-[#080A0C] border border-[#1A1F26] hover:border-[#2563FF]/40 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#8E97A4] shrink-0" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium truncate ${
                            task.completed ? 'line-through text-[#8E97A4]' : 'text-white'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="text-[11px] font-mono text-[#8E97A4]">
                          {task.assigneeName || 'Unassigned'}
                          {task.roleTag ? ` • ${task.roleTag}` : ''}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[#8E97A4] shrink-0">
                      {task.dueLabel}
                    </span>
                  </button>
                ))
              )}
            </div>

            <form onSubmit={handleTaskSubmit} className="flex items-center gap-2 pt-2">
              <div className="flex-1">
                <Input
                  placeholder="Add shared sprint task..."
                  aria-label="New shared task"
                  value={taskDraft}
                  onChange={(e) => setTaskDraft(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                size="md"
                disabled={isBusy || !taskDraft.trim()}
                icon={<Plus className="w-4 h-4" />}
              >
                Add task
              </Button>
            </form>
          </Card>

          {/* Team Chat */}
          <Card variant="default" className="p-5 sm:p-6 border-[#1A1F26] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1F26]">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                Team Room Chat ({chatMessages.length})
              </h2>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {chatMessages.length === 0 ? (
                <p className="text-xs text-[#8E97A4]">No messages yet. Kick off coordination with your squad.</p>
              ) : (
                chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3 rounded-xl bg-[#080A0C] border border-[#1A1F26] flex items-start gap-3"
                  >
                    <Avatar name={msg.senderName} seed={msg.avatarSeed} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{msg.senderName}</span>
                        <span className="text-[10px] font-mono text-[#8E97A4]">{msg.timestamp}</span>
                      </div>
                      <p className="text-sm text-[#A7ADB5] mt-1">{msg.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleChatSubmit} className="flex items-center gap-2 pt-2">
              <div className="flex-1">
                <Input
                  placeholder="Write a message to your team..."
                  aria-label="Team chat message"
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isBusy || !chatDraft.trim()}
                icon={<Send className="w-4 h-4" />}
              >
                Send
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <TeamRiskCard assessment={team.riskAssessment} />

          {/* Activity Feed */}
          <Card variant="default" className="p-5 border-[#1A1F26] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1F26]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#2563FF]" aria-hidden="true" />
                Activity Feed
              </h3>
              <span className="text-xs font-mono text-[#8E97A4]">LIVE</span>
            </div>

            <div className="space-y-3">
              {activityFeed.length === 0 ? (
                <p className="text-xs text-[#8E97A4]">Team activity will appear here as tasks, invites, and chats update.</p>
              ) : (
                activityFeed.map((item) => (
                  <div
                    key={item.id}
                    className="pb-3 border-b border-[#1A1F26] last:border-b-0 last:pb-0"
                  >
                    <div className="text-xs text-white font-medium">{item.summary}</div>
                    <div className="text-[11px] font-mono text-[#8E97A4] mt-0.5">
                      {item.actorName} • {item.timestamp}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
