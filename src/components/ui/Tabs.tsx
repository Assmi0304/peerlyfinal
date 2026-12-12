import React, { useId, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils/cn';

export interface TabItem {
  id: string;
  label: string;
  count?: number | string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'underline' | 'pill';
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'underline',
  size = 'md',
  className,
  ariaLabel = 'Section tabs',
}) => {
  const instanceId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const shouldReduceMotion = useReducedMotion();

  const sizeStyles = {
    sm: 'text-xs py-1.5 px-3',
    md: 'text-sm py-2 px-4',
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabledIndices = tabs
      .map((t, idx) => (t.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) return;

    const currentEnabledPos = enabledIndices.indexOf(index);
    let targetIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetIndex = enabledIndices[(currentEnabledPos + 1) % enabledIndices.length];
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetIndex = enabledIndices[(currentEnabledPos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIndex = enabledIndices[0];
    } else if (e.key === 'End') {
      e.preventDefault();
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex !== null) {
      const targetTab = tabs[targetIndex];
      if (targetTab) {
        onChange(targetTab.id);
        tabRefs.current[targetIndex]?.focus();
      }
    }
  };

  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B0D10] border border-[#1A1F26]',
          className
        )}
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${instanceId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'relative flex items-center gap-2 rounded-lg font-medium transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
                sizeStyles[size],
                isActive ? 'text-white' : 'text-[#8E97A4] hover:text-[#CBD5E1]',
                tab.disabled && 'opacity-40 cursor-not-allowed'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId={`${instanceId}-pill`}
                  className="absolute inset-0 rounded-lg bg-[#161C24] border border-[#1E2530] -z-10 shadow-sm"
                  transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.35 }}
                />
              )}
              {tab.icon && <span className="shrink-0" aria-hidden="true">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={cn(
                    'text-[10px] font-mono px-1.5 py-0.2 rounded-full',
                    isActive ? 'bg-[#2563FF] text-white' : 'bg-[#11151A] text-[#8E97A4]'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex items-center gap-2 border-b border-[#1A1F26] overflow-x-auto no-scrollbar', className)}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={`${instanceId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'relative flex items-center gap-2 font-medium transition-colors pb-3 pt-1 cursor-pointer select-none rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus-visible:text-white',
              sizeStyles[size],
              isActive ? 'text-white' : 'text-[#8E97A4] hover:text-[#CBD5E1]',
              tab.disabled && 'opacity-40 cursor-not-allowed'
            )}
          >
            {tab.icon && <span className="shrink-0" aria-hidden="true">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  'text-[10px] font-mono px-1.5 py-0.5 rounded-full border',
                  isActive
                    ? 'bg-[#2563FF]/15 text-[#60A5FA] border-[#2563FF]/30'
                    : 'bg-[#11151A] text-[#8E97A4] border-[#1A1F26]'
                )}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <motion.div
                layoutId={`${instanceId}-underline`}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563FF]"
                transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.35 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
