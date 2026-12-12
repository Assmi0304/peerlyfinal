import React from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  RotateCcw, 
  LayoutGrid, 
  List,
  ChevronDown
} from 'lucide-react';
import { SearchInput } from '../ui/SearchInput';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { ActiveFilterItem } from '../../hooks/useDiscoverFilters';

export interface DiscoverFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedBranch: string;
  onBranchChange: (b: string) => void;
  selectedYear: string;
  onYearChange: (y: string) => void;
  selectedSkill: string;
  onSkillChange: (s: string) => void;
  selectedAvailability: string;
  onAvailabilityChange: (a: string) => void;
  selectedRole: string;
  onRoleChange: (r: string) => void;
  sortBy: 'match' | 'endorsements' | 'hackathons' | 'projects' | 'name';
  onSortChange: (sort: 'match' | 'endorsements' | 'hackathons' | 'projects' | 'name') => void;
  viewMode: 'grid' | 'compact';
  onViewModeChange: (mode: 'grid' | 'compact') => void;
  activeFilters: ActiveFilterItem[];
  onRemoveFilter: (id: string) => void;
  onResetFilters: () => void;
  totalCount: number;
  filteredCount: number;
}

const BRANCH_OPTIONS = [
  { value: 'All', label: 'All Branches' },
  { value: 'Computer Science', label: 'Computer Science & Engineering' },
  { value: 'Information Technology', label: 'Information Technology' },
  { value: 'AI & ML', label: 'Computer Science (AI & ML)' },
  { value: 'Electronics', label: 'Electronics & Communication' },
  { value: 'Mechanical', label: 'Mechanical Engineering' },
  { value: 'MBA', label: 'MBA (Tech Management)' },
  { value: 'Biotech', label: 'Biotechnology & Computing' },
];

const YEAR_OPTIONS = [
  { value: 'All', label: 'All Years of Study' },
  { value: '1st Year', label: '1st Year' },
  { value: '2nd Year', label: '2nd Year' },
  { value: '3rd Year', label: '3rd Year' },
  { value: '4th Year', label: '4th Year' },
  { value: 'Postgraduate', label: 'Postgraduate' },
  { value: 'Alumni', label: 'Alumni' },
];

const AVAILABILITY_OPTIONS = [
  { value: 'All', label: 'All Availabilities' },
  { value: 'Actively Looking', label: 'Actively Looking' },
  { value: 'Open to Collaboration', label: 'Open to Collaboration' },
  { value: 'Focused on Current Team', label: 'Focused on Current Team' },
];

const ROLE_OPTIONS = [
  { value: 'All', label: 'All Roles' },
  { value: 'Full-Stack', label: 'Full-Stack Developer' },
  { value: 'Frontend', label: 'Frontend Engineer' },
  { value: 'Backend', label: 'Backend Engineer' },
  { value: 'ML', label: 'Machine Learning / AI' },
  { value: 'UI/UX', label: 'UI/UX Designer' },
  { value: 'Product', label: 'Product Manager' },
  { value: 'Hardware', label: 'Hardware / IoT' },
  { value: 'DevOps', label: 'DevOps & Cloud' },
  { value: 'Robotics', label: 'Robotics / CAD' },
  { value: 'Bioinformatics', label: 'Bioinformatics' },
];

const VALID_SORT_VALUES = ['match', 'endorsements', 'hackathons', 'projects', 'name'] as const;
type SortOption = typeof VALID_SORT_VALUES[number];

const isSortOption = (val: string): val is SortOption => {
  return (VALID_SORT_VALUES as readonly string[]).includes(val);
};

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'match', label: 'Highest AI Match Score' },
  { value: 'endorsements', label: 'Most Endorsements' },
  { value: 'hackathons', label: 'Most Hackathon Wins' },
  { value: 'projects', label: 'Most Production Projects' },
  { value: 'name', label: 'Student Name (A-Z)' },
];

const POPULAR_SKILL_PILLS = [
  'All',
  'React',
  'TypeScript',
  'Python',
  'PyTorch',
  'Go',
  'Node.js',
  'UI/UX Design',
  'Figma',
  'Tailwind CSS',
  'ESP32',
  'Docker',
  'Kubernetes',
  'AWS',
  'SolidWorks',
  'Product Management',
];

