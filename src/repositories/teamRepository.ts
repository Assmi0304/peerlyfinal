import { MOCK_TEAMS } from '../data/mock/teams';
import { apiClient, isRemoteApiEnabled } from '../lib/api';
import { Team } from '../types';

export interface ITeamRepository {
  getAll(): Promise<Team[]>;
  getById(id: string): Promise<Team | null>;
  create(teamData: Omit<Team, 'id' | 'createdAt' | 'strengthScore' | 'status'>): Promise<Team>;
  update(team: Team): Promise<Team>;
}

const TEAMS_STORAGE_KEY = 'peerly_teams_v1';

export class MockTeamRepository implements ITeamRepository {
  private teams: Team[] = [...MOCK_TEAMS];

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const raw = sessionStorage.getItem(TEAMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Team[];
        this.teams = Array.isArray(parsed) && parsed.length > 0 ? parsed : [...MOCK_TEAMS];
      } else {
        this.teams = [...MOCK_TEAMS];
      }
    } catch {
      // Safe fallback
    }
  }

  private persist(): void {
    try {
      sessionStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(this.teams));
    } catch {
      // Safe fallback
    }
  }

  async getAll(): Promise<Team[]> {
    this.hydrate();
    return this.teams.map((t) => ({ ...t }));
  }

  async getById(id: string): Promise<Team | null> {
    this.hydrate();
    const team = this.teams.find((t) => t.id === id);
    return team ? { ...team } : null;
  }

  async create(teamData: Omit<Team, 'id' | 'createdAt' | 'strengthScore' | 'status'>): Promise<Team> {
    this.hydrate();
    const newTeam: Team = {
      ...teamData,
      id: `team-${Date.now()}`,
      createdAt: 'Today',
      strengthScore: 85,
      status: 'Forming',
    };
    this.teams.unshift(newTeam);
    this.persist();
    return { ...newTeam };
  }

  async update(team: Team): Promise<Team> {
    this.hydrate();
    const idx = this.teams.findIndex((t) => t.id === team.id);
    if (idx >= 0) {
      this.teams[idx] = { ...team };
    } else {
      this.teams.unshift({ ...team });
    }
    this.persist();
    return { ...team };
  }
}

export class ApiTeamRepository implements ITeamRepository {
  async getAll(): Promise<Team[]> {
    return apiClient.get<Team[]>('/teams');
  }

  async getById(id: string): Promise<Team | null> {
    return apiClient.get<Team | null>(`/teams/${encodeURIComponent(id)}`);
  }

  async create(teamData: Omit<Team, 'id' | 'createdAt' | 'strengthScore' | 'status'>): Promise<Team> {
    return apiClient.post<Team>('/teams', teamData);
  }

  async update(team: Team): Promise<Team> {
    return apiClient.put<Team>(`/teams/${encodeURIComponent(team.id)}`, team);
  }
}

export const teamRepository: ITeamRepository = isRemoteApiEnabled()
  ? new ApiTeamRepository()
  : new MockTeamRepository();
