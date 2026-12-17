const PREVIEW = [
  { initials: 'K', name: 'Kabir', role: 'Frontend', tone: 0 },
  { initials: 'M', name: 'Meera', role: 'Backend', tone: 1 },
  { initials: 'Z', name: 'Zoya', role: 'Designer', tone: 2 },
];

export function MatchPreview() {
  return (
    <div className="card w-full p-6 backdrop-blur-sm" aria-label="Example team">
      <div className="flex items-center justify-between">
        <span className="font-semibold">Study planner web app</span>
        <span className="rounded-full bg-[#10B981]/15 px-3 py-1 text-sm font-semibold text-ok">91% fit</span>
      </div>
      <ul className="mt-5 space-y-3">
        {PREVIEW.map((p) => (
          <li key={p.name} className="flex items-center gap-3 text-sm">
            <span className={`avatar tone-${p.tone} flex h-9 w-9 items-center justify-center rounded-full font-bold`}>{p.initials}</span>
            <span className="flex-1">{p.name}, {p.role}</span>
            <span className="text-dim">100% skills</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t border-line pt-4 text-sm text-dim">Everyone shares free time. Work styles 82% alike. Demo data.</p>
    </div>
  );
}