export const DiscoverFilterBar: React.FC<DiscoverFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedBranch,
  onBranchChange,
  selectedYear,
  onYearChange,
  selectedSkill,
  onSkillChange,
  selectedAvailability,
  onAvailabilityChange,
  selectedRole,
  onRoleChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeFilters,
  onRemoveFilter,
  onResetFilters,
  totalCount,
  filteredCount,
}) => {
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  return (
    <div className="space-y-4 py-4">
      {/* Search and Primary Selects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search Field */}
        <div className="md:col-span-4 lg:col-span-5">
          <SearchInput
            placeholder="Search by name, skills, roles, bio..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onClear={() => onSearchChange('')}
            shortcutHint="Search"
          />
        </div>

        {/* Branch Filter */}
        <div className="md:col-span-4 lg:col-span-3">
          <Select
            options={BRANCH_OPTIONS}
            value={selectedBranch}
            onChange={(e) => onBranchChange(e.target.value)}
          />
        </div>

        {/* Year Filter */}
        <div className="md:col-span-4 lg:col-span-2">
          <Select
            options={YEAR_OPTIONS}
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
          />
        </div>

        {/* Sort & Toggle Controls */}
        <div className="md:col-span-12 lg:col-span-2 flex items-center gap-2 justify-between lg:justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`text-xs font-mono shrink-0 ${
              showAdvanced || selectedAvailability !== 'All' || selectedRole !== 'All' 
                ? 'border-[#2563FF] text-[#38BDF8] bg-[#2563FF]/10' 
                : 'text-[#A7ADB5]'
            }`}
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
          >
            Filters {activeFilters.length > 0 && `(${activeFilters.length})`}
          </Button>

          <div className="flex items-center rounded-xl bg-[#0B0D10] border border-[#1A1F26] p-0.5 shrink-0">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#2563FF] text-white' : 'text-[#8E97A4] hover:text-white'
              }`}
              title="Grid View"
              aria-label="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onViewModeChange('compact')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'compact' ? 'bg-[#2563FF] text-white' : 'text-[#8E97A4] hover:text-white'
              }`}
              title="Compact View"
              aria-label="Compact View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Filter Tray */}
      {showAdvanced && (
        <div className="p-4 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="text-[11px] font-mono uppercase text-[#8E97A4] block mb-1">
              Collaboration Availability
            </label>
            <Select
              options={AVAILABILITY_OPTIONS}
              value={selectedAvailability}
              onChange={(e) => onAvailabilityChange(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-[#8E97A4] block mb-1">
              Target Collaboration Role
            </label>
            <Select
              options={ROLE_OPTIONS}
              value={selectedRole}
              onChange={(e) => onRoleChange(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-[#8E97A4] block mb-1">
              Sort Order
            </label>
            <Select
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={(e) => {
                const val = e.target.value;
                if (isSortOption(val)) {
                  onSortChange(val);
                }
              }}
            />
          </div>
        </div>
      )}

      {/* Quick Skill Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
        <span className="text-[11px] font-mono text-[#8E97A4] uppercase flex items-center gap-1 shrink-0 mr-1">
          Skill:
        </span>
        {POPULAR_SKILL_PILLS.map((skill) => {
          const isSelected = selectedSkill === skill;
          return (
            <button
              key={skill}
              onClick={() => onSkillChange(skill)}
              className={`px-3 py-1 rounded-lg text-xs font-mono whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'bg-[#0B0D10] text-[#A7ADB5] border border-[#1A1F26] hover:text-white hover:border-[#2563FF]/40'
              }`}
            >
              {skill}
            </button>
          );
        })}
      </div>

      {/* Active Filter Chips & Summary Bar */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#141920]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-[#8E97A4] mr-1">Active Filters:</span>
            {activeFilters.map((f) => (
              <span
                key={f.id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono bg-[#11151A] border border-[#1E2530] text-[#38BDF8]"
              >
                <span>{f.label}</span>
                <button
                  onClick={() => onRemoveFilter(f.id)}
                  className="hover:text-white p-0.5 rounded transition-colors cursor-pointer"
                  aria-label={`Remove filter ${f.label}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button
              onClick={onResetFilters}
              className="text-xs font-mono text-[#8E97A4] hover:text-[#38BDF8] underline ml-2 transition-colors cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset all
            </button>
          </div>

          <div className="text-xs font-mono text-[#8E97A4]">
            Showing <strong className="text-white">{filteredCount}</strong> of <strong className="text-white">{totalCount}</strong> verified peers
          </div>
        </div>
      )}
    </div>
  );
};
