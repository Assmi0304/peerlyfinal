import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface StepItem {
  id: number;
  label: string;
  shortLabel: string;
}

export interface AuthProgressIndicatorProps {
  currentStep: number;
  steps: StepItem[];
  onStepClick?: (step: number) => void;
}

export const AuthProgressIndicator: React.FC<AuthProgressIndicatorProps> = ({
  currentStep,
  steps,
  onStepClick,
}) => {
  return (
    <div className="w-full mb-8" id="auth-progress-indicator">
      <div className="flex items-center justify-between relative">
        {/* Connecting Line Background */}
        <div className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 bg-[#1A1F26] z-0" />
        
        {/* Active Line Fill */}
        <div 
          className="absolute top-1/2 left-0 h-[2px] -translate-y-1/2 bg-[#2563FF] transition-all duration-300 z-0"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isClickable = onStepClick && step.id < currentStep;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(step.id)}
                className={cn(
                  'w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all duration-200',
                  isCompleted
                    ? 'bg-[#2563FF] text-white shadow-md shadow-[#2563FF]/30'
                    : isCurrent
                    ? 'bg-[#0B0D10] text-[#3B82FF] border-2 border-[#2563FF] ring-4 ring-[#2563FF]/15'
                    : 'bg-[#11151A] text-[#8E97A4] border border-[#1A1F26]',
                  isClickable ? 'cursor-pointer hover:scale-105' : 'cursor-default'
                )}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Step ${step.id}: ${step.label}`}
              >
                {isCompleted ? <Check className="w-4 h-4 text-white stroke-[2.5]" /> : `0${step.id}`}
              </button>

              <span
                className={cn(
                  'mt-2 text-[11px] font-mono tracking-wider uppercase transition-colors hidden sm:block',
                  isCurrent ? 'text-white font-bold' : isCompleted ? 'text-[#A7ADB5]' : 'text-[#8E97A4]'
                )}
              >
                {step.shortLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
