import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface OnboardingStep {
  id: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 1,
    label: 'Academic Identity',
    shortLabel: 'Academic',
    description: 'Institution, branch & degree year',
  },
  {
    id: 2,
    label: 'Skills & Proficiencies',
    shortLabel: 'Skills',
    description: 'Technical & design stack',
  },
  {
    id: 3,
    label: 'Collaboration Intent',
    shortLabel: 'Collaboration',
    description: 'Roles, goals & weekly hours',
  },
  {
    id: 4,
    label: 'Avatar Identity',
    shortLabel: 'Avatar ID',
    description: 'Canonical vector appearance',
  },
  {
    id: 5,
    label: 'Summary & Launch',
    shortLabel: 'Launch',
    description: 'Verification & dashboard access',
  },
];

export interface OnboardingProgressProps {
  currentStep: number;
  totalSteps?: number;
  onStepClick?: (step: number) => void;
}

export const OnboardingProgress: React.FC<OnboardingProgressProps> = ({
  currentStep,
  totalSteps = ONBOARDING_STEPS.length,
  onStepClick,
}) => {
  const progressPercent = Math.round(((currentStep - 1) / (totalSteps - 1)) * 100);

  return (
    <div className="w-full mb-8">
      {/* Top Header Row with Percentage */}
      <div className="flex items-center justify-between text-xs font-mono mb-3">
        <span className="text-[#A7ADB5] uppercase tracking-wider">
          Step {currentStep} of {totalSteps}: <span className="text-white font-semibold">{ONBOARDING_STEPS[currentStep - 1]?.label}</span>
        </span>
        <span className="text-[#38BDF8] font-bold">{progressPercent}% Completed</span>
      </div>

      {/* Progress Bar Line */}
      <div className="w-full h-1.5 bg-[#11151A] rounded-full overflow-hidden mb-6 border border-[#1A1F26]">
        <div
          className="h-full bg-gradient-to-r from-[#2563FF] to-[#38BDF8] transition-all duration-300 ease-out rounded-full"
          style={{ width: `${Math.max(progressPercent, 10)}%` }}
        />
      </div>

      {/* Step Indicators */}
      <div className="grid grid-cols-5 gap-2">
        {ONBOARDING_STEPS.map((step) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isPending = step.id > currentStep;

          return (
            <button
              key={step.id}
              onClick={() => isCompleted && onStepClick && onStepClick(step.id)}
              disabled={isPending || !onStepClick}
              className={cn(
                'flex flex-col items-center text-center p-2 rounded-lg transition-all',
                isCompleted && 'cursor-pointer hover:bg-white/5',
                isCurrent && 'bg-[#2563FF]/10 border border-[#2563FF]/30',
                isPending && 'opacity-40 cursor-not-allowed'
              )}
            >
              <div
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold mb-1.5 transition-colors',
                  isCompleted && 'bg-emerald-500 text-black',
                  isCurrent && 'bg-[#2563FF] text-white ring-4 ring-[#2563FF]/20 shadow-[0_0_12px_rgba(37,99,255,0.4)]',
                  isPending && 'bg-[#11151A] border border-[#1A1F26] text-[#8E97A4]'
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : step.id}
              </div>
              <span
                className={cn(
                  'text-[11px] font-medium hidden sm:inline-block leading-tight',
                  isCurrent ? 'text-white font-semibold' : 'text-[#A7ADB5]'
                )}
              >
                {step.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
