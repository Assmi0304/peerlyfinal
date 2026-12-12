import React from 'react';
import { 
  Sparkles, 
  GraduationCap, 
  Trophy, 
  Code2, 
  ThumbsUp, 
  ExternalLink, 
  Github, 
  Linkedin, 
  MessageSquare, 
  UserPlus, 
  CheckCircle2, 
  Clock, 
  Target,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { MatchScore } from '../ui/MatchScore';
import { PeerlyAvatarSVG } from '../avatar/PeerlyAvatarSVG';
import { StudentProfile } from '../../types';

export interface StudentProfilePreviewDialogProps {
  student: StudentProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onConnect: (student: StudentProfile) => void;
  onMessage: (student: StudentProfile) => void;
  onViewFullProfile?: (student: StudentProfile) => void;
  isConnected?: boolean;
  isPending?: boolean;
}

export const StudentProfilePreviewDialog: React.FC<StudentProfilePreviewDialogProps> = ({
  student,
  isOpen,
  onClose,
  onConnect,
  onMessage,
  onViewFullProfile,
  isConnected = false,
  isPending = false,
}) => {
  if (!student) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={student.name}
      description={`${student.branch} • ${student.year}`}
      size="lg"
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="text-[#A7ADB5] hover:text-white"
            >
              Close
            </Button>
            {onViewFullProfile && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onViewFullProfile(student);
                }}
                icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                iconPosition="right"
              >
                Full Profile
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                onMessage(student);
              }}
              icon={<MessageSquare className="w-3.5 h-3.5" />}
            >
              Direct Message
            </Button>
            <Button
              variant={isConnected ? 'outline' : isPending ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => {
                onConnect(student);
              }}
              disabled={isConnected || isPending}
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
              {isConnected ? 'Connected' : isPending ? 'Requested' : 'Connect'}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-6 pt-2">
        {/* Top Header Card */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26]">
          <div className="flex items-center gap-4">
            <div className="p-1 rounded-2xl border border-[#2563FF]/30 bg-[#000000] shrink-0">
              <PeerlyAvatarSVG seed={student.avatarSeed || student.name} size="md" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-white tracking-tight">{student.name}</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563FF]/15 text-[#38BDF8] text-[10px] font-mono border border-[#2563FF]/30">
                  <ShieldCheck className="w-3 h-3" /> VERIFIED
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  student.availability === 'Actively Looking' 
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                    : student.availability === 'Open to Collaboration' 
                    ? 'bg-[#2563FF]/15 text-[#38BDF8] border border-[#2563FF]/30' 
                    : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                }`}>
                  {student.availability}
                </span>
              </div>
              <p className="text-xs text-[#A7ADB5] mt-1 font-medium">{student.headline}</p>
              <div className="flex items-center gap-1.5 text-xs text-[#8E97A4] font-mono mt-1">
                <GraduationCap className="w-3.5 h-3.5 text-[#2563FF]" />
                <span>{student.college}</span>
                <span>•</span>
                <span>{student.branch}</span>
              </div>
            </div>
          </div>

          {student.matchScore && (
            <div className="shrink-0 sm:self-center">
              <MatchScore score={student.matchScore} mode="ai" size="md" />
            </div>
          )}
        </div>

        {/* AI Match Synergy / Reasoning */}
        {student.matchReason && (
          <div className="p-4 rounded-xl bg-[#2563FF]/5 border border-[#2563FF]/20 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono text-[#38BDF8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI COMPATIBILITY ANALYSIS</span>
            </div>
            <p className="text-xs text-[#A7ADB5] leading-relaxed">
              {student.matchReason}
            </p>
          </div>
        )}

        {/* Bio & Goals */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4]">
            Collaboration Narrative & Ambition
          </h4>
          <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
            {student.bio}
          </p>
          {student.goals && student.goals.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-[#080A0C] border border-[#141920] space-y-1.5">
              <span className="text-[11px] font-mono text-[#8E97A4] flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-[#2563FF]" /> ACTIVE TARGETS
              </span>
              <ul className="text-xs text-[#A7ADB5] space-y-1 list-disc list-inside">
                {student.goals.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Skills & Roles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-2.5">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4]">
              Verified Tech & Design Skills
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {student.skills.map((skill) => (
                <Badge key={skill} variant="tech" size="sm">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-2.5">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4]">
              Preferred Collaboration Roles
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {student.preferredRoles.map((role) => (
                <Badge key={role} variant="dark" size="sm">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Stats Row */}
        <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-center font-mono">
          <div>
            <div className="text-[11px] text-[#8E97A4] flex items-center justify-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> HACKATHONS
            </div>
            <div className="text-xl font-bold text-white mt-1">{student.hackathonsCount}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#8E97A4] flex items-center justify-center gap-1">
              <Code2 className="w-3 h-3 text-emerald-400" /> PROJECTS
            </div>
            <div className="text-xl font-bold text-white mt-1">{student.projectsCount}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#8E97A4] flex items-center justify-center gap-1">
              <ThumbsUp className="w-3 h-3 text-[#38BDF8]" /> ENDORSEMENTS
            </div>
            <div className="text-xl font-bold text-[#38BDF8] mt-1">{student.endorsementsCount || 12}</div>
          </div>
        </div>

        {/* Featured Projects if any */}
        {student.projects && student.projects.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4]">
              Featured Campus Builds & Repositories
            </h4>
            <div className="space-y-2.5">
              {student.projects.map((proj) => (
                <div 
                  key={proj.id} 
                  className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-white">{proj.title}</span>
                      <span className="text-[11px] font-mono text-[#8E97A4] px-2 py-0.5 rounded bg-[#11151A] border border-[#1A1F26]">
                        {proj.role}
                      </span>
                    </div>
                    <p className="text-xs text-[#A7ADB5] mt-1 leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {proj.techStack.map((tech) => (
                        <span key={tech} className="text-[10px] font-mono text-[#8E97A4] bg-[#000000] px-1.5 py-0.5 rounded border border-[#1A1F26]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono text-[#38BDF8] hover:text-white shrink-0 p-2 rounded-lg bg-[#11151A] border border-[#1A1F26] transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
