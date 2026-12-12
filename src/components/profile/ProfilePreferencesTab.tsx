import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { StudentProfile } from '../../types';

interface ProfilePreferencesTabProps {
  profile: StudentProfile;
  onToggleWomenOnlyOptIn?: (nextValue: boolean) => void;
}

export const ProfilePreferencesTab: React.FC<ProfilePreferencesTabProps> = ({
  profile,
  onToggleWomenOnlyOptIn,
}) => {
  const slots = profile.weeklyAvailability?.slots || ['Weekday Evenings', 'Weekends'];
  const hours = profile.weeklyAvailability?.hoursPerWeek || '10-20';
  const workStyle = profile.workStyleProfile;

  return (
    <div className="mt-6 space-y-6">
      <Card variant="default" className="p-6 border-[#1A1F26]">
        <h3 className="text-base font-bold text-white mb-4">
          Collaboration &amp; Availability Parameters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] block mb-2">
              Current Availability Status
            </span>
            <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1A1F26] text-sm text-white flex items-center justify-between">
              <span className="font-semibold text-emerald-400">{profile.availability}</span>
              <Badge variant="tech" size="sm">Active</Badge>
            </div>
          </div>

          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] block mb-2">
              Target Time Commitment &amp; Slots
            </span>
            <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1A1F26] text-sm text-white space-y-1">
              <div>{hours} hours / week</div>
              <div className="text-xs text-[#8E97A4]">{slots.join(' • ')}</div>
            </div>
          </div>

          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] block mb-2">
              Preferred Work Style
            </span>
            <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1A1F26] text-sm text-white space-y-1">
              <div>{workStyle?.collaborationMode || 'Hybrid'}</div>
              <div className="text-xs text-[#8E97A4]">
                {workStyle
                  ? `${workStyle.communicationCadence} • ${workStyle.decisionStyle} • ${workStyle.deadlinePace}`
                  : 'Daily Standups • Structured Sprint • Early Finisher'}
              </div>
            </div>
          </div>

          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#8E97A4] block mb-2">
              Primary Team Role Focus
            </span>
            <div className="p-3 rounded-xl bg-[#090B0E] border border-[#1A1F26] text-sm text-white">
              {profile.preferredRoles.join(', ')}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#1A1F26] flex items-center justify-between gap-4">
          <div>
            <label
              htmlFor="profile-women-only-optin"
              className="text-sm font-semibold text-white flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
              Women-Only Team Matching Opt-In
            </label>
            <p className="text-xs text-[#8E97A4] mt-0.5">
              When opted in, you can be included in Women-Only Team Builder recommendations.
            </p>
          </div>
          {onToggleWomenOnlyOptIn ? (
            <input
              id="profile-women-only-optin"
              type="checkbox"
              checked={Boolean(profile.womenOnlyTeamOptIn)}
              onChange={(e) => onToggleWomenOnlyOptIn(e.target.checked)}
              className="h-5 w-5 rounded border-[#1A1F26] bg-[#0B0D10] text-[#2563FF] focus:ring-2 focus:ring-[#38BDF8] cursor-pointer shrink-0"
            />
          ) : (
            <Badge variant={profile.womenOnlyTeamOptIn ? 'tech' : 'outline'} size="sm">
              {profile.womenOnlyTeamOptIn ? 'Opted In' : 'Not Opted In'}
            </Badge>
          )}
        </div>
      </Card>
    </div>
  );
};
