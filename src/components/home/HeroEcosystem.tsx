import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Sparkles,
  ShieldCheck,
  Code2,
  Users2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { AppRoute } from '../../types';
import { MOCK_STUDENTS } from '../../data/mock/students';
import { cn } from '../../lib/utils/cn';

export interface HeroEcosystemProps {
  onNavigate: (path: AppRoute) => void;
}

interface HeroPairing {
  id: string;
  label: string;
  score: number;
  summary: string;
  idxA: number;
  idxB: number;
  roleA: string;
  roleB: string;
}

const HERO_PAIRINGS: HeroPairing[] = [
  {
    id: 'ai-infra',
    label: 'Backend + ML',
    score: 94,
    summary: 'Go microservices + PyTorch inference aligned for SIH 2026',
    idxA: 0,
    idxB: 1,
    roleA: 'Backend Lead',
    roleB: 'ML Research',
  },
  {
    id: 'product-squad',
    label: 'Frontend + Design',
    score: 91,
    summary: 'React architecture + design systems ready for 48h sprint',
    idxA: 2,
    idxB: 3,
    roleA: 'Product UI',
    roleB: 'Systems Eng',
  },
  {
    id: 'fullstack-cloud',
    label: 'Cloud + Security',
    score: 89,
    summary: 'Docker telemetry + zero-trust auth coverage across stack',
    idxA: 4,
    idxB: 5,
    roleA: 'Cloud Infra',
    roleB: 'Full-Stack',
  },
];

export const HeroEcosystem: React.FC<HeroEcosystemProps> = ({ onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const pairing = HERO_PAIRINGS[activeIndex];
  const studentA = MOCK_STUDENTS[pairing.idxA % MOCK_STUDENTS.length];
  const studentB = MOCK_STUDENTS[pairing.idxB % MOCK_STUDENTS.length];

  return (
    <div className="w-full relative select-none" id="hero-ecosystem">
      {/* Main Spatial Bento Frame (no backdrop-blur over WebGL canvas) */}
      <div className="relative rounded-2xl bg-[#080B12]/92 border border-white/[0.1] p-5 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden">
        {/* Top Bar + Interactive Pair Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4 mb-5">
          <div className="text-xs font-mono uppercase tracking-[0.14em] text-[#B4BCC8]">
            <span className="text-white font-semibold">Live Synergy Engine</span>
            <span className="text-[#8E97A4]"> · Verified Campus Pair</span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#04060A] border border-white/[0.08]" role="tablist" aria-label="Preview peer pairings">
            {HERO_PAIRINGS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'relative px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
                    isSelected ? 'text-white' : 'text-[#8E97A4] hover:text-white'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="hero-pair-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#2563FF]/25 border border-[#3B82FF]/45"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Paired Nodes */}
        <motion.div
          key={pairing.id}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
            {/* Synergy Score Banner Row */}
            <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#0C1220] border border-[#2563FF]/30">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
                <p className="text-xs text-[#E2E8F0] truncate">{pairing.summary}</p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span className="text-lg sm:text-xl font-bold text-[#60A5FA] font-mono">
                  {pairing.score}%
                </span>
                <span className="block text-[10px] font-mono uppercase tracking-wider text-[#8E97A4]">
                  Match
                </span>
              </div>
            </div>

            {/* Two Student Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { student: studentA, role: pairing.roleA },
                { student: studentB, role: pairing.roleB },
              ].map(({ student, role }) => (
                <div
                  key={student.id}
                  className="p-4 rounded-xl bg-[#0D1119] border border-white/[0.08] hover:border-[#3B82FF]/45 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          name={student.name}
                          seed={student.avatarSeed}
                          bgColor={student.avatarBgColor}
                          size="sm"
                          status="online"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-semibold text-white truncate">
                              {student.name}
                            </h3>
                            <ShieldCheck className="w-3.5 h-3.5 text-[#3B82FF] shrink-0" aria-hidden="true" />
                          </div>
                          <p className="text-[11px] font-mono text-[#8E97A4] truncate">
                            {student.branch} · {student.year}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs font-mono text-[#60A5FA] mb-1.5">{role}</p>
                    <p className="text-xs text-[#B4BCC8] line-clamp-2 leading-relaxed">
                      {student.bio}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-white/[0.06] text-[11px] font-mono text-[#8E97A4] truncate">
                    {student.skills.slice(0, 3).join(' · ')}
                  </div>
                </div>
              ))}
            </div>
        </motion.div>

        {/* Quick Workspace Shortcuts */}
        <div className="mt-5 pt-4 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/posts')}
            className="flex items-center justify-between p-3 rounded-xl bg-[#05070C] border border-white/[0.07] hover:border-[#3B82FF]/45 text-left transition-colors group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
            id="hero-chip-posts"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Code2 className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">SIH 2026 Posts</div>
                <div className="text-[11px] font-mono text-[#8E97A4] truncate">Open roles</div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#8E97A4] group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/teams')}
            className="flex items-center justify-between p-3 rounded-xl bg-[#05070C] border border-white/[0.07] hover:border-[#3B82FF]/45 text-left transition-colors group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
            id="hero-chip-teams"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Users2 className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">Team Rooms</div>
                <div className="text-[11px] font-mono text-[#8E97A4] truncate">Score 88/100</div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#8E97A4] group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/matches')}
            className="flex items-center justify-between p-3 rounded-xl bg-[#05070C] border border-white/[0.07] hover:border-[#3B82FF]/45 text-left transition-colors group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
            id="hero-chip-matches"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Layers className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">Match Matrix</div>
                <div className="text-[11px] font-mono text-[#8E97A4] truncate">Synergy breakdown</div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#8E97A4] group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
