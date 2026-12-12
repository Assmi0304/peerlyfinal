import React from 'react';
import { cn } from '../../lib/utils/cn';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  helperText,
  errorText,
  options,
  placeholder,
  fullWidth = true,
  className,
  disabled,
  id,
  ...props
}, ref) => {
  const generatedId = React.useId();
  const selectId = id || generatedId;
  const feedbackId = `${selectId}-feedback`;
  const hasFeedback = Boolean(errorText || helperText);

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-mono font-medium text-[#A7ADB5] tracking-wide uppercase"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        <select
          id={selectId}
          ref={ref}
          disabled={disabled}
          aria-invalid={Boolean(errorText) || undefined}
          aria-describedby={hasFeedback ? feedbackId : undefined}
          className={cn(
            'w-full bg-[#0B0D10] text-white text-sm rounded-xl border border-[#1A1F26] px-3.5 py-2.5 pr-10 transition-all duration-200 appearance-none cursor-pointer',
            'focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:bg-[#11151A]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#07080A]',
            errorText && 'border-rose-500/60 focus:border-rose-500 focus-visible:ring-rose-500/50',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled className="bg-[#0B0D10] text-[#8E97A4]">
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
              className="bg-[#0B0D10] text-white py-1"
            >
              {opt.label}
            </option>
          ))}
        </select>

        <div className="absolute right-3.5 text-[#8E97A4] pointer-events-none flex items-center justify-center" aria-hidden="true">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      {errorText && (
        <span id={feedbackId} role="alert" className="text-[11px] text-rose-400 font-mono tracking-tight mt-0.5">
          {errorText}
        </span>
      )}

      {!errorText && helperText && (
        <span id={feedbackId} className="text-[11px] text-[#8E97A4] font-mono tracking-tight mt-0.5">
          {helperText}
        </span>
      )}
    </div>
  );
});

Select.displayName = 'Select';
