import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  label,
  helperText,
  errorText,
  error,
  leftIcon,
  rightIcon,
  fullWidth = true,
  className,
  disabled,
  id,
  ...props
}, ref) => {
  const generatedId = React.useId();
  const inputId = id || generatedId;
  const activeError = error || errorText;
  const feedbackId = `${inputId}-feedback`;
  const hasFeedback = Boolean(activeError || helperText);

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-mono font-medium text-[#A7ADB5] tracking-wide uppercase"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3.5 text-[#8E97A4] pointer-events-none flex items-center justify-center" aria-hidden="true">
            {leftIcon}
          </div>
        )}

        <input
          id={inputId}
          ref={ref}
          disabled={disabled}
          aria-invalid={Boolean(activeError) || undefined}
          aria-describedby={hasFeedback ? feedbackId : undefined}
          className={cn(
            'w-full bg-[#0B0D10] text-white text-sm rounded-xl border border-[#1A1F26] px-3.5 py-2.5 transition-all duration-200 placeholder:text-[#8E97A4] placeholder:font-light',
            'focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:bg-[#11151A]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#07080A]',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            activeError && 'border-rose-500/60 focus:border-rose-500 focus-visible:ring-rose-500/50',
            className
          )}
          {...props}
        />

        {rightIcon && (
          <div className="absolute right-3.5 text-[#8E97A4] flex items-center justify-center">
            {rightIcon}
          </div>
        )}
      </div>

      {activeError && (
        <span id={feedbackId} role="alert" className="text-[11px] text-rose-400 font-mono tracking-tight mt-0.5">
          {activeError}
        </span>
      )}

      {!activeError && helperText && (
        <span id={feedbackId} className="text-[11px] text-[#8E97A4] font-mono tracking-tight mt-0.5">
          {helperText}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';
