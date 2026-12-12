import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive' | 'ai' | 'profile' | 'feature';
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  children,
  className,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-[#0B0D10] border border-[#1A1F26]',
    elevated: 'bg-[#11151A] border border-[#1E2530] shadow-lg shadow-black/40',
    interactive: 'bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/50 hover:bg-[#11151A] transition-all duration-300 cursor-pointer group hover:-translate-y-0.5',
    ai: 'bg-[#0B0D10] border border-[#2563FF]/35 shadow-[0_0_20px_rgba(37,99,255,0.08)] relative overflow-hidden',
    profile: 'bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/40 transition-colors duration-200',
    feature: 'bg-[#0B0D10] border border-[#1A1F26] hover:border-white/20 transition-all duration-300',
  };

  return (
    <div
      className={cn(
        'rounded-2xl p-5 sm:p-6 text-white',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {variant === 'ai' && (
        <div 
          aria-hidden="true" 
          className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#2563FF]/15 blur-2xl pointer-events-none" 
        />
      )}
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn('flex flex-col gap-1.5 mb-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...props
}) => (
  <h3 className={cn('text-lg font-semibold tracking-tight text-white', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className,
  children,
  ...props
}) => (
  <p className={cn('text-xs text-[#A7ADB5] leading-relaxed', className)} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn('text-sm text-[#A7ADB5]', className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn('mt-5 pt-4 border-t border-[#1A1F26] flex items-center justify-between gap-3', className)} {...props}>
    {children}
  </div>
);
