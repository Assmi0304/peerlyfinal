import React from 'react';
import { 
  Activity, 
  Sparkles, 
  UserCheck, 
  Users, 
  ShieldCheck, 
  FileText,
  Clock
} from 'lucide-react';
import { Avatar } from '../ui/Avatar';

export interface ActivityItem {
  id: string;
  type: 'match' | 'connection' | 'team' | 'post' | 'system';
  title: string;
  description: string;
  time: string;
  avatarSeed?: string;
  avatarName?: string;
}

export const MOCK_ACTIVITY_STREAM: ActivityItem[] = [
  {
    id: 'act-1',
    type: 'connection',
    title: 'Connection Accepted',
    description: 'Ananya Verma (IT • 3rd Year) confirmed your connection request.',
    time: '20 minutes ago',
    avatarSeed: 'ananya',
    avatarName: 'Ananya Verma',
  },
  {
    id: 'act-2',
    type: 'match',
    title: 'AI Synergy Match Detected',
    description: 'Rohan Gupta shares an 89% compatibility synergy for Frontend & UI/UX design.',
    time: '2 hours ago',
    avatarSeed: 'rohan',
    avatarName: 'Rohan Gupta',
  },
  {
    id: 'act-3',
    type: 'team',
    title: 'New Role in Team NexusAI',
    description: 'Aarav Sharma created an open slot: Senior UI/UX Designer for SIH 2026.',
    time: '4 hours ago',
    avatarSeed: 'aarav',
    avatarName: 'Aarav Sharma',
  },
  {
    id: 'act-4',
    type: 'system',
    title: 'Institutional Verification Confirmed',
    description: 'Roll number 2101640100088 verified against college registry records.',
    time: '1 day ago',
  },
];

export const RecentActivityFeed: React.FC = () => {
  return (
    <div className="p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-3.5">
      <div className="flex items-center justify-between pb-2 border-b border-[#1A1F26]">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-white text-sm">Recent Network Activity</h3>
        </div>
        <span className="text-[11px] font-mono text-[#8E97A4]">LIVE FEED</span>
      </div>

      <div className="space-y-3">
        {MOCK_ACTIVITY_STREAM.map((item) => (
          <div key={item.id} className="flex items-start gap-3 p-2.5 rounded-xl bg-[#080A0C] border border-[#141920]">
            {item.avatarSeed ? (
              <Avatar
                name={item.avatarName || 'Peer'}
                seed={item.avatarSeed}
                size="sm"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[#11151A] border border-[#1A1F26] flex items-center justify-center text-[#38BDF8] shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white truncate">{item.title}</span>
                <span className="text-[10px] font-mono text-[#8E97A4] shrink-0">{item.time}</span>
              </div>
              <p className="text-[11px] text-[#A7ADB5] mt-0.5 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
