import React from 'react';
import {
  ShieldCheck,
  FolderGit2,
  Github,
  Linkedin,
  Edit3,
  Sliders,
  ThumbsUp,
  Flame,
  Building2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { AvailabilityStatus, StudentProfile } from '../../types';
import { AvatarConfig } from '../../types/avatar';
import { PeerlyAvatarSVG } from '../avatar/PeerlyAvatarSVG';

interface ProfileBannerCardProps {
  profile: StudentProfile;
  avatarConfig: AvatarConfig;
  onOpenAvatarStudio: () => void;
  onOpenEditProfile: () => void;
  onChangeAvailability: (status: AvailabilityStatus) => void;
}

export const ProfileBannerCard: React.FC<ProfileBannerCardProps> = ({
  profile,
  avatarConfig,
  onOpenAvatarStudio,
  onOpenEditProfile,
  onChangeAvailability,
}) => {
  return (
    <div className="rounded-2xl bg-[#0B0D10] border border-[#1A1F26] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#2563FF]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Interactive Vector Avatar Centerpiece */}
          <button
            type="button"
            onClick={onOpenAvatarStudio}
            aria-label="Open avatar customization studio"
            className="relative group cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D10]"
          >
            <div className="p-1.5 rounded-full border-2 border-[#2563FF]/40 group-hover:border-[#2563FF] transition-all bg-[#000000] shadow-[0_0_25px_rgba(37,99,255,0.25)]">
              <PeerlyAvatarSVG
                config={avatarConfig}
                size="xl"
                className="transition-transform duration-200 group-hover:scale-105"
              />
            </div>

            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#2563FF] text-[9px] font-mono font-bold text-white shadow-md flex items-center gap-1 whitespace-nowrap">
              <Sliders className="w-2.5 h-2.5" aria-hidden="true" />
              EDIT AVATAR
            </span>
          </button>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{profile.name}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Verified Student
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#38BDF8] mt-1 font-medium">{profile.headline}</p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs font-mono text-[#8E97A4] mt-2">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                {profile.college}
              </span>
              <span aria-hidden="true">•</span>
              <span>{profile.branch} ({profile.year})</span>
              <span aria-hidden="true">•</span>
              <span>Roll: {profile.rollNumber}</span>
            </div>

            {/* Social & Code Links */}
            <div className="flex items-center justify-center sm:justify-start gap-3 mt-3">
              {profile.githubHandle && (
                <a
                  href={`https://github.com/${profile.githubHandle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#11151A] hover:bg-white/10 text-xs text-[#A7ADB5] hover:text-white border border-[#1A1F26] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  github/{profile.githubHandle}
                </a>
              )}
              {profile.linkedinHandle && (
                <a
                  href={`https://linkedin.com/in/${profile.linkedinHandle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#11151A] hover:bg-white/10 text-xs text-[#A7ADB5] hover:text-white border border-[#1A1F26] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                >
                  <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
                  in/{profile.linkedinHandle}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button
            variant="primary"
            size="sm"
            icon={<Sliders className="w-4 h-4" />}
            onClick={onOpenAvatarStudio}
          >
            Customize Avatar
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Edit3 className="w-4 h-4" />}
            onClick={onOpenEditProfile}
          >
            Edit Profile
          </Button>
        </div>
      </div>

      {/* Quick Metrics & Availability Status Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-[#1A1F26]">
        <div className="p-3.5 rounded-xl bg-[#000000]/60 border border-[#1A1F26]">
          <div className="text-[11px] font-mono text-[#8E97A4] uppercase flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
            Hackathons
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">{profile.hackathonsCount} Attended</div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#000000]/60 border border-[#1A1F26]">
          <div className="text-[11px] font-mono text-[#8E97A4] uppercase flex items-center gap-1.5">
            <FolderGit2 className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
            Projects
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">
            {profile.projects?.length || profile.projectsCount} Completed
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#000000]/60 border border-[#1A1F26]">
          <div className="text-[11px] font-mono text-[#8E97A4] uppercase flex items-center gap-1.5">
            <ThumbsUp className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
            Peer Endorsements
          </div>
          <div className="text-xl font-bold font-mono text-[#38BDF8] mt-1">{profile.endorsementsCount} Given</div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#000000]/60 border border-[#1A1F26]">
          <label htmlFor="profile-availability-select" className="text-[11px] font-mono text-[#8E97A4] uppercase block">
            Availability
          </label>
          <div className="mt-1">
            <select
              id="profile-availability-select"
              aria-label="Availability status"
              value={profile.availability}
              onChange={(e) => onChangeAvailability(e.target.value as AvailabilityStatus)}
              className="bg-[#0B0D10] text-xs font-mono font-bold text-emerald-400 border border-emerald-500/30 rounded-lg px-2 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] cursor-pointer w-full"
            >
              <option value="Actively Looking">Actively Looking</option>
              <option value="Open to Collaboration">Open to Collab</option>
              <option value="Focused on Current Team">Focused on Team</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
