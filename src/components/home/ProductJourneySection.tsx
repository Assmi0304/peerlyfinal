import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Search,
  Sparkles,
  UserCheck,
  Layers,
  CheckCircle2,
  ArrowRight,
  Terminal,
  Award,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { AppRoute } from '../../types';
import { MOCK_STUDENTS } from '../../data/mock/students';
import { cn } from '../../lib/utils/cn';

export interface ProductJourneySectionProps {
  onNavigate: (path: AppRoute) => void;
}

type JourneyStage = 'discover' | 'match' | 'connect' | 'build';

interface StageMeta {
  id: JourneyStage;
  step: string;
  title: string;
  tagline: string;
  description: string;
  icon: React.ElementType;
  route: AppRoute;
  actionText: string;
}

const STAGES: StageMeta[] = [
  {
    id: 'discover',
    step: '01',
    title: 'Discover',
    tagline: 'Targeted Campus Peer Exploration',
    description:
      'Explore verified student profiles across departments. Filter by engineering branch, graduation year, technical competencies, and project availability without social media noise.',
    icon: Search,
    route: '/discover',
    actionText: 'Explore Directory',
  },
  {
    id: 'match',
    step: '02',
    title: 'Match',
    tagline: 'Dimensional AI Compatibility Matrix',
    description:
      'Autonomous compatibility scoring that evaluates skill complementarity, competition timelines, and role distribution to recommend high-synergy collaborators.',
    icon: Sparkles,
    route: '/matches',
    actionText: 'View AI Matches',
  },
  {
    id: 'connect',
    step: '03',
    title: 'Connect',
    tagline: 'Verified Roll-Number Connections & Code Chat',
    description:
      'Send authenticated peer requests backed by institutional roll numbers. Collaborate with syntax-highlighted code sharing, project proposals, and direct messaging.',
    icon: UserCheck,
    route: '/messages',
    actionText: 'Open Messaging',
  },
  {
    id: 'build',
    step: '04',
    title: 'Build',
    tagline: 'Team Formation & Strength Diagnostics',
    description:
      'Assemble multidisciplinary squads for hackathons, research labs, and open source projects. Diagnostics analyze role coverage, schedule overlap, and technical blindspots.',
    icon: Layers,
    route: '/teams',
    actionText: 'Explore Squads',
  },
];

