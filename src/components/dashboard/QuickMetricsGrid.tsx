import React from 'react';
import { 
  Users, 
  Sparkles, 
  FileText, 
  Layers, 
  MessageSquare, 
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';
import { Card } from '../ui/Card';
import { AppRoute } from '../../types';

export interface QuickMetricsGridProps {
  connectionsCount: number;
  matchesCount: number;
  opportunitiesCount: number;
  teamsCount: number;
  unreadCount: number;
  onNavigate: (route: AppRoute) => void;
}

export const QuickMetricsGrid: React.FC<QuickMetricsGridProps> = ({
  connectionsCount,
  matchesCount,
  opportunitiesCount,
  teamsCount,
  unreadCount,
  onNavigate,
}) => {
  const metrics = [
    {
      id: 'connections',
      label: 'Campus Network',
      value: connectionsCount,
      subtext: 'verified connected peers',
      icon: <Users className="w-4 h-4 text-[#3B82FF]" />,
      route: '/connections' as AppRoute,
      badge: '+3 this month',
    },
    {
      id: 'matches',
      label: 'AI Synergies',
      value: matchesCount,
      subtext: 'high-compatibility matches (>85%)',
      icon: <Sparkles className="w-4 h-4 text-[#38BDF8]" />,
      route: '/matches' as AppRoute,
      badge: 'Real-time AI',
    },
    {
      id: 'opportunities',
      label: 'Live Opportunities',
      value: opportunitiesCount,
      subtext: 'open collaboration requirements',
      icon: <FileText className="w-4 h-4 text-emerald-400" />,
      route: '/posts' as AppRoute,
      badge: '2 urgent SIH',
    },
    {
      id: 'teams',
      label: 'Forming Teams',
      value: teamsCount,
      subtext: 'active project & hack teams',
      icon: <Layers className="w-4 h-4 text-amber-400" />,
      route: '/teams' as AppRoute,
      badge: 'HackForge active',
    },
    {
      id: 'messages',
      label: 'Inbox & Alerts',
      value: unreadCount,
      subtext: 'pending requests & messages',
      icon: <MessageSquare className="w-4 h-4 text-purple-400" />,
      route: '/messages' as AppRoute,
      badge: unreadCount > 0 ? `${unreadCount} new` : 'All caught up',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
      {metrics.map((m) => (
        <button
          key={m.id}
          onClick={() => onNavigate(m.route)}
          className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] text-left transition-all duration-200 hover:border-[#2563FF]/40 hover:bg-[#11151A] cursor-pointer"
        >
          <div className="flex items-center justify-between w-full mb-3">
            <div className="p-2 rounded-xl bg-[#11151A] border border-[#1A1F26] group-hover:border-[#2563FF]/30 transition-colors">
              {m.icon}
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#8E97A4] opacity-0 group-hover:opacity-100 group-hover:text-[#38BDF8] transition-all" />
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
              {m.value}
            </div>
            <div className="text-xs font-semibold text-[#D1D5DB] mt-1 truncate">
              {m.label}
            </div>
            <div className="text-[11px] text-[#8E97A4] font-mono mt-0.5 line-clamp-1">
              {m.subtext}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};
