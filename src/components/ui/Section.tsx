import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
  spacing?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  heading?: string;
  description?: string;
  align?: 'left' | 'center';
}

export const Section: React.FC<SectionProps> = ({
  children,
  className,
  spacing = 'md',
  heading,
  description,
  align = 'left',
  ...props
}) => {
  const spacingStyles = {
    none: 'py-0',
    sm: 'py-8 sm:py-12',
    md: 'py-12 sm:py-16',
    lg: 'py-16 sm:py-24',
    xl: 'py-20 sm:py-32',
  };

  return (
    <section 
      className={cn('relative w-full overflow-hidden', spacingStyles[spacing], className)} 
      {...props}
    >
      {(heading || description) && (
        <div 
          className={cn(
            'mb-8 sm:mb-12 max-w-2xl',
            align === 'center' ? 'mx-auto text-center' : 'text-left'
          )}
        >
          {heading && (
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-2.5">
              {heading}
            </h2>
          )}
          {description && (
            <p className="text-sm sm:text-base text-[#A7ADB5] leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </section>
  );
};
