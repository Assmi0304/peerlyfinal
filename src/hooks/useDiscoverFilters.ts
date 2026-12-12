import { useState, useMemo, useEffect, useCallback } from 'react';
import { StudentProfile, YearOfStudy, AvailabilityStatus } from '../types';
import { studentService } from '../services/studentService';

export interface DiscoverFilterState {
  searchQuery: string;
  selectedBranch: string;
  selectedYear: string;
  selectedSkill: string;
  selectedAvailability: string;
  selectedRole: string;
  sortBy: 'match' | 'endorsements' | 'hackathons' | 'projects' | 'name';
  viewMode: 'grid' | 'compact';
}

export interface ActiveFilterItem {
  id: string;
  type: keyof DiscoverFilterState;
  label: string;
  value: string;
}

export interface UseDiscoverFiltersReturn {
  students: StudentProfile[];
  filteredStudents: StudentProfile[];
  loading: boolean;
  error: string | null;
  filters: DiscoverFilterState;
  activeFilters: ActiveFilterItem[];
  activeFilterCount: number;
  totalCount: number;
  filteredCount: number;
  setSearchQuery: (query: string) => void;
  setSelectedBranch: (branch: string) => void;
  setSelectedYear: (year: string) => void;
  setSelectedSkill: (skill: string) => void;
  setSelectedAvailability: (availability: string) => void;
  setSelectedRole: (role: string) => void;
  setSortBy: (sort: 'match' | 'endorsements' | 'hackathons' | 'projects' | 'name') => void;
  setViewMode: (mode: 'grid' | 'compact') => void;
  removeFilter: (filterId: string) => void;
  resetFilters: () => void;
  reloadStudents: () => Promise<void>;
}

const INITIAL_FILTERS: DiscoverFilterState = {
  searchQuery: '',
  selectedBranch: 'All',
  selectedYear: 'All',
  selectedSkill: 'All',
  selectedAvailability: 'All',
  selectedRole: 'All',
  sortBy: 'match',
  viewMode: 'grid',
};

