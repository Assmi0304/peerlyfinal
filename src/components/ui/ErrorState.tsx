import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'We encountered an error processing your request. Please try again.',
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl bg-[#0B0D10] border border-rose-950/40 text-rose-200',
        className
      )}
      role="alert"
    >
      <div className="w-12 h-12 rounded-xl bg-rose-950/30 border border-rose-900/50 flex items-center justify-center text-rose-400 mb-4">
        <AlertCircle size={22} />
      </div>
      <h3 className="text-base font-semibold text-white mb-1.5">{title}</h3>
      <p className="text-sm text-[#A7ADB5] max-w-sm mb-5">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};
