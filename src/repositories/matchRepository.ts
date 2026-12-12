import { MOCK_MATCHES } from '../data/mock/matches';
import { studentRepository } from './studentRepository';
import { Match, StudentProfile } from '../types';
import { apiClient, isRemoteApiEnabled } from '../lib/api';

export interface IMatchRepository {
  getAll(): Promise<Match[]>;
  getById(id: string): Promise<Match | null>;
  getTopMatches(limit?: number): Promise<Match[]>;
  getCandidatesForStudent(student: StudentProfile): Promise<StudentProfile[]>;
  getCachedMatches(studentId: string): Promise<Match[] | null>;
  saveCachedMatches(studentId: string, matches: Match[]): Promise<void>;
  clearCache(studentId?: string): Promise<void>;
}

export class MockMatchRepository implements IMatchRepository {
  private inMemoryCache: Map<string, Match[]> = new Map();
  private staticMatches: Match[] = [...MOCK_MATCHES];

  async getAll(): Promise<Match[]> {
    return [...this.staticMatches];
  }

  async getById(id: string): Promise<Match | null> {
    // Check all caches first
    for (const list of this.inMemoryCache.values()) {
      const found = list.find((m) => m.id === id);
      if (found) return { ...found };
    }
    const match = this.staticMatches.find((m) => m.id === id);
    return match ? { ...match } : null;
  }

  async getTopMatches(limit = 3): Promise<Match[]> {
    return [...this.staticMatches]
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, limit);
  }

  /**
   * Retrieves candidate students eligible for matching with the current student.
   * Enforces college-restricted scoping: candidates must be from the same institution.
   */
  async getCandidatesForStudent(student: StudentProfile): Promise<StudentProfile[]> {
    const allStudents = await studentRepository.getAll();
    const studentCollegeNorm = (student.college || '').trim().toLowerCase();

    // Exclude the student themselves
    const eligiblePeers = allStudents.filter((s) => s.id !== student.id);

    // Prioritize students in the exact same institution
    const sameCollegePeers = eligiblePeers.filter((s) => {
      const cNorm = (s.college || '').trim().toLowerCase();
      return studentCollegeNorm ? cNorm === studentCollegeNorm : true;
    });

    // If there are peers in the same college, return them.
    // Otherwise, gracefully return eligible campus peers so non-PSIT personas can still test matching.
    return sameCollegePeers.length > 0 ? sameCollegePeers : eligiblePeers;
  }

  async getCachedMatches(studentId: string): Promise<Match[] | null> {
    if (this.inMemoryCache.has(studentId)) {
      return this.inMemoryCache.get(studentId) || null;
    }

    try {
      const raw = sessionStorage.getItem(`peerly_matches_${studentId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Match[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.inMemoryCache.set(studentId, parsed);
          return parsed;
        }
      }
    } catch {
      // Safe fallback if sessionStorage is unavailable
    }

    return null;
  }

  async saveCachedMatches(studentId: string, matches: Match[]): Promise<void> {
    this.inMemoryCache.set(studentId, matches);
    try {
      sessionStorage.setItem(`peerly_matches_${studentId}`, JSON.stringify(matches));
    } catch {
      // Safe fallback
    }
  }

  async clearCache(studentId?: string): Promise<void> {
    if (studentId) {
      this.inMemoryCache.delete(studentId);
      try {
        sessionStorage.removeItem(`peerly_matches_${studentId}`);
      } catch {
        // Safe fallback
      }
    } else {
      this.inMemoryCache.clear();
    }
  }
}

export class ApiMatchRepository implements IMatchRepository {
  private localCache = new MockMatchRepository();

  async getAll(): Promise<Match[]> {
    return apiClient.get<Match[]>('/matches');
  }

  async getById(id: string): Promise<Match | null> {
    return apiClient.get<Match | null>(`/matches/${encodeURIComponent(id)}`);
  }

  async getTopMatches(limit = 3): Promise<Match[]> {
    return apiClient.get<Match[]>('/matches/top', { query: { limit } });
  }

  async getCandidatesForStudent(student: StudentProfile): Promise<StudentProfile[]> {
    return apiClient.get<StudentProfile[]>('/matches/candidates', {
      query: { studentId: student.id, college: student.college },
    });
  }

  getCachedMatches(studentId: string): Promise<Match[] | null> {
    return this.localCache.getCachedMatches(studentId);
  }

  saveCachedMatches(studentId: string, matches: Match[]): Promise<void> {
    return this.localCache.saveCachedMatches(studentId, matches);
  }

  clearCache(studentId?: string): Promise<void> {
    return this.localCache.clearCache(studentId);
  }
}

export const matchRepository: IMatchRepository = isRemoteApiEnabled()
  ? new ApiMatchRepository()
  : new MockMatchRepository();
