import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  ShieldCheck, 
  Lock, 
  Bell, 
  Eye, 
  Moon, 
  Smartphone, 
  Key, 
  Check, 
  Sparkles 
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';
import { leaderboardService } from '../services/leaderboardService';
import { AppRoute, ProfileVisibility, UserSettings } from '../types';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const { toast } = useToast();
  const [settings, setSettings] = useState<UserSettings>({
    profileVisibility: 'college_only',
    allowTeamInvites: true,
    emailMatchAlerts: true,
    emailDirectMessages: true,
    instantChatSound: false,
    themePreference: 'dark_editorial',
    universityDomainLock: 'psit.ac.in',
  });

  useEffect(() => {
    async function loadSettings() {
      const data = await leaderboardService.getUserSettings();
      setSettings(data);
    }
    loadSettings();
  }, []);

  const handleToggle = async (key: keyof UserSettings) => {
    const updated = {
      ...settings,
      [key]: !settings[key],
    };
    setSettings(updated);
    await leaderboardService.updateUserSettings(updated);
    toast.success('Preference Saved');
  };

  const handleSelectVisibility = async (val: ProfileVisibility) => {
    const updated = {
      ...settings,
      profileVisibility: val,
    };
    setSettings(updated);
    await leaderboardService.updateUserSettings(updated);
    toast.success('Privacy Setting Updated');
  };

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        {/* Header */}
        <div className="pb-8 border-b border-[#1A1F26]">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#3B82FF] text-xs font-mono border border-[#2563FF]/20">
              CAMPUS PREFERENCES
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Settings & Security
          </h1>
          <p className="text-sm sm:text-base text-[#A7ADB5] mt-1 max-w-2xl">
            Configure privacy boundaries, university domain lock verification, and alert preferences.
          </p>
        </div>

        {/* Settings Sections */}
        <div className="space-y-6 pt-8 max-w-3xl">
          {/* Institutional Domain Lock */}
          <Card variant="default" className="p-6 border-[#1A1F26]">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">Campus Institutional Lock</h3>
                  <Badge variant="tech" size="sm">Active</Badge>
                </div>
                <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 leading-relaxed">
                  Your account is securely anchored to the verified institutional email domain. All discovery and messaging are isolated to peers from your university.
                </p>
                <div className="mt-3 p-3 rounded-md bg-[#000000] border border-[#1A1F26] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#8E97A4]">LOCKED DOMAIN</span>
                  <span className="text-emerald-400 font-bold">@{settings.universityDomainLock}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Privacy & Discovery Controls */}
          <Card variant="default" className="p-6 border-[#1A1F26] space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#3B82FF]" />
              Privacy & Discovery
            </h3>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between py-2 border-b border-[#1A1F26]">
                <div>
                  <div className="text-sm font-semibold text-white">Profile Visibility</div>
                  <div className="text-xs text-[#A7ADB5]">Who can discover your profile card in search</div>
                </div>
                <select
                  value={settings.profileVisibility}
                  onChange={(e) => handleSelectVisibility(e.target.value as ProfileVisibility)}
                  className="bg-[#0B0D10] text-xs font-mono text-white border border-[#1A1F26] rounded-md px-3 py-1.5 focus:outline-none focus:border-[#2563FF]"
                >
                  <option value="college_only">College Verified Only</option>
                  <option value="public_verified">Campus & Partner Colleges</option>
                  <option value="private">Hidden / Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-sm font-semibold text-white">Allow Team Invitations</div>
                  <div className="text-xs text-[#A7ADB5]">Allow team leads to send direct squad invites</div>
                </div>
                <button
                  onClick={() => handleToggle('allowTeamInvites')}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.allowTeamInvites ? 'bg-[#2563FF]' : 'bg-[#1A1F26]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.allowTeamInvites ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </Card>

          {/* Alert Preferences */}
          <Card variant="default" className="p-6 border-[#1A1F26] space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              Notifications & Alerts
            </h3>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between py-2 border-b border-[#1A1F26]">
                <div>
                  <div className="text-sm font-semibold text-white">High AI Synergy Alerts</div>
                  <div className="text-xs text-[#A7ADB5]">Receive email when a 90%+ match is computed</div>
                </div>
                <button
                  onClick={() => handleToggle('emailMatchAlerts')}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.emailMatchAlerts ? 'bg-[#2563FF]' : 'bg-[#1A1F26]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.emailMatchAlerts ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-sm font-semibold text-white">Direct Message Notifications</div>
                  <div className="text-xs text-[#A7ADB5]">Email notifications when peers send direct chats</div>
                </div>
                <button
                  onClick={() => handleToggle('emailDirectMessages')}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.emailDirectMessages ? 'bg-[#2563FF]' : 'bg-[#1A1F26]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.emailDirectMessages ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </Card>

          {/* Peerly Design Theme */}
          <Card variant="default" className="p-6 border-[#1A1F26]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Moon className="w-4 h-4 text-[#3B82FF]" />
                  Visual Theme System
                </h3>
                <p className="text-xs text-[#A7ADB5] mt-1">
                  Peerly UI v2.0 Dark High-Contrast Editorial Architecture
                </p>
              </div>
              <Badge variant="tech" size="sm">Dark Mode (Locked)</Badge>
            </div>
          </Card>
        </div>
      </Container>
    </div>
  );
}
