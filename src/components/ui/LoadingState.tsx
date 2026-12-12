import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface LoadingStateProps {
  message?: string;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message,
  label,
  className,
  size = 'md',
}) => {
  const displayMessage = label || message || 'Loading Peerly data...';
  const iconSizes = {
    sm: 18,
    md: 26,
    lg: 36,
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center text-[#A7ADB5] rounded-2xl bg-[#0B0D10] border border-[#1E2530]',
        className
      )}
      role="status"
    >
      <Loader2 size={iconSizes[size]} className="animate-spin text-[#2563FF] mb-3" />
      <p className="text-sm font-medium text-[#A7ADB5]">{displayMessage}</p>
    </div>
  );
};
