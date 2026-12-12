import React from 'react';
import { 
  Compass, 
  Plus, 
  Sparkles, 
  MessageSquare, 
  Layers, 
  Sliders, 
  Trophy,
  ArrowRight
} from 'lucide-react';
import { AppRoute } from '../../types';

export interface QuickActionsBarProps {
  onNavigate: (route: AppRoute) => void;
}

export const QuickActionsBar: React.FC<QuickActionsBarProps> = ({ onNavigate }) => {
  const actions = [
    {
      label: 'Discover Peers',
      description: 'Search verified college directory',
      icon: <Compass className="w-4 h-4 text-[#38BDF8]" />,
      route: '/discover' as AppRoute,
    },
    {
      label: 'Create Post',
      description: 'Find teammates for hackathons',
      icon: <Plus className="w-4 h-4 text-emerald-400" />,
      route: '/posts' as AppRoute,
    },
    {
      label: 'AI Match Radar',
      description: 'High-synergy student rankings',
      icon: <Sparkles className="w-4 h-4 text-[#2563FF]" />,
      route: '/matches' as AppRoute,
    },
    {
      label: 'Messages',
      description: 'Direct communication channels',
      icon: <MessageSquare className="w-4 h-4 text-purple-400" />,
      route: '/messages' as AppRoute,
    },
    {
      label: 'Team Workspaces',
      description: 'Form & manage project squads',
      icon: <Layers className="w-4 h-4 text-amber-400" />,
      route: '/teams' as AppRoute,
    },
    {
      label: 'Avatar Studio',
      description: 'Generate & customize SVG look',
      icon: <Sliders className="w-4 h-4 text-pink-400" />,
      route: '/profile' as AppRoute,
    },
  ];

  return (
    <div className="p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-[#1A1F26]">
        <h3 className="font-bold text-white text-sm">Quick Hub Commands</h3>
        <span className="text-[11px] font-mono text-[#8E97A4]">SHORTCUTS</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {actions.map((act) => (
          <button
            key={act.label}
            onClick={() => onNavigate(act.route)}
            className="flex items-center justify-between p-3 rounded-xl bg-[#080A0C] hover:bg-[#11151A] border border-[#141920] hover:border-[#2563FF]/40 text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-[#11151A] border border-[#1E2530] group-hover:border-[#2563FF]/30 transition-colors shrink-0">
                {act.icon}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white group-hover:text-white truncate">
                  {act.label}
                </div>
                <div className="text-[10px] text-[#8E97A4] font-mono truncate">
                  {act.description}
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#8E97A4] group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
          </button>
        ))}
      </div>
    </div>
  );
};
