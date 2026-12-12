import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils/cn';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  dividerBefore?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
  label?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  align = 'right',
  className,
  label = 'Options menu',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const shouldReduceMotion = useReducedMotion();

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      const btn = triggerRef.current?.querySelector<HTMLElement>('button, [role="button"], a, [tabindex]') || triggerRef.current;
      btn?.focus();
    }
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = setTimeout(() => {
      const firstEnabled = menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])');
      firstEnabled?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
        return;
      }

      if (!menuRef.current) return;
      const menuItems = Array.from(
        menuRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])')
      );
      if (menuItems.length === 0) return;

      const currentIdx = menuItems.findIndex((el) => el === document.activeElement);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = currentIdx < menuItems.length - 1 ? currentIdx + 1 : 0;
        menuItems[nextIdx]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : menuItems.length - 1;
        menuItems[prevIdx]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        menuItems[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        menuItems[menuItems.length - 1]?.focus();
      } else if (e.key === 'Tab') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  return (
    <div ref={dropdownRef} className={cn('relative inline-block text-left', className)}>
      <div
        ref={triggerRef}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        className="inline-block"
      >
        {trigger}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            id={menuId}
            aria-label={label}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: 6 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: 'easeOut' }}
            className={cn(
              'absolute z-40 mt-2 min-w-[200px] rounded-xl bg-[#0B0D10] border border-[#1E2530] p-1.5 shadow-xl shadow-black/80 text-white focus:outline-none',
              align === 'right' ? 'right-0' : 'left-0'
            )}
            role="menu"
          >
            {items.map((item) => (
              <React.Fragment key={item.id}>
                {item.dividerBefore && (
                  <div className="my-1 border-t border-[#1A1F26]" role="separator" />
                )}
                <button
                  type="button"
                  disabled={item.disabled}
                  onClick={() => {
                    if (!item.disabled) {
                      item.onClick?.();
                      closeMenu(true);
                    }
                  }}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg transition-colors text-left cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
                    item.destructive
                      ? 'text-rose-400 hover:bg-rose-500/15 hover:text-rose-300'
                      : 'text-[#A7ADB5] hover:text-white hover:bg-white/[0.06]',
                    item.disabled && 'opacity-40 cursor-not-allowed hover:bg-transparent'
                  )}
                  role="menuitem"
                >
                  <div className="flex items-center gap-2">
                    {item.icon && <span className="w-4 h-4 shrink-0 text-current" aria-hidden="true">{item.icon}</span>}
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.shortcut && (
                    <span className="text-[10px] font-mono text-[#8E97A4]">
                      {item.shortcut}
                    </span>
                  )}
                </button>
              </React.Fragment>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
