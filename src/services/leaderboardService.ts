import { leaderboardRepository, ILeaderboardRepository } from '../repositories/leaderboardRepository';
import { LeaderboardEntry, UserSettings } from '../types';

export class LeaderboardService {
  constructor(private repo: ILeaderboardRepository = leaderboardRepository) {}

  async getAllRankings(): Promise<LeaderboardEntry[]> {
    return this.repo.getAll();
  }

  async getTopRanked(limit = 5): Promise<LeaderboardEntry[]> {
    return this.repo.getTopRanked(limit);
  }

  async getUserSettings(): Promise<UserSettings> {
    return this.repo.getUserSettings();
  }

  async updateUserSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    return this.repo.updateUserSettings(settings);
  }
}

export const leaderboardService = new LeaderboardService();