export const ProductJourneySection: React.FC<ProductJourneySectionProps> = ({ onNavigate }) => {
  const [activeStage, setActiveStage] = useState<JourneyStage>('discover');
  const shouldReduceMotion = useReducedMotion();
  const student = MOCK_STUDENTS[0];

  const currentMeta = STAGES.find((s) => s.id === activeStage) || STAGES[0];

  return (
    <div className="w-full relative" id="product-journey-section">
      {/* Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#60A5FA] mb-3">
            Workflow Architecture · 01 — 04
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.06]">
            From solo builder to <span className="font-brand font-normal text-[#60A5FA]">winning</span> squad
          </h2>
        </div>
        <p className="text-[#B4BCC8] text-sm sm:text-base max-w-md leading-relaxed">
          Peerly turns fragmented campus talent into balanced, high-velocity project teams in four structured stages.
        </p>
      </div>

      {/* Asymmetric Split Stepper + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Navigation Index Rail */}
        <div className="lg:col-span-5 flex flex-col gap-2.5" role="tablist" aria-label="Product workflow stages">
          {STAGES.map((stg) => {
            const Icon = stg.icon;
            const isActive = activeStage === stg.id;
            return (
              <button
                key={stg.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStage(stg.id)}
                className={cn(
                  'relative p-4 sm:p-5 rounded-xl text-left transition-colors border cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
                  isActive
                    ? 'bg-[#0C1220] border-[#3B82FF]/60'
                    : 'bg-[#080B12]/90 border-white/[0.08] hover:border-white/[0.18]'
                )}
                id={`journey-tab-${stg.id}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="journey-active-rail"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r bg-[#3B82FF]"
                  />
                )}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          'font-mono text-xs font-bold tabular-nums',
                          isActive ? 'text-[#60A5FA]' : 'text-[#8E97A4]'
                        )}
                      >
                        {stg.step}
                      </span>
                      <h3 className="font-bold text-base text-white tracking-tight">
                        {stg.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#B4BCC8] leading-snug">
                      {stg.tagline}
                    </p>
                  </div>
                  <Icon
                    className={cn(
                      'w-4 h-4 mt-0.5 shrink-0 transition-colors',
                      isActive ? 'text-[#60A5FA]' : 'text-[#8E97A4] group-hover:text-white'
                    )}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Interactive Stage Window */}
        <div className="lg:col-span-7 rounded-2xl bg-[#080B12]/94 border border-white/[0.09] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.14em] text-[#8E97A4]">
              <span className="text-[#60A5FA]">Stage {currentMeta.step} / 04</span>
              <span>{currentMeta.title}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {currentMeta.tagline}
            </h3>

            <p className="text-sm text-[#B4BCC8] leading-relaxed">
              {currentMeta.description}
            </p>
          </div>

          {activeStage === 'discover' && (
            <motion.div
              key="discover"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="p-5 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.07] text-xs font-mono text-[#8E97A4]">
                  <span>Query: CSE · 3rd Year · React & Go</span>
                  <span className="text-[#60A5FA] tabular-nums">18 verified peers</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar
                      name={student.name}
                      seed={student.avatarSeed}
                      bgColor={student.avatarBgColor}
                      size="lg"
                      status="online"
                    />
                    <div>
                      <h4 className="font-bold text-white text-base">{student.name}</h4>
                      <p className="text-xs font-mono text-[#60A5FA] mt-0.5">
                        {student.branch} · {student.college}
                      </p>
                      <p className="text-xs text-[#B4BCC8] mt-1 line-clamp-1">{student.headline}</p>
                    </div>
                  </div>
                  <div className="sm:text-right tabular-nums shrink-0">
                    <div className="text-xl font-bold font-mono text-[#60A5FA]">94%</div>
                    <div className="text-[11px] font-mono text-[#8E97A4]">Compatibility</div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeStage === 'match' && (
              <motion.div
                key="match"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="p-5 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Compatibility Matrix
                  </span>
                  <span className="text-xs font-mono font-bold text-[#60A5FA] tabular-nums">
                    94% Overall Match
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  {[
                    { label: 'Technical Skill Complementarity', value: 96, color: 'bg-[#2563FF]' },
                    { label: 'Role & Leadership Distribution', value: 92, color: 'bg-[#60A5FA]' },
                    { label: 'Hackathon Timeline Alignment', value: 95, color: 'bg-emerald-400' },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between text-[#B4BCC8] mb-1.5 font-mono tabular-nums">
                        <span>{row.label}</span>
                        <span className="text-white font-bold">{row.value}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#05070C] overflow-hidden">
                        <motion.div
                          className={cn('h-full rounded-full origin-left', row.color)}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: row.value / 100 }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeStage === 'connect' && (
              <motion.div
                key="connect"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="p-5 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-3.5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.07] text-xs font-mono">
                  <span className="flex items-center gap-2 text-white font-bold">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    Direct Peer Thread
                  </span>
                  <span className="text-[#8E97A4]">Roll #2101640100012</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#8E97A4]">
                    <span className="text-white font-semibold">Aarav Sharma</span>
                    <span>10:42 AM</span>
                  </div>
                  <p className="text-[#B4BCC8]">
                    Saw your UI/UX proposal for the ML triage app. Here is our Go gateway payload:
                  </p>
                  <div className="p-2.5 rounded-lg bg-[#05070C] border border-white/[0.08] font-mono text-[11px] text-[#60A5FA] overflow-x-auto">
                    <code>type TriagePayload struct &#123; Symptoms []string `json:&quot;symptoms&quot;` &#125;</code>
                  </div>
                </div>
              </motion.div>
            )}

            {activeStage === 'build' && (
              <motion.div
                key="build"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="p-5 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-3.5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
                  <span className="flex items-center gap-2 text-xs font-mono font-bold text-white">
                    <Award className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                    NexusAI Health Squad
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                    Readiness 88 / 100
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#05070C] border border-white/[0.07] text-white">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">Backend · Aarav</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#05070C] border border-white/[0.07] text-white">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">ML · Ananya</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#0C1528] border border-[#3B82FF]/40 text-[#60A5FA]">
                    <span className="truncate">Open: UI/UX Lead</span>
                  </div>
                </div>
              </motion.div>
            )}

          <div className="pt-2 flex items-center justify-between border-t border-white/[0.07]">
            <span className="text-xs font-mono text-[#8E97A4]">Interactive Workspace Preview</span>
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate(currentMeta.route)}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              {currentMeta.actionText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
