import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StudentProfile } from '../../types';

interface ProfileOverviewTabProps {
  profile: StudentProfile;
  onOpenAvatarStudio: () => void;
}

export const ProfileOverviewTab: React.FC<ProfileOverviewTabProps> = ({
  profile,
  onOpenAvatarStudio,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
      <div className="lg:col-span-2 space-y-6">
        <Card variant="default" className="p-6 border-[#1A1F26]">
          <h3 className="text-base font-bold text-white mb-3">About &amp; Collaboration Philosophy</h3>
          <p className="text-sm text-[#A7ADB5] leading-relaxed">
            {profile.bio}
          </p>

          <div className="mt-6 pt-4 border-t border-[#1A1F26]">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] mb-2.5">
              Ambitious Project Goals
            </h4>
            <div className="space-y-2">
              {profile.goals.map((goal, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-[#A7ADB5]">
                  <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card variant="default" className="p-6 border-[#1A1F26]">
          <h3 className="text-base font-bold text-white mb-3">Target Roles</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {profile.preferredRoles.map((role) => (
              <Badge key={role} variant="primary" size="md">
                {role}
              </Badge>
            ))}
          </div>

          <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] mb-2.5">
            Core Stack Highlights
          </h4>
          <div className="flex flex-wrap gap-2">
            {profile.skills.slice(0, 6).map((skill) => (
              <Badge key={skill} variant="tech" size="md">
                {skill}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card variant="ai" className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
            <h3 className="font-semibold text-white text-sm">Peerly Avatar Identity</h3>
          </div>
          <p className="text-xs text-[#A7ADB5] leading-relaxed">
            Peerly preserves student privacy with customized vector avatar representations. Your avatar is recognized across all team rooms and discover feeds.
          </p>
          <div className="mt-4 pt-3 border-t border-[#2563FF]/20 flex items-center justify-between text-xs font-mono">
            <span className="text-[#38BDF8]">Vector SVG Engine</span>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-white"
              onClick={onOpenAvatarStudio}
            >
              Open Studio →
            </Button>
          </div>
        </Card>

        <Card variant="default" className="p-6 border-[#1A1F26]">
          <h3 className="font-semibold text-white text-sm mb-3">Academic Verification</h3>
          <div className="space-y-3 text-xs font-mono">
            <div className="flex justify-between py-1.5 border-b border-[#1A1F26]">
              <span className="text-[#8E97A4]">UNIVERSITY ROLL</span>
              <span className="text-white">{profile.universityRollNumber}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#1A1F26]">
              <span className="text-[#8E97A4]">COLLEGE ROLL</span>
              <span className="text-white">{profile.rollNumber}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#1A1F26]">
              <span className="text-[#8E97A4]">INSTITUTION LOCK</span>
              <span className="text-emerald-400">Verified AKTU Affiliation</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#8E97A4]">MEMBER SINCE</span>
              <span className="text-white">{profile.joinedDate}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
