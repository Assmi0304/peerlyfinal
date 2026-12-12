import React from 'react';
import { Search, SlidersHorizontal, RotateCcw, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { MatchSortOption } from '../../hooks/useMatches';

interface MatchFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterMinScore: number;
  onMinScoreChange: (score: number) => void;
  filterRole: string;
  onRoleChange: (role: string) => void;
  filterAvailability: string;
  onAvailabilityChange: (avail: string) => void;
  sortBy: MatchSortOption;
  onSortChange: (sort: MatchSortOption) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  totalCount: number;
  filteredCount: number;
}

const SCORE_OPTIONS = [
  { label: 'All Scores', value: 0 },
  { label: '80%+ Match', value: 80 },
  { label: '85%+ Synergy', value: 85 },
  { label: '90%+ Prime', value: 90 },
];

const ROLE_OPTIONS = [
  'All',
  'Frontend',
  'Backend',
  'Full-Stack',
  'AI',
  'UI/UX',
  'Hardware',
  'Product',
  'DevOps',
];

const AVAILABILITY_OPTIONS = [
  'All',
  'Actively Looking',
  'Open to Collaboration',
];

const SORT_OPTIONS: { label: string; value: MatchSortOption }[] = [
  { label: 'Highest Overall Match', value: 'score' },
  { label: 'Skills Synergy (30%)', value: 'skills' },
  { label: 'Role Compatibility (25%)', value: 'roles' },
  { label: 'Schedule Fit (10%)', value: 'availability' },
  { label: 'Interest Overlap (20%)', value: 'interests' },
];

export const MatchFilterBar: React.FC<MatchFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  filterMinScore,
  onMinScoreChange,
  filterRole,
  onRoleChange,
  filterAvailability,
  onAvailabilityChange,
  sortBy,
  onSortChange,
  onReset,
  hasActiveFilters,
  totalCount,
  filteredCount,
}) => {
  return (
    <div className="space-y-3.5 bg-[#0B0D10] border border-[#1A1F26] p-4 sm:p-5 rounded-2xl">
      {/* Row 1: Search & Sort */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E97A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search candidates by name, tech skills, or role..."
            className="w-full pl-10 pr-4 py-2 bg-[#000000] border border-[#1F2937] rounded-xl text-sm text-white placeholder-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus:ring-1 focus:ring-[#2563FF] transition-all"
          />
        </div>

        {/* Sort select */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-[#8E97A4] hidden lg:inline">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as MatchSortOption)}
            className="px-3 py-2 bg-[#000000] border border-[#1F2937] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#2563FF] cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Filter chips */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-[#141920]">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Minimum score pills */}
          <div className="flex items-center rounded-lg bg-[#000000] p-0.5 border border-[#1F2937]">
            {SCORE_OPTIONS.map((opt) => {
              const active = filterMinScore === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onMinScoreChange(opt.value)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-all ${
                    active
                      ? 'bg-[#2563FF] text-white font-semibold'
                      : 'text-[#8A929E] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Role select */}
          <select
            value={filterRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className="px-2.5 py-1 bg-[#000000] border border-[#1F2937] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-[#2563FF] cursor-pointer"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r === 'All' ? 'All Roles' : r}
              </option>
            ))}
          </select>

          {/* Availability select */}
          <select
            value={filterAvailability}
            onChange={(e) => onAvailabilityChange(e.target.value)}
            className="px-2.5 py-1 bg-[#000000] border border-[#1F2937] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-[#2563FF] cursor-pointer"
          >
            {AVAILABILITY_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a === 'All' ? 'All Availability' : a}
              </option>
            ))}
          </select>
        </div>

        {/* Status and Reset */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[#8E97A4]">
            Showing <strong className="text-white">{filteredCount}</strong> of {totalCount} peers
          </span>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              icon={<RotateCcw className="w-3 h-3" />}
              className="text-[#8A929E] hover:text-white px-2 py-1 text-xs"
            >
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
