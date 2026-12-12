import React from 'react';
import { cn } from '../../lib/utils/cn';
import { Sparkles } from 'lucide-react';

export interface MatchScoreProps {
  score: number; // e.g. 94
  mode?: 'compact' | 'default' | 'ai';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const MatchScore: React.FC<MatchScoreProps> = ({
  score,
  mode = 'default',
  size = 'md',
  showLabel = true,
  className,
}) => {
  // Score color tiers
  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-[#3B82FF] border-[#2563FF]/40 bg-[#2563FF]/10';
    if (val >= 75) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (val >= 60) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-[#A7ADB5] border-[#1A1F26] bg-[#11151A]';
  };

  if (mode === 'compact') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 font-mono font-bold text-xs px-2 py-0.5 rounded-md border select-none',
          getScoreColor(score),
          className
        )}
        title={`Peer Compatibility: ${score}%`}
      >
        <Sparkles className="w-3 h-3 text-current" />
        <span>{score}%</span>
      </span>
    );
  }

  if (mode === 'ai') {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#2563FF]/40 bg-[#2563FF]/10 text-white shadow-[0_0_16px_rgba(37,99,255,0.15)] select-none',
          className
        )}
      >
        <div className="flex items-center justify-center w-5 h-5 rounded-md bg-[#2563FF]/20 text-[#3B82FF]">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="font-mono font-bold text-sm tracking-tight text-white">{score}%</span>
            {showLabel && <span className="text-[10px] font-mono tracking-wider uppercase text-[#3B82FF]">AI MATCH</span>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono select-none',
        getScoreColor(score),
        className
      )}
    >
      <span className="font-bold text-xs tracking-tight text-white">{score}%</span>
      {showLabel && <span className="text-[10px] tracking-wider uppercase opacity-80">MATCH</span>}
    </div>
  );
};
