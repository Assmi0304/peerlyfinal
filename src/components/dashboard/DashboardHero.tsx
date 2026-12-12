import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Compass, 
  Plus, 
  GraduationCap, 
  ArrowUpRight,
  Sliders
} from 'lucide-react';
import { Button } from '../ui/Button';
import { PeerlyAvatarSVG } from '../avatar/PeerlyAvatarSVG';
import { AuthUser, AppRoute } from '../../types';

export interface DashboardHeroProps {
  user: AuthUser | null;
  onNavigate: (route: AppRoute) => void;
}

export const DashboardHero: React.FC<DashboardHeroProps> = ({ user, onNavigate }) => {
  // Compute dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const fullName = user?.fullName || 'Student Engineer';
  const collegeName = user?.collegeName ? user.collegeName.split(',')[0].trim() : 'PSIT Kanpur';
  const rollNumber = user?.collegeRollNumber || '2101640100088';

  return (
    <div className="relative rounded-3xl bg-gradient-to-b from-[#0E1217] to-[#080A0C] border border-[#1A1F26] p-6 sm:p-8 lg:p-10 overflow-hidden shadow-2xl">
      {/* Subtle Background Glow Accent */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-[#2563FF]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-20 w-64 h-64 rounded-full bg-[#38BDF8]/5 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left Side: Avatar + Greeting + Verification */}
        <div className="flex items-start sm:items-center gap-5">
          <div className="relative group shrink-0">
            <div className="p-1 rounded-2xl bg-[#000000] border-2 border-[#2563FF]/40 shadow-lg group-hover:border-[#2563FF] transition-all">
              <PeerlyAvatarSVG 
                seed={user?.avatarSeed || fullName} 
                size="md" 
              />
            </div>
            <button
              onClick={() => onNavigate('/profile')}
              className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-[#11151A] border border-[#2563FF]/50 text-[#38BDF8] hover:text-white transition-colors cursor-pointer"
              title="Customize Avatar"
              aria-label="Customize Avatar"
            >
              <Sliders className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563FF]/15 text-[#38BDF8] text-xs font-mono border border-[#2563FF]/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                {collegeName.toUpperCase()} VERIFIED
              </span>
              <span className="text-xs font-mono text-[#8E97A4] hidden sm:inline-block">
                ROLL: {rollNumber}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white font-display">
              {getGreeting()}, <span className="text-white">{fullName}</span>.
            </h1>

            <p className="text-xs sm:text-sm text-[#A7ADB5] max-w-xl leading-relaxed">
              Here’s what’s happening across your verified Peerly campus network today.
            </p>
          </div>
        </div>

        {/* Right Side: Primary Fast Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 pt-2 lg:pt-0">
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={() => onNavigate('/discover')}
            icon={<Compass className="w-4 h-4" />}
            className="sm:w-auto"
          >
            Discover Peers
          </Button>

          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => onNavigate('/posts')}
            icon={<Plus className="w-4 h-4" />}
            className="sm:w-auto"
          >
            Create Post
          </Button>
        </div>
      </div>
    </div>
  );
};
