import { MOCK_LEADERBOARD, DEFAULT_USER_SETTINGS } from '../data/mock/leaderboard';
import { LeaderboardEntry, UserSettings } from '../types';

export interface ILeaderboardRepository {
  getAll(): Promise<LeaderboardEntry[]>;
  getTopRanked(limit?: number): Promise<LeaderboardEntry[]>;
  getUserSettings(): Promise<UserSettings>;
  updateUserSettings(settings: Partial<UserSettings>): Promise<UserSettings>;
}

export class MockLeaderboardRepository implements ILeaderboardRepository {
  private leaderboard: LeaderboardEntry[] = [...MOCK_LEADERBOARD];
  private settings: UserSettings = { ...DEFAULT_USER_SETTINGS };

  async getAll(): Promise<LeaderboardEntry[]> {
    return [...this.leaderboard];
  }

  async getTopRanked(limit = 5): Promise<LeaderboardEntry[]> {
    return [...this.leaderboard].sort((a, b) => a.rank - b.rank).slice(0, limit);
  }

  async getUserSettings(): Promise<UserSettings> {
    return { ...this.settings };
  }

  async updateUserSettings(updated: Partial<UserSettings>): Promise<UserSettings> {
    this.settings = { ...this.settings, ...updated };
    return { ...this.settings };
  }
}

export const leaderboardRepository = new MockLeaderboardRepository();
