import React from 'react';
import { cn } from '../../lib/utils/cn';
import { Sparkles } from 'lucide-react';

export interface AIIndicatorProps {
  label?: string;
  variant?: 'subtle' | 'badge' | 'pill' | 'inline';
  pulse?: boolean;
  status?: string;
  className?: string;
}

export const AIIndicator: React.FC<AIIndicatorProps> = ({
  label = 'AI Assisted',
  variant = 'badge',
  pulse = true,
  className,
}) => {
  if (variant === 'inline') {
    return (
      <span className={cn('inline-flex items-center gap-1 text-xs font-mono text-[#3B82FF]', className)}>
        <Sparkles className={cn('w-3.5 h-3.5', pulse && 'animate-pulse')} />
        <span>{label}</span>
      </span>
    );
  }

  if (variant === 'subtle') {
    return (
      <div className={cn('inline-flex items-center gap-1.5 text-[11px] font-mono text-[#A7ADB5]', className)}>
        <span className={cn('w-1.5 h-1.5 rounded-full bg-[#2563FF]', pulse && 'animate-pulse')} />
        <span>{label}</span>
      </div>
    );
  }

  if (variant === 'pill') {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2563FF]/30 bg-[#2563FF]/10 text-xs font-mono text-[#3B82FF] select-none shadow-[0_0_12px_rgba(37,99,255,0.1)]',
          className
        )}
      >
        <Sparkles className={cn('w-3 h-3 text-[#3B82FF]', pulse && 'animate-pulse')} />
        <span className="tracking-wide uppercase text-[10px] font-semibold">{label}</span>
      </div>
    );
  }

  // Default 'badge'
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-[#2563FF]/30 bg-[#11151A] text-xs font-mono text-[#3B82FF] select-none',
        className
      )}
    >
      <Sparkles className={cn('w-3 h-3 text-[#2563FF]', pulse && 'animate-pulse')} />
      <span className="text-[11px] tracking-tight">{label}</span>
    </div>
  );
};
