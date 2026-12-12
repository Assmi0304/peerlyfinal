import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { TeamRiskAssessment } from '../../types/teamBuilder';

export interface TeamRiskCardProps {
  assessment?: TeamRiskAssessment | null;
}

export const TeamRiskCard: React.FC<TeamRiskCardProps> = ({ assessment }) => {
  const level = assessment?.level || 'Low';
  const score = assessment?.score ?? 18;
  const reasons = assessment?.reasons || [
    'All core roles staffed with compatible weekly availability.',
  ];
  const mitigations = assessment?.mitigations || [];

  const badgeVariant =
    level === 'High' ? 'danger' : level === 'Medium' ? 'warning' : 'success';

  const Icon =
    level === 'High' ? ShieldAlert : level === 'Medium' ? AlertTriangle : ShieldCheck;

  const iconColor =
    level === 'High'
      ? 'text-rose-400'
      : level === 'Medium'
        ? 'text-amber-400'
        : 'text-emerald-400';

  return (
    <Card variant="default" className="p-5 border-[#1A1F26] space-y-4">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1A1F26]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
            TEAM RISK DIAGNOSTIC
          </span>
          <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
            <Icon className={`w-4 h-4 ${iconColor}`} aria-hidden="true" />
            Risk Score Card
          </h3>
        </div>
        <div className="text-right">
          <Badge variant={badgeVariant} size="md">
            {level} Risk
          </Badge>
          <div className="text-[11px] font-mono text-[#8E97A4] mt-1">
            Index: {score}/100
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
          Why this rating
        </span>
        <ul className="space-y-1.5">
          {reasons.map((reason, idx) => (
            <li key={idx} className="text-xs text-[#A7ADB5] flex items-start gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                  level === 'High'
                    ? 'bg-rose-400'
                    : level === 'Medium'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                aria-hidden="true"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {mitigations.length > 0 && (
        <div className="pt-3 border-t border-[#1A1F26] space-y-1.5">
          <span className="block text-[11px] font-mono uppercase tracking-wider text-[#8E97A4]">
            Recommended Actions
          </span>
          {mitigations.map((item, idx) => (
            <div key={idx} className="text-xs text-[#38BDF8] flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
