import { apiClient, isRemoteApiEnabled } from '../lib/api';
import { ProjectRole } from '../types/teamBuilder';

export interface IRoleRepository {
  getRolesForIdea(ideaId: string): Promise<ProjectRole[]>;
  saveRolesForIdea(ideaId: string, roles: ProjectRole[]): Promise<ProjectRole[]>;
  clearRolesForIdea(ideaId: string): Promise<void>;
}

const ROLES_STORAGE_KEY = 'peerly_idea_roles_v1';

export class MockRoleRepository implements IRoleRepository {
  private rolesByIdea: Record<string, ProjectRole[]> = {};

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const raw = sessionStorage.getItem(ROLES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, ProjectRole[]>;
        this.rolesByIdea = parsed && typeof parsed === 'object' ? parsed : {};
      } else {
        this.rolesByIdea = {};
      }
    } catch {
      // Safe fallback
    }
  }

  private persist(): void {
    try {
      sessionStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(this.rolesByIdea));
    } catch {
      // Safe fallback
    }
  }

  async getRolesForIdea(ideaId: string): Promise<ProjectRole[]> {
    this.hydrate();
    const list = this.rolesByIdea[ideaId] || [];
    return list.map((role) => ({ ...role, requiredSkills: [...role.requiredSkills] }));
  }

  async saveRolesForIdea(ideaId: string, roles: ProjectRole[]): Promise<ProjectRole[]> {
    this.rolesByIdea[ideaId] = roles.map((role) => ({
      ...role,
      requiredSkills: [...role.requiredSkills],
    }));
    this.persist();
    return this.getRolesForIdea(ideaId);
  }

  async clearRolesForIdea(ideaId: string): Promise<void> {
    delete this.rolesByIdea[ideaId];
    this.persist();
  }
}

export class ApiRoleRepository implements IRoleRepository {
  async getRolesForIdea(ideaId: string): Promise<ProjectRole[]> {
    return apiClient.get<ProjectRole[]>(`/team-builder/ideas/${encodeURIComponent(ideaId)}/roles`);
  }

  async saveRolesForIdea(ideaId: string, roles: ProjectRole[]): Promise<ProjectRole[]> {
    return apiClient.put<ProjectRole[]>(`/team-builder/ideas/${encodeURIComponent(ideaId)}/roles`, {
      roles,
    });
  }

  async clearRolesForIdea(ideaId: string): Promise<void> {
    await apiClient.delete(`/team-builder/ideas/${encodeURIComponent(ideaId)}/roles`);
  }
}

export const roleRepository: IRoleRepository = isRemoteApiEnabled()
  ? new ApiRoleRepository()
  : new MockRoleRepository();
