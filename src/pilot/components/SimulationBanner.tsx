import React from 'react';
import { FlaskConical } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface SimulationBannerProps {
  className?: string;
}

/**
 * Shown on every Pilot screen so the simulation can never be mistaken for the live system.
 */
export const SimulationBanner: React.FC<SimulationBannerProps> = ({ className }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'w-full flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300',
        className
      )}
    >
      <FlaskConical size={18} aria-hidden="true" className="shrink-0" />
      <p>
        <span className="font-semibold">Simulation.</span> This pilot module runs on fake students and fake
        data. No real college records or passwords are used or stored.
      </p>
    </div>
  );
};
