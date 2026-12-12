import React from 'react';
import { Sparkles, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProfileCompletenessAnalysis, AppRoute } from '../../types';

interface ProfileCompletenessBannerProps {
  completeness: ProfileCompletenessAnalysis;
  onNavigate: (route: AppRoute) => void;
}

export const ProfileCompletenessBanner: React.FC<ProfileCompletenessBannerProps> = ({
  completeness,
  onNavigate,
}) => {
  if (completeness.score >= 85 && completeness.missingFields.length === 0) {
    return null;
  }

  return (
    <Card
      variant="ai"
      className="p-5 sm:p-6 border-[#2563FF]/30 bg-gradient-to-r from-[#000000] via-[#0B132B]/40 to-[#000000] relative overflow-hidden"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-[#2563FF]/15 text-[#38BDF8] border border-[#2563FF]/30">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-mono font-semibold text-[#38BDF8] uppercase tracking-wider">
              Profile Optimization • {completeness.score}% Complete
            </span>
          </div>

          <h3 className="text-base font-bold text-white tracking-tight">
            Elevate your matching fidelity
          </h3>

          <p className="text-xs sm:text-sm text-[#A7ADB5] leading-relaxed">
            Peerly's deterministic algorithm evaluates technical synergy, preferred roles, goals, and availability. Completing your profile refines match precision.
          </p>

          {/* Tips preview */}
          {completeness.tips.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {completeness.tips.slice(0, 2).map((tip, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 text-xs text-[#D1D5DB] bg-[#11151A] px-2.5 py-1 rounded-md border border-[#1A1F26]"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{tip}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Progress and CTA */}
        <div className="w-full md:w-auto shrink-0 flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3">
          <div className="w-full sm:w-36 text-right">
            <div className="flex justify-between md:justify-end text-xs font-mono text-[#8E97A4] mb-1 gap-2">
              <span>Fidelity Score</span>
              <span className="text-white font-bold">{completeness.score}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#141920] overflow-hidden border border-[#1F2937]">
              <div
                className="h-full bg-gradient-to-r from-[#2563FF] to-[#38BDF8] rounded-full transition-all duration-500"
                style={{ width: `${completeness.score}%` }}
              />
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate('/profile')}
            icon={<ArrowRight className="w-3.5 h-3.5" />}
            iconPosition="right"
            className="whitespace-nowrap"
          >
            Update Profile
          </Button>
        </div>
      </div>
    </Card>
  );
};
