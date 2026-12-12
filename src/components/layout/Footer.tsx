import React from 'react';
import { PeerlyLogo } from '../branding/PeerlyLogo';
import { AppRoute } from '../../types';

export interface FooterProps {
  onNavigate: (path: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative z-10 w-full bg-[#06080E] border-t border-white/[0.08] text-[#A7ADB5]">
      {/* Top Structured Directory */}
      <div className="max-w-7xl mx-auto px-6 sm:px-12 py-12">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10 pb-10 border-b border-white/5">
          {/* Brand & Ethos */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <PeerlyLogo
                variant="sm"
                interactive
                onClick={() => onNavigate('/')}
              />
              <span className="text-[10px] font-mono text-[#8E97A4] uppercase tracking-[0.2em] ml-2">
                College Network
              </span>
            </div>
            <p className="text-sm text-[#8E97A4] max-w-sm font-light leading-relaxed">
              Find your people. Build something together. The college-exclusive peer discovery & team formation platform.
            </p>
          </div>

          {/* Nav Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs font-mono">
            <div className="space-y-3">
              <div className="font-semibold text-white tracking-widest uppercase text-[11px]">Product</div>
              <ul className="space-y-2">
                <li>
                  <button type="button" onClick={() => onNavigate('/discover')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Explore Peers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/matches')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    AI Matchmaking
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/teams')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Team Formation
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/design-system')} className="text-[#60A5FA] hover:underline transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Design System
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-semibold text-white tracking-widest uppercase text-[11px]">Community</div>
              <ul className="space-y-2">
                <li>
                  <button type="button" onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    About Peerly
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/chatrooms')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Chatrooms
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/leaderboard')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Leaderboard
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-semibold text-white tracking-widest uppercase text-[11px]">Legal & App</div>
              <ul className="space-y-2">
                <li>
                  <button type="button" onClick={() => onNavigate('/settings')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/settings')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('/dashboard')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
                    Student Portal
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#8E97A4]">
          <div>© {new Date().getFullYear()} Assmi Singh. College-exclusive peer networking.</div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
              System Architecture
            </button>
            <button type="button" onClick={() => onNavigate('/design-system')} className="text-[#60A5FA] hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]">
              UI System v2.0
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
