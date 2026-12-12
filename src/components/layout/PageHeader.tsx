import React from 'react';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils/cn';

export interface PageHeaderProps {
  title: string;
  description?: string;
  badgeText?: string;
  badgeVariant?: 'blue' | 'neutral' | 'surface' | 'success';
  className?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  badgeText,
  badgeVariant = 'blue',
  className,
  children,
}) => {
  return (
    <div className={cn('pb-8 border-b border-[#1E2530] mb-8', className)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          {badgeText && (
            <Badge variant={badgeVariant} size="sm" dot>
              {badgeText}
            </Badge>
          )}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold tracking-tight text-white">
            {title}
          </h1>
          {description && (
            <p className="text-sm sm:text-base text-[#A7ADB5] max-w-2xl">
              {description}
            </p>
          )}
        </div>
        {children && <div className="flex items-center gap-3 shrink-0">{children}</div>}
      </div>
    </div>
  );
};
