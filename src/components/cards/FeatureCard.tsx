import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface FeatureCardProps {
  number: string;
  title: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  number,
  title,
  tagline,
  description,
  icon: Icon,
  actionText = 'Learn more',
  onAction,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-[#11151A] border border-[#1A1F26] p-8 rounded-2xl group hover:border-[#2563FF]/50 transition-all flex flex-col justify-between',
        className
      )}
    >
      <div>
        {/* Icon with sleek accent */}
        <div className="w-10 h-10 bg-[#2563FF]/10 rounded-lg flex items-center justify-center mb-6 text-[#2563FF] group-hover:scale-105 transition-transform">
          <Icon size={20} />
        </div>

        {/* Title formatted as sleek index + title */}
        <h3 className="text-lg font-semibold mb-2 text-white group-hover:text-[#3B82FF] transition-colors">
          {number}. {title}
        </h3>

        {/* Description */}
        <p className="text-[#8E97A4] text-sm leading-relaxed">
          {description}
        </p>
      </div>

      {/* Interactive Bottom action */}
      {onAction && (
        <div className="pt-6 mt-6 border-t border-[#1A1F26]">
          <button
            onClick={onAction}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A7ADB5] group-hover:text-white transition-colors"
          >
            <span>{actionText}</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      )}
    </div>
  );
};
