import { apiFetch } from './api';
import { person, toChemistry, type ApiChemistry, type Member, type PairChemistry, type Risk } from './match';

export type TaskStatus = 'todo' | 'doing' | 'done';
export const STATUSES: TaskStatus[] = ['todo', 'doing', 'done'];
export const STATUS_LABEL: Record<TaskStatus, string> = { todo: 'To do', doing: 'Doing', done: 'Done' };

export interface RoomMember extends Member {
  handle: string;
  isOwner: boolean;
  style: Record<string, number>;
  topSkills: string[];
  freeSlots: number;
}
export interface TeamRole { id: string; name: string; assignee: string | null }
export interface Task {
  id: string; title: string; status: TaskStatus; assignee: string | null;
  createdBy: string | null; createdAt: string; doneAt: string | null;
}
export interface StyleRow { trait: string; mean: number; spread: number; note: string }
export interface Room {
  id: string; idea: string; createdAt: string; owner: string; you: string;
  members: RoomMember[]; roles: TeamRole[]; tasks: Task[];
  styleSummary: StyleRow[]; health: Risk | null; chemistry: PairChemistry[];
}
export interface TeamSummary { id: string; idea: string; createdAt: string; members: number; openTasks: number }

interface ApiRoom {
  id: string; idea: string; created_at: string; owner: string; you: string;
  members: { handle: string; role: string; is_owner: boolean; style: Record<string, number>; top_skills: string[]; free_slots: number }[];
  roles: { id: string; name: string; assignee: string | null }[];
  tasks: { id: string; title: string; status: TaskStatus; assignee: string | null; created_by: string | null; created_at: string; done_at: string | null }[];
  style_summary: StyleRow[];
  health: Risk | null;
  chemistry: ApiChemistry[];
}

export function toRoom(r: ApiRoom): Room {
  return {
    id: r.id, idea: r.idea, createdAt: r.created_at, owner: r.owner, you: r.you,
    members: r.members.map((m) => ({
      ...person(m.role, m.handle), handle: m.handle, isOwner: m.is_owner, style: m.style, topSkills: m.top_skills, freeSlots: m.free_slots,
    })),
    roles: r.roles,
    tasks: r.tasks.map((t) => ({ id: t.id, title: t.title, status: t.status, assignee: t.assignee, createdBy: t.created_by, createdAt: t.created_at, doneAt: t.done_at })),
    styleSummary: r.style_summary,
    health: r.health,
    chemistry: r.chemistry.map(toChemistry),
  };
}

const room = async (p: Promise<ApiRoom>) => toRoom(await p);

export const createTeam = (optionToken: string) => room(apiFetch<ApiRoom>('/teams', { method: 'POST', body: { option_token: optionToken } }));
export const getRoom = (id: string) => room(apiFetch<ApiRoom>(`/teams/${id}`));
export async function listTeams(): Promise<TeamSummary[]> {
  const d = await apiFetch<{ teams: { id: string; idea: string; created_at: string; members: number; open_tasks: number }[] }>('/teams');
  return d.teams.map((t) => ({ id: t.id, idea: t.idea, createdAt: t.created_at, members: t.members, openTasks: t.open_tasks }));
}
export const leaveTeam = (id: string) => apiFetch(`/teams/${id}/members/me`, { method: 'DELETE' });
export const addTask = (id: string, title: string, assignee: string | null) =>
  room(apiFetch<ApiRoom>(`/teams/${id}/tasks`, { method: 'POST', body: { title, assignee } }));
export const changeTask = (id: string, taskId: string, body: { status?: TaskStatus; assignee?: string; clear_assignee?: boolean }) =>
  room(apiFetch<ApiRoom>(`/teams/${id}/tasks/${taskId}`, { method: 'PATCH', body }));
export const removeTask = (id: string, taskId: string) => room(apiFetch<ApiRoom>(`/teams/${id}/tasks/${taskId}`, { method: 'DELETE' }));
export const addRole = (id: string, name: string, assignee: string | null) =>
  room(apiFetch<ApiRoom>(`/teams/${id}/roles`, { method: 'POST', body: { name, assignee } }));
export const assignRole = (id: string, roleId: string, assignee: string | null) =>
  room(apiFetch<ApiRoom>(`/teams/${id}/roles/${roleId}`, { method: 'PATCH', body: { assignee } }));
export const removeRole = (id: string, roleId: string) => room(apiFetch<ApiRoom>(`/teams/${id}/roles/${roleId}`, { method: 'DELETE' }));
