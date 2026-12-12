import { matchRepository, IMatchRepository } from '../repositories/matchRepository';
import { calculateStudentCompatibility } from './matching/matchingEngine';
import { calculateProfileCompleteness } from './matching/profileCompleteness';
import { Match, StudentProfile, ProfileCompletenessAnalysis } from '../types';

export class MatchService {
  constructor(private repo: IMatchRepository = matchRepository) {}

  /**
   * Generates or retrieves personalized peer matches for a given student.
   * Evaluates candidates across 5 deterministic dimensions and ranks by score descending.
   */
  async getMatchesForStudent(
    student: StudentProfile | null,
    options: { forceRefresh?: boolean } = {}
  ): Promise<Match[]> {
    if (!student) {
      return this.repo.getAll();
    }

    // 1. Check cached results unless refresh forced
    if (!options.forceRefresh) {
      const cached = await this.repo.getCachedMatches(student.id);
      if (cached && cached.length > 0) {
        return cached;
      }
    }

    // 2. Obtain eligible candidates within the college/institution scope
    const candidates = await this.repo.getCandidatesForStudent(student);
    if (candidates.length === 0) {
      return [];
    }

    // 3. Compute deterministic compatibility for each candidate
    const matches = candidates.map((candidate) =>
      calculateStudentCompatibility(student, candidate)
    );

    // 4. Rank candidates by overall compatibility descending
    matches.sort((a, b) => b.overallScore - a.overallScore);

    // 5. Cache results for instant future renders
    await this.repo.saveCachedMatches(student.id, matches);

    return matches;
  }

  /**
   * Returns top N matches for dashboard or overview widgets, personalized if student provided.
   */
  async getTopMatches(
    limit = 3,
    student?: StudentProfile | null
  ): Promise<Match[]> {
    if (student) {
      const studentMatches = await this.getMatchesForStudent(student);
      return studentMatches.slice(0, limit);
    }
    return this.repo.getTopMatches(limit);
  }

  /**
   * Retrieves all matches (backwards compatibility).
   */
  async getAllMatches(): Promise<Match[]> {
    return this.repo.getAll();
  }

  /**
   * Retrieves a specific match by ID.
   */
  async getMatchById(id: string, student?: StudentProfile | null): Promise<Match | null> {
    if (student) {
      const studentMatches = await this.getMatchesForStudent(student);
      const found = studentMatches.find((m) => m.id === id);
      if (found) return found;
    }
    return this.repo.getById(id);
  }

  /**
   * Analyzes profile completeness to guide the student in improving matching precision.
   */
  getProfileCompleteness(student: StudentProfile | null): ProfileCompletenessAnalysis {
    return calculateProfileCompleteness(student);
  }

  /**
   * Refreshes matches for a student, bypassing cache.
   */
  async refreshMatches(student: StudentProfile | null): Promise<Match[]> {
    if (student) {
      await this.repo.clearCache(student.id);
      return this.getMatchesForStudent(student, { forceRefresh: true });
    }
    return this.repo.getAll();
  }
}

export const matchService = new MatchService();
