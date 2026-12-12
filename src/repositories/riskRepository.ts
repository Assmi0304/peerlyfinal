import { apiClient, isRemoteApiEnabled } from '../lib/api';
import { TeamRiskAssessment } from '../types/teamBuilder';

export interface IRiskRepository {
  getAssessment(teamId: string): Promise<TeamRiskAssessment | null>;
  saveAssessment(teamId: string, assessment: TeamRiskAssessment): Promise<TeamRiskAssessment>;
}

const RISK_STORAGE_KEY = 'peerly_team_risk_v1';

export class MockRiskRepository implements IRiskRepository {
  private assessments: Record<string, TeamRiskAssessment> = {};

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const raw = sessionStorage.getItem(RISK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, TeamRiskAssessment>;
        if (parsed && typeof parsed === 'object') {
          this.assessments = parsed;
        }
      }
    } catch {
      // Safe fallback
    }
  }

  private persist(): void {
    try {
      sessionStorage.setItem(RISK_STORAGE_KEY, JSON.stringify(this.assessments));
    } catch {
      // Safe fallback
    }
  }

  async getAssessment(teamId: string): Promise<TeamRiskAssessment | null> {
    this.hydrate();
    const item = this.assessments[teamId];
    return item ? { ...item } : null;
  }

  async saveAssessment(teamId: string, assessment: TeamRiskAssessment): Promise<TeamRiskAssessment> {
    this.assessments[teamId] = { ...assessment };
    this.persist();
    return { ...assessment };
  }
}

export class ApiRiskRepository implements IRiskRepository {
  async getAssessment(teamId: string): Promise<TeamRiskAssessment | null> {
    return apiClient.get<TeamRiskAssessment | null>(
      `/team-builder/risk/${encodeURIComponent(teamId)}`
    );
  }

  async saveAssessment(teamId: string, assessment: TeamRiskAssessment): Promise<TeamRiskAssessment> {
    return apiClient.post<TeamRiskAssessment>(
      `/team-builder/risk/${encodeURIComponent(teamId)}`,
      assessment
    );
  }
}

export const riskRepository: IRiskRepository = isRemoteApiEnabled()
  ? new ApiRiskRepository()
  : new MockRiskRepository();
