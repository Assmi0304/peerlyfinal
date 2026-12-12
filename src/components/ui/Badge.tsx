import React from 'react';
import { cn } from '../../lib/utils/cn';
import { X } from 'lucide-react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'blue' | 'success' | 'warning' | 'danger' | 'neutral' | 'outline' | 'surface' | 'tech' | 'primary' | 'destructive' | 'dark';
  size?: 'sm' | 'md';
  className?: string;
  dot?: boolean;
  icon?: React.ReactNode;
  onRemove?: () => void;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
  dot = false,
  icon,
  onRemove,
}) => {
  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 rounded-md font-medium tracking-wide',
    md: 'text-xs px-2.5 py-1 rounded-lg font-medium tracking-wide',
  };

  const variantStyles: Record<string, string> = {
    default: 'bg-[#161C24] text-[#A7ADB5] border border-[#1E2530]',
    blue: 'bg-[#2563FF]/15 text-[#3B82FF] border border-[#2563FF]/30',
    primary: 'bg-[#2563FF]/15 text-[#3B82FF] border border-[#2563FF]/30',
    tech: 'bg-[#2563FF]/15 text-[#3B82FF] border border-[#2563FF]/30',
    success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    danger: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
    destructive: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
    neutral: 'bg-[#11151A] text-[#8E97A4] border border-[#1A1F26]',
    outline: 'bg-transparent text-[#A7ADB5] border border-white/15',
    surface: 'bg-[#11151A] text-white border border-[#1E2530]',
    dark: 'bg-[#11151A] text-white border border-[#1E2530]',
  };

  const dotColors: Record<string, string> = {
    default: 'bg-[#8E97A4]',
    blue: 'bg-[#3B82FF]',
    primary: 'bg-[#3B82FF]',
    tech: 'bg-[#3B82FF]',
    success: 'bg-emerald-400',
    warning: 'bg-amber-400',
    danger: 'bg-rose-400',
    destructive: 'bg-rose-400',
    neutral: 'bg-[#8E97A4]',
    outline: 'bg-white',
    surface: 'bg-[#2563FF]',
    dark: 'bg-[#2563FF]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap select-none transition-colors duration-150',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-1 p-0.5 rounded hover:bg-white/10 text-[#8E97A4] hover:text-white cursor-pointer transition-colors"
          aria-label="Remove badge"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
