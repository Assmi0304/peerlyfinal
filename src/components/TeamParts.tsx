import { HEALTH_STYLE } from '../lib/healthStyle';
import { healthLabel, type PairChemistry, type Risk } from '../lib/match';

const CHEMISTRY_STYLE: Record<string, string> = { strong: 'text-ok', ok: 'text-soft', weak: 'text-[#EF4444]' };

export function HealthCard({ risk }: { risk: Risk | null }) {
  const health = healthLabel(risk?.level);
  return (
    <div className="card p-5" data-testid="health">
      <p className="eyebrow">Team health</p>
      <p className="mt-2 flex items-center gap-3">
        <span className={`rounded-full px-4 py-1.5 text-lg font-bold ${HEALTH_STYLE[health]}`}>{health}</span>
        {risk && <span className="text-sm text-soft">stall risk {Math.round(risk.score * 100)}%</span>}
      </p>
      {risk && risk.reasons.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-soft">
          {risk.reasons.map((r) => <li key={r}>• {r}</li>)}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-soft">No warning signs found for this team.</p>
      )}
    </div>
  );
}

export function ChemistryList({ pairs }: { pairs: PairChemistry[] }) {
  return (
    <ul className="mt-3 space-y-2" data-testid="chemistry">
      {pairs.map((c) => (
        <li key={`${c.a}-${c.b}`} className="rounded-2xl border border-line p-3 text-sm">
          <span className={`font-semibold capitalize ${CHEMISTRY_STYLE[c.label]}`}>{c.label}</span>
          <span className="text-soft"> · {c.summary}</span>
        </li>
      ))}
    </ul>
  );
}
