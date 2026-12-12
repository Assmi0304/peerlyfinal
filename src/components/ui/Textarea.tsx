import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  error?: string;
  maxLength?: number;
  fullWidth?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({
  label,
  helperText,
  errorText,
  error,
  maxLength,
  fullWidth = true,
  className,
  disabled,
  id,
  value,
  ...props
}, ref) => {
  const generatedId = React.useId();
  const textareaId = id || generatedId;
  const currentLength = typeof value === 'string' ? value.length : 0;
  const activeError = error || errorText;
  const feedbackId = `${textareaId}-feedback`;
  const hasFeedback = Boolean(activeError || helperText);

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
      <div className="flex items-center justify-between">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-xs font-mono font-medium text-[#A7ADB5] tracking-wide uppercase"
          >
            {label}
          </label>
        )}
        {maxLength && (
          <span className="text-[10px] font-mono text-[#8E97A4]">
            {currentLength} / {maxLength}
          </span>
        )}
      </div>

      <textarea
        id={textareaId}
        ref={ref}
        disabled={disabled}
        maxLength={maxLength}
        value={value}
        aria-invalid={Boolean(activeError) || undefined}
        aria-describedby={hasFeedback ? feedbackId : undefined}
        className={cn(
          'w-full bg-[#0B0D10] text-white text-sm rounded-xl border border-[#1A1F26] p-3.5 transition-all duration-200 placeholder:text-[#8E97A4] placeholder:font-light min-h-[90px] resize-y',
          'focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:bg-[#11151A]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#07080A]',
          activeError && 'border-rose-500/60 focus:border-rose-500 focus-visible:ring-rose-500/50',
          className
        )}
        {...props}
      />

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

Textarea.displayName = 'Textarea';
