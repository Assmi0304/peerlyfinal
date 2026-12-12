import { apiClient, isRemoteApiEnabled } from '../lib/api';
import { ProjectIdea } from '../types/teamBuilder';

export interface IIdeaRepository {
  getActiveIdea(): Promise<ProjectIdea | null>;
  saveActiveIdea(idea: ProjectIdea): Promise<ProjectIdea>;
  getHistory(): Promise<ProjectIdea[]>;
  clearActiveIdea(): Promise<void>;
}

const ACTIVE_IDEA_KEY = 'peerly_active_idea_v1';
const IDEA_HISTORY_KEY = 'peerly_idea_history_v1';

export class MockIdeaRepository implements IIdeaRepository {
  private activeIdea: ProjectIdea | null = null;
  private history: ProjectIdea[] = [];

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const activeRaw = sessionStorage.getItem(ACTIVE_IDEA_KEY);
      this.activeIdea = activeRaw ? (JSON.parse(activeRaw) as ProjectIdea) : null;
      const historyRaw = sessionStorage.getItem(IDEA_HISTORY_KEY);
      if (historyRaw) {
        const parsed = JSON.parse(historyRaw) as ProjectIdea[];
        this.history = Array.isArray(parsed) ? parsed : [];
      } else {
        this.history = [];
      }
    } catch {
      // Safe fallback when sessionStorage is unavailable
    }
  }

  private persist(): void {
    try {
      if (this.activeIdea) {
        sessionStorage.setItem(ACTIVE_IDEA_KEY, JSON.stringify(this.activeIdea));
      } else {
        sessionStorage.removeItem(ACTIVE_IDEA_KEY);
      }
      sessionStorage.setItem(IDEA_HISTORY_KEY, JSON.stringify(this.history));
    } catch {
      // Safe fallback
    }
  }

  async getActiveIdea(): Promise<ProjectIdea | null> {
    this.hydrate();
    return this.activeIdea ? { ...this.activeIdea } : null;
  }

  async saveActiveIdea(idea: ProjectIdea): Promise<ProjectIdea> {
    this.activeIdea = { ...idea };
    this.history = [idea, ...this.history.filter((item) => item.id !== idea.id)].slice(0, 10);
    this.persist();
    return { ...this.activeIdea };
  }

  async getHistory(): Promise<ProjectIdea[]> {
    this.hydrate();
    return [...this.history];
  }

  async clearActiveIdea(): Promise<void> {
    this.activeIdea = null;
    this.persist();
  }
}

export class ApiIdeaRepository implements IIdeaRepository {
  private fallback = new MockIdeaRepository();

  async getActiveIdea(): Promise<ProjectIdea | null> {
    try {
      return await apiClient.get<ProjectIdea | null>('/team-builder/ideas/active');
    } catch {
      return this.fallback.getActiveIdea();
    }
  }

  async saveActiveIdea(idea: ProjectIdea): Promise<ProjectIdea> {
    await this.fallback.saveActiveIdea(idea);
    return apiClient.post<ProjectIdea>('/team-builder/ideas', idea);
  }

  async getHistory(): Promise<ProjectIdea[]> {
    return apiClient.get<ProjectIdea[]>('/team-builder/ideas');
  }

  async clearActiveIdea(): Promise<void> {
    await this.fallback.clearActiveIdea();
    await apiClient.delete('/team-builder/ideas/active');
  }
}

export const ideaRepository: IIdeaRepository = isRemoteApiEnabled()
  ? new ApiIdeaRepository()
  : new MockIdeaRepository();
