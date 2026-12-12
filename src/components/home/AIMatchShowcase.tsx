import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { AppRoute } from '../../types';
import { MOCK_MATCHES } from '../../data/mock/matches';

export interface AIMatchShowcaseProps {
  onNavigate: (path: AppRoute) => void;
}

export const AIMatchShowcase: React.FC<AIMatchShowcaseProps> = ({ onNavigate }) => {
  const match = MOCK_MATCHES[0];
  const shouldReduceMotion = useReducedMotion();

  const metrics = [
    { label: 'Technical Skill Complementarity', score: match.skillCompatibility, barClass: 'bg-[#2563FF]' },
    { label: 'Role & Squad Balance', score: match.roleCompatibility, barClass: 'bg-[#60A5FA]' },
    { label: 'Hackathon Schedule & Goal Fit', score: match.availabilityCompatibility, barClass: 'bg-emerald-400' },
  ];

  return (
    <div className="w-full relative" id="ai-match-showcase">
      <div className="rounded-2xl bg-[#080B12]/92 border border-white/[0.09] p-6 sm:p-8 lg:p-10">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#60A5FA] mb-3">
              Compatibility Engine · Multi-Factor Analysis
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
              Matchmaking that reads engineering context
            </h2>
            <p className="text-sm sm:text-base text-[#B4BCC8] mt-3 leading-relaxed">
              Peerly scores actual stack complementarity, weekly schedule overlap, and work-style alignment rather than superficial keyword counts.
            </p>
          </div>

          <Button
            variant="outline"
            size="md"
            onClick={() => onNavigate('/matches')}
            icon={<ArrowRight className="w-4 h-4" />}
            iconPosition="right"
            className="self-start lg:self-auto shrink-0"
          >
            Explore Match Matrix
          </Button>
        </div>

        {/* Asymmetric 12-Col Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8 items-stretch">
          {/* Left: Overall Synergy Card */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 p-6 rounded-xl bg-[#0D121C] border border-white/[0.08] flex flex-col justify-between gap-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar
                  name={match.targetStudent?.name || 'Aarav Sharma'}
                  seed={match.targetStudent?.avatarSeed}
                  bgColor={match.targetStudent?.avatarBgColor}
                  size="lg"
                  status="online"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-white text-base truncate">
                      {match.targetStudent?.name}
                    </h3>
                    <ShieldCheck className="w-4 h-4 text-[#3B82FF] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-mono text-[#60A5FA] mt-0.5">
                    {match.targetStudent?.branch} · {match.targetStudent?.year}
                  </p>
                  <p className="text-xs text-[#B4BCC8] mt-1 line-clamp-1">
                    {match.targetStudent?.headline}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 tabular-nums">
                <div className="text-2xl font-bold font-mono text-[#60A5FA]">
                  {match.overallScore}%
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#8E97A4]">
                  Synergy
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/[0.07]">
              {metrics.map((metric, idx) => (
                <div key={metric.label}>
                  <div className="flex justify-between text-xs font-mono text-[#B4BCC8] mb-1.5 tabular-nums">
                    <span>{metric.label}</span>
                    <span className="text-white font-bold">{metric.score}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#05070C] overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full origin-left ${metric.barClass}`}
                      initial={{ scaleX: shouldReduceMotion ? metric.score / 100 : 0 }}
                      whileInView={{ scaleX: metric.score / 100 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#8E97A4]">
              <span>Verified Peer Profile</span>
              <span className="text-emerald-400">High Confidence</span>
            </div>
          </motion.div>

          {/* Right: Synergy Explanation & Squad Gap */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col gap-4 justify-between"
          >
            <div className="p-6 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Why This Pairing Works</span>
              </div>

              <ul className="space-y-2.5 text-sm text-[#B4BCC8] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-mono font-bold">+</span>
                  <span>
                    <strong className="text-white font-semibold">Stack Complementarity:</strong> Distributed Go backend pairs directly with React & TypeScript UI systems.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-mono font-bold">+</span>
                  <span>
                    <strong className="text-white font-semibold">Competition Alignment:</strong> Both builders actively targeting Smart India Hackathon 2026 national tracks.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-mono font-bold">+</span>
                  <span>
                    <strong className="text-white font-semibold">Schedule Harmony:</strong> Overlapping evening sprint blocks and weekend build availability.
                  </span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Detected Squad Gap</span>
                </div>
                <p className="text-xs text-[#B4BCC8] leading-relaxed">
                  Strong systems and ML coverage; adding a dedicated UI/UX lead completes the balanced four-person sprint roster.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#0D121C] border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#60A5FA] uppercase tracking-wider">
                  <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Recommended Role</span>
                </div>
                <p className="text-xs text-[#B4BCC8] leading-relaxed">
                  High-fit candidate for backend API pipelines and deployment architecture before team lock.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
