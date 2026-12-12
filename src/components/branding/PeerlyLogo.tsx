import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface PeerlyLogoProps {
  variant?: 'xs' | 'sm' | 'md' | 'lg' | 'intro' | 'small' | 'default' | 'large';
  className?: string;
  showDot?: boolean;
  onClick?: () => void;
  interactive?: boolean;
}

export const PeerlyLogo: React.FC<PeerlyLogoProps> = ({
  variant = 'md',
  className,
  showDot = false,
  onClick,
  interactive = false,
}) => {
  const sizeStyles: Record<string, string> = {
    xs: 'text-lg tracking-tight',
    sm: 'text-xl tracking-tight',
    small: 'text-xl tracking-tight',
    md: 'text-2xl sm:text-[26px] tracking-tight',
    default: 'text-2xl sm:text-[26px] tracking-tight',
    lg: 'text-4xl sm:text-5xl tracking-tight',
    large: 'text-4xl sm:text-5xl tracking-tight',
    intro: 'text-5xl sm:text-7xl md:text-8xl tracking-tight',
  };

  return (
    <div
      onClick={onClick}
      id="peerly-brand-logo"
      className={cn(
        'inline-flex items-center select-none font-brand font-normal text-[#2563FF] lowercase transition-colors',
        interactive && 'cursor-pointer hover:opacity-90',
        sizeStyles[variant] || sizeStyles.md,
        className
      )}
      aria-label="Peerly Logo"
    >
      <span className="relative inline-flex items-baseline">
        peerly
        {showDot && (
          <span 
            className="inline-block w-1.5 h-1.5 rounded-full bg-[#2563FF] ml-1 self-center animate-pulse" 
            aria-hidden="true"
          />
        )}
      </span>
    </div>
  );
};
