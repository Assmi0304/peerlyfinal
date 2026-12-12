import React from 'react';
import { FolderSearch } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No records found',
  description = 'There are currently no items matching your criteria in this view.',
  actionLabel,
  onAction,
  icon,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-14 text-center rounded-2xl bg-[#0B0D10] border border-[#1E2530]',
        className
      )}
    >
      <div className="w-12 h-12 rounded-xl bg-[#11151A] border border-[#1E2530] flex items-center justify-center text-[#8E97A4] mb-4">
        {icon || <FolderSearch size={22} />}
      </div>
      <h3 className="text-base font-semibold text-white mb-1.5">{title}</h3>
      <p className="text-sm text-[#8E97A4] max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
