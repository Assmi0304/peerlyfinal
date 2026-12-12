import { useState, useEffect, useCallback, useMemo } from 'react';
import { useCurrentStudent } from './useCurrentStudent';
import { matchService } from '../services/matchService';
import { connectionService } from '../services/connectionService';
import { Match, ProfileCompletenessAnalysis } from '../types';

export type MatchSortOption = 'score' | 'skills' | 'roles' | 'availability' | 'interests';

export function useMatches() {
  const { currentStudent, studentId } = useCurrentStudent();

  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterMinScore, setFilterMinScore] = useState<number>(0);
  const [filterAvailability, setFilterAvailability] = useState('All');
  const [sortBy, setSortBy] = useState<MatchSortOption>('score');

  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  // Profile Completeness
  const profileCompleteness: ProfileCompletenessAnalysis = useMemo(() => {
    return matchService.getProfileCompleteness(currentStudent);
  }, [currentStudent]);

  // Load connections state
  const loadConnections = useCallback(async () => {
    try {
      const conns = await connectionService.getAllConnections(studentId || undefined);
      const connected = new Set<string>();
      const pending = new Set<string>();

      conns.forEach((c) => {
        if (c.status === 'connected') {
          connected.add(c.studentId);
        } else if (c.status === 'requested' || c.status === 'pending_approval') {
          pending.add(c.studentId);
        }
      });

      setConnectedIds(connected);
      setPendingIds(pending);
    } catch {
      // Ignore connection fetch errors
    }
  }, [studentId]);

  // Fetch matches
  const fetchMatches = useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setError(null);
      try {
        const results = await matchService.getMatchesForStudent(currentStudent, {
          forceRefresh,
        });
        setMatches(results);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to calculate peer matches.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [currentStudent]
  );

  useEffect(() => {
    fetchMatches();
    loadConnections();

    const handleUpdate = () => {
      loadConnections();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('peerly_connections_changed', handleUpdate);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('peerly_connections_changed', handleUpdate);
      }
    };
  }, [fetchMatches, loadConnections]);

  // Handle Connect
  const connectWithPeer = useCallback(
    async (targetStudentId: string, note?: string): Promise<boolean> => {
      try {
        await connectionService.sendConnectionRequest(targetStudentId, note, studentId || undefined);
        setPendingIds((prev) => new Set(prev).add(targetStudentId));
        return true;
      } catch {
        return false;
      }
    },
    [studentId]
  );

  // Refresh
  const refreshMatches = useCallback(async () => {
    await fetchMatches(true);
    await loadConnections();
  }, [fetchMatches, loadConnections]);

  // Filtered and sorted matches
  const filteredMatches = useMemo(() => {
    return matches
      .filter((m) => {
        const target = m.targetStudent;
        if (!target) return false;

        // Min score filter
        if (filterMinScore > 0 && m.overallScore < filterMinScore) {
          return false;
        }

        // Availability filter
        if (filterAvailability !== 'All' && target.availability !== filterAvailability) {
          return false;
        }

        // Role filter
        if (filterRole !== 'All') {
          const roleMatch = (target.preferredRoles || []).some((r) =>
            r.toLowerCase().includes(filterRole.toLowerCase())
          );
          if (!roleMatch) return false;
        }

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameMatch = target.name.toLowerCase().includes(q);
          const branchMatch = target.branch.toLowerCase().includes(q);
          const skillMatch = (target.skills || []).some((s) => s.toLowerCase().includes(q));
          const headlineMatch = (target.headline || '').toLowerCase().includes(q);
          if (!nameMatch && !branchMatch && !skillMatch && !headlineMatch) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'skills':
            return (
              (b.dimensionScores?.skillsSynergy ?? b.skillCompatibility) -
              (a.dimensionScores?.skillsSynergy ?? a.skillCompatibility)
            );
          case 'roles':
            return (
              (b.dimensionScores?.roleCompatibility ?? b.roleCompatibility) -
              (a.dimensionScores?.roleCompatibility ?? a.roleCompatibility)
            );
          case 'availability':
            return (
              (b.dimensionScores?.scheduleFit ?? b.availabilityCompatibility) -
              (a.dimensionScores?.scheduleFit ?? a.availabilityCompatibility)
            );
          case 'interests':
            return (
              (b.dimensionScores?.interestOverlap ?? 0) -
              (a.dimensionScores?.interestOverlap ?? 0)
            );
          case 'score':
          default:
            return b.overallScore - a.overallScore;
        }
      });
  }, [matches, filterMinScore, filterAvailability, filterRole, searchQuery, sortBy]);

  return {
    matches,
    filteredMatches,
    isLoading,
    error,
    currentStudent,
    profileCompleteness,
    selectedMatch,
    setSelectedMatch,
    searchQuery,
    setSearchQuery,
    filterRole,
    setFilterRole,
    filterMinScore,
    setFilterMinScore,
    filterAvailability,
    setFilterAvailability,
    sortBy,
    setSortBy,
    connectedIds,
    pendingIds,
    connectWithPeer,
    refreshMatches,
  };
}
