import React from 'react';
import { 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Lock, 
  Code2, 
  Target, 
  GraduationCap, 
  Award,
  Layers
} from 'lucide-react';
import { PeerlyAvatarSVG } from '../avatar/PeerlyAvatarSVG';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { AvatarConfig } from '../../types/avatar';
import { AcademicFormData } from './StepAcademicIdentity';
import { SelectedSkillItem } from './StepSkillsProficiency';
import { CollaborationIntentData } from './StepCollaborationIntent';

export interface StepCompleteSummaryProps {
  academic: AcademicFormData;
  skills: SelectedSkillItem[];
  intent: CollaborationIntentData;
  avatarConfig: AvatarConfig;
  onLaunch: () => void;
  isLoading?: boolean;
}

export const StepCompleteSummary: React.FC<StepCompleteSummaryProps> = ({
  academic,
  skills,
  intent,
  avatarConfig,
  onLaunch,
  isLoading = false,
}) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#1A1F26] pb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          Onboarding Complete — Identity Card Ready
        </h3>
        <p className="text-sm text-[#A7ADB5] mt-1">
          Review your verified Peerly student profile. You can modify these settings anytime from your profile page.
        </p>
      </div>

      {/* Main Composite Identity Card Preview */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#090B0E] border border-[#1A1F26] space-y-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-72 h-72 bg-[#2563FF]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Row with Avatar & Credentials */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border-b border-[#1A1F26] pb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="p-1 rounded-full border border-[#2563FF]/40 bg-[#000000]">
                <PeerlyAvatarSVG config={avatarConfig} size="xl" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-2xl font-bold text-white">{academic.fullName || 'Student'}</h4>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/20">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Student
                </span>
              </div>
              <p className="text-sm text-[#38BDF8] font-medium mt-0.5">{academic.headline}</p>
              <p className="text-xs font-mono text-[#8E97A4] mt-1">
                {academic.collegeName} • {academic.department} ({academic.year})
              </p>
            </div>
          </div>

          <Badge variant="tech" size="md">
            {intent.availability}
          </Badge>
        </div>

        {/* Bio */}
        {academic.bio && (
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] block mb-1.5">
              Academic Bio
            </span>
            <p className="text-xs sm:text-sm text-[#A7ADB5] leading-relaxed">
              {academic.bio}
            </p>
          </div>
        )}

        {/* Grid Stats: Skills & Target Roles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Selected Skills */}
          <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26]">
            <span className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] flex items-center gap-1.5 mb-2.5">
              <Code2 className="w-4 h-4 text-[#2563FF]" />
              Verified Stack ({skills.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s.name}
                  className="px-2.5 py-1 rounded-md bg-[#11151A] border border-[#1A1F26] text-white text-xs font-medium flex items-center gap-1.5"
                >
                  {s.name}
                  <span className="text-[10px] font-mono text-[#38BDF8]">[{s.level[0]}]</span>
                </span>
              ))}
            </div>
          </div>

          {/* Roles & Goals */}
          <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26]">
            <span className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] flex items-center gap-1.5 mb-2.5">
              <Target className="w-4 h-4 text-[#2563FF]" />
              Target Roles & Goals
            </span>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {intent.preferredRoles.map((r) => (
                <span
                  key={r}
                  className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/15 text-[#38BDF8] text-xs font-mono"
                >
                  {r}
                </span>
              ))}
            </div>
            <div className="text-[11px] text-[#8E97A4] font-mono mt-2 space-y-1">
              <div>
                Commitment: {intent.weeklyHours} • Mode: {intent.workStyle}
              </div>
              <div>
                Cadence: {intent.communicationCadence} • Pace: {intent.deadlinePace}
              </div>
              {intent.weeklySlots?.length > 0 && (
                <div>Slots: {intent.weeklySlots.join(', ')}</div>
              )}
              {intent.womenOnlyTeamOptIn && (
                <div className="text-[#38BDF8]">Opted in: Women-Only Team Matching</div>
              )}
            </div>
          </div>
        </div>

        {/* Security & Verification Confirmations */}
        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Institutional Domain Locked</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <Lock className="w-4 h-4 shrink-0" />
            <span>Zero Mandatory Photo Uploads</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>AI Match Engine Synchronized</span>
          </div>
        </div>
      </div>

      {/* Final Launch Button */}
      <div className="pt-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full text-base font-semibold shadow-[0_0_25px_rgba(37,99,255,0.35)]"
          icon={<ArrowRight className="w-5 h-5" />}
          iconPosition="right"
          onClick={onLaunch}
          disabled={isLoading}
        >
          {isLoading ? 'Finalizing Profile...' : 'Enter Peerly Student Workspace'}
        </Button>
      </div>
    </div>
  );
};
