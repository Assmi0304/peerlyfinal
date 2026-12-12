import React from 'react';
import { cn } from '../../lib/utils/cn';
import { Search, X } from 'lucide-react';

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  shortcutHint?: string;
  fullWidth?: boolean;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(({
  onClear,
  shortcutHint,
  fullWidth = true,
  className,
  value,
  onChange,
  disabled,
  placeholder,
  ...props
}, ref) => {
  const hasValue = Boolean(value && String(value).length > 0);
  const ariaLabel = props['aria-label'] || placeholder || 'Search';

  return (
    <div className={cn('relative flex items-center', fullWidth && 'w-full')}>
      <div className="absolute left-3.5 text-[#8E97A4] pointer-events-none flex items-center justify-center" aria-hidden="true">
        <Search className="w-4 h-4" />
      </div>

      <input
        ref={ref}
        type="text"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn(
          'w-full bg-[#0B0D10] text-white text-sm rounded-xl border border-[#1A1F26] pl-10 pr-12 py-2.5 transition-all duration-200 placeholder:text-[#8E97A4] placeholder:font-light',
          'focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:bg-[#11151A]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      />

      <div className="absolute right-3 flex items-center gap-1.5">
        {hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="p-1 rounded-md text-[#8E97A4] hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        {shortcutHint && !hasValue && (
          <span className="hidden sm:inline-flex items-center text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#161C24] border border-[#1E2530] text-[#8E97A4]" aria-hidden="true">
            {shortcutHint}
          </span>
        )}
      </div>
    </div>
  );
});

SearchInput.displayName = 'SearchInput';
