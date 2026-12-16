export const ROLE_OPTIONS = [
  'Frontend',
  'Backend',
  'ML engineer',
  'NLP engineer',
  'Data analyst',
  'Designer',
  'DevOps',
  'Mobile dev',
  'Embedded dev',
  'Project lead',
] as const;

export type RoleName = (typeof ROLE_OPTIONS)[number];

export interface Member {
  role: string;
  name: string;
  initials: string;
  color: string;
}

export interface TeamResult {
  members: Member[];
  score: number;
  breakdown: { label: string; value: number; color: string }[];
  reasons: string[];
  isDemo: boolean;
}

const NAMES = [
  'Kabir Shah', 'Meera Rao', 'Zoya Khan', 'Rohan Verma', 'Ananya Iyer', 'Aarav Mehta',
  'Diya Sharma', 'Ishaan Gupta', 'Saanvi Joshi', 'Vihaan Singh', 'Tara Nair', 'Arjun Das',
];
const COLORS = ['#FF8A3D', '#B794F6', '#6EE7B7', '#FFC857', '#8EA0FF'];

const KEYWORDS: [RegExp, RoleName[]][] = [
  [/web|site|app|dashboard|portal/i, ['Frontend', 'Backend']],
  [/design|ui|ux|brand/i, ['Designer']],
  [/ai|ml|predict|model|recommend/i, ['ML engineer']],
  [/chat|text|nlp|language|summar/i, ['NLP engineer']],
  [/data|analytic|chart|report/i, ['Data analyst']],
  [/mobile|android|ios/i, ['Mobile dev']],
  [/iot|sensor|arduino|embedded/i, ['Embedded dev']],
  [/deploy|cloud|server/i, ['DevOps']],
];

export function suggestRoles(idea: string): RoleName[] {
  const picked = new Set<RoleName>();
  for (const [pattern, roles] of KEYWORDS) {
    if (pattern.test(idea)) roles.forEach((r) => picked.add(r));
  }
  if (picked.size < 2) {
    picked.add('Frontend');
    picked.add('Backend');
  }
  return ROLE_OPTIONS.filter((r) => picked.has(r)).slice(0, 4);
}

function person(role: string, id: string, index: number): Member {
  const digits = parseInt(id.replace(/\D/g, ''), 10);
  const seed = Number.isFinite(digits) ? digits : index;
  const name = NAMES[(seed + index) % NAMES.length];
  return {
    role,
    name,
    initials: name.split(' ').map((p) => p[0]).join(''),
    color: COLORS[index % COLORS.length],
  };
}

const TERM_LABELS: [string, string, string][] = [
  ['skill_cover', 'Skills', '#FF8A3D'],
  ['embed_sim', 'Meaning match', '#B794F6'],
  ['schedule_fit', 'Shared free time', '#6EE7B7'],
  ['style_fit', 'Work style', '#FFC857'],
  ['evidence', 'GitHub evidence', '#8EA0FF'],
];

interface ApiResponse {
  members: { role: string; student_id: string }[];
  score: number;
  breakdown: Record<string, number>;
  reasons: string[];
  data_is_synthetic?: boolean;
}

export function fromApi(data: ApiResponse): TeamResult {
  return {
    members: data.members.map((m, i) => person(m.role, m.student_id, i)),
    score: data.score,
    breakdown: TERM_LABELS.filter(([key]) => key in data.breakdown).map(([key, label, color]) => ({
      label,
      color,
      value: data.breakdown[key],
    })),
    reasons: data.reasons,
    isDemo: data.data_is_synthetic ?? true,
  };
}

/** Offline example so the screen works before the backend is connected. */
export function demoTeam(roles: string[]): TeamResult {
  return fromApi({
    members: roles.map((role, i) => ({ role, student_id: `s${String(i * 7 + 3).padStart(4, '0')}` })),
    score: 0.91,
    breakdown: { skill_cover: 1, embed_sim: 0.79, schedule_fit: 0.92, style_fit: 0.82, evidence: 0.7 },
    reasons: [
      'Every role is filled by someone whose skills match it.',
      'Every pair shares at least 2 free time slots a week.',
      'Work styles are close, so the team should collaborate smoothly.',
    ],
    data_is_synthetic: true,
  });
}

export async function findTeam(idea: string, roles: string[]): Promise<TeamResult> {
  const base = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!base) return demoTeam(roles);

  const res = await fetch(`${base.replace(/\/$/, '')}/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea, roles }),
  });
  if (res.status === 409) throw new Error('No team can meet the schedule rule for these roles. Try fewer roles.');
  if (!res.ok) throw new Error('The matching service had a problem. Please try again.');
  return fromApi((await res.json()) as ApiResponse);
}
