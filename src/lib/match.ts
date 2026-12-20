import { apiBase, apiFetch, ApiError } from './api';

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
  tone: number;
  skills: string[];
}

export interface TeamResult {
  members: Member[];
  score: number;
  breakdown: { label: string; value: number; tone: number }[];
  reasons: string[];
  risk: Risk | null;
  isDemo: boolean;
}

export interface Risk {
  score: number;
  level: 'low' | 'medium' | 'high' | string;
  reasons: string[];
}

const NAMES = [
  'Kabir Shah', 'Meera Rao', 'Zoya Khan', 'Rohan Verma', 'Ananya Iyer', 'Aarav Mehta',
  'Diya Sharma', 'Ishaan Gupta', 'Saanvi Joshi', 'Vihaan Singh', 'Tara Nair', 'Arjun Das',
];
const ROLE_SKILLS: Record<string, string[]> = {
  Frontend: ['React', 'CSS', 'TypeScript'],
  Backend: ['FastAPI', 'SQL'],
  'ML engineer': ['Python', 'ML'],
  'NLP engineer': ['NLP', 'ML'],
  'Data analyst': ['Data', 'SQL'],
  Designer: ['UX', 'Figma'],
  DevOps: ['Deploy', 'Python'],
  'Mobile dev': ['Mobile', 'TypeScript'],
  'Embedded dev': ['Sensors', 'Python'],
  'Project lead': ['Planning', 'Writing'],
};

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
    tone: index % 5,
    skills: ROLE_SKILLS[role] ?? [],
  };
}

const TERM_LABELS: [string, string, number][] = [
  ['skill_cover', 'Skills', 0],
  ['embed_sim', 'Meaning match', 1],
  ['schedule_fit', 'Shared free time', 2],
  ['style_fit', 'Work style', 3],
  ['evidence', 'GitHub evidence', 4],
];

interface ApiResponse {
  members: { role: string; student_id: string }[];
  score: number;
  breakdown: Record<string, number>;
  reasons: string[];
  risk?: Risk;
  data_is_synthetic?: boolean;
}

export function fromApi(data: ApiResponse): TeamResult {
  return {
    members: data.members.map((m, i) => person(m.role, m.student_id, i)),
    score: data.score,
    breakdown: TERM_LABELS.filter(([key]) => key in data.breakdown).map(([key, label, tone]) => ({
      label,
      tone,
      value: data.breakdown[key],
    })),
    reasons: data.reasons,
    risk: data.risk ?? null,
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
    risk: { score: 0.18, level: 'low', reasons: [] },
    data_is_synthetic: true,
  });
}

/** Thrown when the server says the login is missing or over (401). */
export class AuthRequiredError extends Error {
  constructor() {
    super('Please log in again.');
    this.name = 'AuthRequiredError';
  }
}

export async function findTeam(idea: string, roles: string[]): Promise<TeamResult> {
  if (!apiBase()) return demoTeam(roles);
  try {
    return fromApi(await apiFetch<ApiResponse>('/match', { method: 'POST', body: { idea, roles } }));
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) throw new AuthRequiredError();
      if (e.status === 409) throw new Error('No team can meet the schedule rule for these roles. Try fewer roles.');
      throw new Error('The matching service had a problem. Please try again.');
    }
    throw e;
  }
}

/** Role suggestions from the server (model, or keyword rules). Falls back to the local keyword list. */
export async function fetchRoles(idea: string): Promise<{ roles: RoleName[]; source: string }> {
  if (apiBase()) {
    try {
      const data = await apiFetch<{ roles: string[]; source: string }>('/roles', { method: 'POST', body: { idea } });
      const roles = ROLE_OPTIONS.filter((r) => data.roles.includes(r));
      if (roles.length >= 2) return { roles, source: data.source };
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) throw new AuthRequiredError();
    }
  }
  return { roles: suggestRoles(idea), source: 'keyword rules' };
}
