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

export interface PairChemistry {
  a: string;          // role names
  b: string;
  sharedSlots: number;
  styleMatch: number;  // 0..1
  label: 'strong' | 'ok' | 'weak';
  summary: string;
}

/** One possible team. */
export interface TeamOption {
  members: Member[];
  score: number;
  breakdown: { label: string; value: number; tone: number }[];
  reasons: string[];
  risk: Risk | null;
  chemistry: PairChemistry[];
  differsIn: string[];  // roles filled by someone different from option 1
  token?: string;       // signed offer: lets the student turn this option into a team room
}

/** The answer to "find my team": up to 3 options, best first. The top-level fields are option 1. */
export interface TeamResult extends TeamOption {
  options: TeamOption[];
  isDemo: boolean;
}

export interface Risk {
  score: number;
  level: 'low' | 'medium' | 'high' | string;
  reasons: string[];
}

const FIRST = [
  'Kabir', 'Meera', 'Zoya', 'Rohan', 'Ananya', 'Aarav', 'Diya', 'Ishaan', 'Saanvi', 'Vihaan',
  'Tara', 'Arjun', 'Nisha', 'Dev', 'Kiara', 'Reyansh', 'Myra', 'Yash', 'Anika', 'Veer',
];
const LAST = ['Shah', 'Rao', 'Khan', 'Verma', 'Iyer'];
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

/** A fictional display name that depends only on the handle (sim0047), so it is the same everywhere. */
export function person(role: string, id: string, _index = 0): Member {
  const digits = parseInt(id.replace(/\D/g, ''), 10);
  const seed = Number.isFinite(digits) ? digits : 0;
  const name = `${FIRST[seed % FIRST.length]} ${LAST[Math.floor(seed / FIRST.length) % LAST.length]}`;
  return {
    role,
    name,
    initials: name.split(' ').map((p) => p[0]).join(''),
    tone: seed % 5,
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

interface ApiOption {
  members: { role: string; student_id: string }[];
  score: number;
  breakdown: Record<string, number>;
  reasons: string[];
  risk?: Risk;
  chemistry?: ApiChemistry[];
  differs_in?: string[];
  option_token?: string;
}

interface ApiResponse extends ApiOption {
  options?: ApiOption[];
  data_is_synthetic?: boolean;
}

export interface ApiChemistry {
  a: { role: string }; b: { role: string };
  shared_slots: number; style_match: number; label: 'strong' | 'ok' | 'weak'; summary: string;
}

export function toChemistry(c: ApiChemistry): PairChemistry {
  return { a: c.a.role, b: c.b.role, sharedSlots: c.shared_slots, styleMatch: c.style_match, label: c.label, summary: c.summary };
}

function toOption(o: ApiOption): TeamOption {
  return {
    members: o.members.map((m, i) => person(m.role, m.student_id, i)),
    score: o.score,
    breakdown: TERM_LABELS.filter(([key]) => key in o.breakdown).map(([key, label, tone]) => ({
      label,
      tone,
      value: o.breakdown[key],
    })),
    reasons: o.reasons,
    risk: o.risk ?? null,
    chemistry: (o.chemistry ?? []).map(toChemistry),
    differsIn: o.differs_in ?? [],
    token: o.option_token,
  };
}

export function fromApi(data: ApiResponse): TeamResult {
  const options = (data.options && data.options.length > 0 ? data.options : [data]).map(toOption);
  return { ...options[0], options, isDemo: data.data_is_synthetic ?? true };
}

/** Plain words for the stall-risk level. */
export function healthLabel(level: string | undefined): 'Healthy' | 'Watch' | 'At risk' {
  return level === 'high' ? 'At risk' : level === 'medium' ? 'Watch' : 'Healthy';
}

function demoOption(roles: string[], shift: number, score: number): ApiOption {
  const members = roles.map((role, i) => ({ role, student_id: `s${String(i * 7 + 3 + shift * 11).padStart(4, '0')}` }));
  const chemistry: NonNullable<ApiOption['chemistry']> = [];
  for (let i = 0; i < roles.length; i++) {
    for (let j = i + 1; j < roles.length; j++) {
      const slots = 9 - ((i + j + shift) % 5);
      const style = 0.86 - ((i * 3 + j + shift) % 4) * 0.05;
      chemistry.push({
        a: { role: roles[i] }, b: { role: roles[j] }, shared_slots: slots, style_match: style,
        label: slots >= 6 && style >= 0.8 ? 'strong' : 'ok',
        summary: `${roles[i]} and ${roles[j]} share ${slots} free slots a week; work styles ${Math.round(style * 100)}% alike.`,
      });
    }
  }
  return {
    members,
    score,
    breakdown: { skill_cover: 1, embed_sim: 0.79, schedule_fit: 0.92 - shift * 0.03, style_fit: 0.82, evidence: 0.7 },
    reasons: [
      'Every role is filled by someone whose skills match it.',
      'Every pair shares at least 2 free time slots a week.',
      'Work styles are close, so the team should collaborate smoothly.',
    ],
    risk: { score: 0.18 + shift * 0.1, level: shift === 2 ? 'medium' : 'low', reasons: shift === 2 ? ['Few shared free slots for one pair.'] : [] },
    chemistry,
    differs_in: shift === 0 ? [] : [roles[roles.length - shift]],
  };
}

/** Offline example so the screen works before the backend is connected. */
export function demoTeam(roles: string[]): TeamResult {
  return fromApi({ ...demoOption(roles, 0, 0.91), options: [demoOption(roles, 0, 0.91), demoOption(roles, 1, 0.9), demoOption(roles, 2, 0.88)], data_is_synthetic: true });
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
