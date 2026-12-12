import React from 'react';
import { cn } from '../../lib/utils/cn';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'white';
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  iconPosition = 'left',
  isLoading = false,
  fullWidth = false,
  className,
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-full font-semibold uppercase tracking-wider transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#000000] disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap active:scale-[0.98] cursor-pointer';

  const sizeStyles = {
    sm: 'text-[11px] px-3.5 py-1.5 gap-1.5 min-h-[32px]',
    md: 'text-[12px] px-5 py-2.5 gap-2 min-h-[40px]',
    lg: 'text-[13px] px-7 sm:px-8 py-3 sm:py-3.5 gap-2.5 min-h-[48px]',
  };

  const variantStyles = {
    primary: 'bg-[#2563FF] hover:bg-[#3B82FF] text-white shadow-sm shadow-[#2563FF]/20 hover:shadow-[#2563FF]/35 active:bg-[#1E4FD9]',
    secondary: 'bg-[#11151A] hover:bg-[#161C24] text-white border border-[#1A1F26] hover:border-[#2563FF]/40 active:bg-[#0E1217]',
    outline: 'bg-transparent hover:bg-white/[0.06] text-white border border-white/20 hover:border-white/30 active:bg-white/[0.1]',
    ghost: 'bg-transparent hover:bg-white/[0.06] text-[#A7ADB5] hover:text-white active:bg-white/[0.1]',
    destructive: 'bg-rose-600/15 text-rose-400 hover:bg-rose-600/25 border border-rose-500/30 hover:border-rose-500/50',
    white: 'bg-white text-black font-bold hover:bg-[#EAEAEA] shadow-sm active:bg-[#D6D6D6]',
  };

  return (
    <button
      className={cn(
        baseStyles, 
        sizeStyles[size], 
        variantStyles[variant], 
        fullWidth && 'w-full',
        className
      )}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-current" />
          <span>Loading...</span>
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
          <span>{children}</span>
          {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
        </>
      )}
    </button>
  );
};
