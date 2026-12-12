import { apiClient, isRemoteApiEnabled } from '../lib/api';
import { TeamChemistryReport } from '../types/teamBuilder';

export interface IChemistryRepository {
  getCachedReport(teamId: string): Promise<TeamChemistryReport | null>;
  saveReport(report: TeamChemistryReport): Promise<TeamChemistryReport>;
}

const CHEMISTRY_STORAGE_KEY = 'peerly_team_chemistry_v1';

export class MockChemistryRepository implements IChemistryRepository {
  private reports: Record<string, TeamChemistryReport> = {};

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const raw = sessionStorage.getItem(CHEMISTRY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, TeamChemistryReport>;
        if (parsed && typeof parsed === 'object') {
          this.reports = parsed;
        }
      }
    } catch {
      // Safe fallback
    }
  }

  private persist(): void {
    try {
      sessionStorage.setItem(CHEMISTRY_STORAGE_KEY, JSON.stringify(this.reports));
    } catch {
      // Safe fallback
    }
  }

  async getCachedReport(teamId: string): Promise<TeamChemistryReport | null> {
    this.hydrate();
    const report = this.reports[teamId];
    return report ? { ...report } : null;
  }

  async saveReport(report: TeamChemistryReport): Promise<TeamChemistryReport> {
    this.reports[report.teamId] = { ...report };
    this.persist();
    return { ...report };
  }
}

export class ApiChemistryRepository implements IChemistryRepository {
  async getCachedReport(teamId: string): Promise<TeamChemistryReport | null> {
    return apiClient.get<TeamChemistryReport | null>(
      `/team-builder/chemistry/${encodeURIComponent(teamId)}`
    );
  }

  async saveReport(report: TeamChemistryReport): Promise<TeamChemistryReport> {
    return apiClient.post<TeamChemistryReport>('/team-builder/chemistry', report);
  }
}

export const chemistryRepository: IChemistryRepository = isRemoteApiEnabled()
  ? new ApiChemistryRepository()
  : new MockChemistryRepository();