export function useDiscoverFilters(): UseDiscoverFiltersReturn {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DiscoverFilterState>(INITIAL_FILTERS);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await studentService.getAllStudents();
      setStudents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load students directory');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  }, []);

  const setSelectedBranch = useCallback((selectedBranch: string) => {
    setFilters((prev) => ({ ...prev, selectedBranch }));
  }, []);

  const setSelectedYear = useCallback((selectedYear: string) => {
    setFilters((prev) => ({ ...prev, selectedYear }));
  }, []);

  const setSelectedSkill = useCallback((selectedSkill: string) => {
    setFilters((prev) => ({ ...prev, selectedSkill }));
  }, []);

  const setSelectedAvailability = useCallback((selectedAvailability: string) => {
    setFilters((prev) => ({ ...prev, selectedAvailability }));
  }, []);

  const setSelectedRole = useCallback((selectedRole: string) => {
    setFilters((prev) => ({ ...prev, selectedRole }));
  }, []);

  const setSortBy = useCallback((sortBy: 'match' | 'endorsements' | 'hackathons' | 'projects' | 'name') => {
    setFilters((prev) => ({ ...prev, sortBy }));
  }, []);

  const setViewMode = useCallback((viewMode: 'grid' | 'compact') => {
    setFilters((prev) => ({ ...prev, viewMode }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters((prev) => ({
      ...INITIAL_FILTERS,
      viewMode: prev.viewMode, // preserve UI layout view choice
    }));
  }, []);

  const removeFilter = useCallback((filterId: string) => {
    setFilters((prev) => {
      switch (filterId) {
        case 'search':
          return { ...prev, searchQuery: '' };
        case 'branch':
          return { ...prev, selectedBranch: 'All' };
        case 'year':
          return { ...prev, selectedYear: 'All' };
        case 'skill':
          return { ...prev, selectedSkill: 'All' };
        case 'availability':
          return { ...prev, selectedAvailability: 'All' };
        case 'role':
          return { ...prev, selectedRole: 'All' };
        default:
          return prev;
      }
    });
  }, []);

  // Compute active filters list for visual chips
  const activeFilters = useMemo<ActiveFilterItem[]>(() => {
    const list: ActiveFilterItem[] = [];

    if (filters.searchQuery.trim()) {
      list.push({
        id: 'search',
        type: 'searchQuery',
        label: `"${filters.searchQuery.trim()}"`,
        value: filters.searchQuery.trim(),
      });
    }

    if (filters.selectedBranch !== 'All') {
      list.push({
        id: 'branch',
        type: 'selectedBranch',
        label: `Branch: ${filters.selectedBranch}`,
        value: filters.selectedBranch,
      });
    }

    if (filters.selectedYear !== 'All') {
      list.push({
        id: 'year',
        type: 'selectedYear',
        label: `Year: ${filters.selectedYear}`,
        value: filters.selectedYear,
      });
    }

    if (filters.selectedSkill !== 'All') {
      list.push({
        id: 'skill',
        type: 'selectedSkill',
        label: `Skill: ${filters.selectedSkill}`,
        value: filters.selectedSkill,
      });
    }

    if (filters.selectedAvailability !== 'All') {
      list.push({
        id: 'availability',
        type: 'selectedAvailability',
        label: `Status: ${filters.selectedAvailability}`,
        value: filters.selectedAvailability,
      });
    }

    if (filters.selectedRole !== 'All') {
      list.push({
        id: 'role',
        type: 'selectedRole',
        label: `Role: ${filters.selectedRole}`,
        value: filters.selectedRole,
      });
    }

    return list;
  }, [filters]);

  // Compute filtered & sorted students list
  const filteredStudents = useMemo(() => {
    const q = filters.searchQuery.toLowerCase().trim();

    const filtered = students.filter((student) => {
      // 1. Text Search matching
      if (q) {
        const matchesName = student.name.toLowerCase().includes(q);
        const matchesHeadline = student.headline.toLowerCase().includes(q);
        const matchesBio = student.bio.toLowerCase().includes(q);
        const matchesBranch = student.branch.toLowerCase().includes(q);
        const matchesCollege = student.college.toLowerCase().includes(q);
        const matchesSkills = student.skills.some((sk) => sk.toLowerCase().includes(q));
        const matchesRoles = student.preferredRoles.some((r) => r.toLowerCase().includes(q));
        const matchesInterests = student.interests.some((i) => i.toLowerCase().includes(q));

        if (!matchesName && !matchesHeadline && !matchesBio && !matchesBranch && !matchesCollege && !matchesSkills && !matchesRoles && !matchesInterests) {
          return false;
        }
      }

      // 2. Branch Filter
      if (filters.selectedBranch !== 'All') {
        const branchQuery = filters.selectedBranch.toLowerCase();
        if (!student.branch.toLowerCase().includes(branchQuery)) {
          return false;
        }
      }

      // 3. Year Filter
      if (filters.selectedYear !== 'All') {
        if (student.year !== filters.selectedYear) {
          return false;
        }
      }

      // 4. Skill Filter
      if (filters.selectedSkill !== 'All') {
        const skillQuery = filters.selectedSkill.toLowerCase();
        if (!student.skills.some((sk) => sk.toLowerCase() === skillQuery)) {
          return false;
        }
      }

      // 5. Availability Filter
      if (filters.selectedAvailability !== 'All') {
        if (student.availability !== filters.selectedAvailability) {
          return false;
        }
      }

      // 6. Role Filter
      if (filters.selectedRole !== 'All') {
        const roleQuery = filters.selectedRole.toLowerCase();
        if (!student.preferredRoles.some((r) => r.toLowerCase().includes(roleQuery))) {
          return false;
        }
      }

      return true;
    });

    // Sort deterministic
    return filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'match':
          return (b.matchScore || 0) - (a.matchScore || 0);
        case 'endorsements':
          return (b.endorsementsCount || 0) - (a.endorsementsCount || 0);
        case 'hackathons':
          return b.hackathonsCount - a.hackathonsCount;
        case 'projects':
          return b.projectsCount - a.projectsCount;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
  }, [students, filters]);

  return {
    students,
    filteredStudents,
    loading,
    error,
    filters,
    activeFilters,
    activeFilterCount: activeFilters.length,
    totalCount: students.length,
    filteredCount: filteredStudents.length,
    setSearchQuery,
    setSelectedBranch,
    setSelectedYear,
    setSelectedSkill,
    setSelectedAvailability,
    setSelectedRole,
    setSortBy,
    setViewMode,
    removeFilter,
    resetFilters,
    reloadStudents: fetchStudents,
  };
}
