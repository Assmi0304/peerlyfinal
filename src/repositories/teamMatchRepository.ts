import { apiClient, isRemoteApiEnabled } from '../lib/api';
import { StudentProfile } from '../types';
import { TeamMatchRequest, TeamSuggestion } from '../types/teamBuilder';
import { studentRepository } from './studentRepository';

export interface ITeamMatchRepository {
  getCandidatePool(currentStudent?: StudentProfile | null): Promise<StudentProfile[]>;
  getCachedSuggestions(cacheKey: string): Promise<TeamSuggestion[] | null>;
  saveSuggestions(cacheKey: string, suggestions: TeamSuggestion[]): Promise<void>;
  requestBackendSuggestions?(request: TeamMatchRequest): Promise<TeamSuggestion[]>;
}

const SUGGESTIONS_STORAGE_KEY = 'peerly_team_suggestions_v1';

export class MockTeamMatchRepository implements ITeamMatchRepository {
  private cache: Record<string, TeamSuggestion[]> = {};

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const raw = sessionStorage.getItem(SUGGESTIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, TeamSuggestion[]>;
        this.cache = parsed && typeof parsed === 'object' ? parsed : {};
      } else {
        this.cache = {};
      }
    } catch {
      // Safe fallback
    }
  }

  private persist(): void {
    try {
      sessionStorage.setItem(SUGGESTIONS_STORAGE_KEY, JSON.stringify(this.cache));
    } catch {
      // Safe fallback
    }
  }

  async getCandidatePool(currentStudent?: StudentProfile | null): Promise<StudentProfile[]> {
    const all = await studentRepository.getAll();
    if (!currentStudent) return all;
    const withoutCurrent = all.filter((s) => s.id !== currentStudent.id);
    const currentCollege = (currentStudent.college || '').trim().toLowerCase();
    const sameCollege = withoutCurrent.filter((s) =>
      currentCollege ? s.college.trim().toLowerCase() === currentCollege : true
    );
    return sameCollege.length >= 3 ? sameCollege : withoutCurrent;
  }

  async getCachedSuggestions(cacheKey: string): Promise<TeamSuggestion[] | null> {
    this.hydrate();
    const found = this.cache[cacheKey];
    return found ? [...found] : null;
  }

  async saveSuggestions(cacheKey: string, suggestions: TeamSuggestion[]): Promise<void> {
    this.cache[cacheKey] = [...suggestions];
    this.persist();
  }
}

export class ApiTeamMatchRepository implements ITeamMatchRepository {
  private local = new MockTeamMatchRepository();

  async getCandidatePool(currentStudent?: StudentProfile | null): Promise<StudentProfile[]> {
    return apiClient.get<StudentProfile[]>('/team-builder/candidates', {
      query: { studentId: currentStudent?.id, college: currentStudent?.college },
    });
  }

  async getCachedSuggestions(cacheKey: string): Promise<TeamSuggestion[] | null> {
    return this.local.getCachedSuggestions(cacheKey);
  }

  async saveSuggestions(cacheKey: string, suggestions: TeamSuggestion[]): Promise<void> {
    return this.local.saveSuggestions(cacheKey, suggestions);
  }

  async requestBackendSuggestions(request: TeamMatchRequest): Promise<TeamSuggestion[]> {
    return apiClient.post<TeamSuggestion[]>('/team-builder/match', request);
  }
}

export const teamMatchRepository: ITeamMatchRepository = isRemoteApiEnabled()
  ? new ApiTeamMatchRepository()
  : new MockTeamMatchRepository();
