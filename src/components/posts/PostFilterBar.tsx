import React from 'react';
import { 
  Search, 
  X, 
  SlidersHorizontal, 
  RotateCcw,
  Bookmark,
  UserCheck,
  Globe,
  ArrowUpDown,
  Sparkles,
  Flame,
  Clock,
  Briefcase
} from 'lucide-react';
import { PostTab } from '../../hooks/usePosts';
import { PostSortOption } from '../../types';
import { cn } from '../../lib/utils/cn';

export interface PostFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeTab: PostTab;
  onTabChange: (tab: PostTab) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedProjectType: string;
  onProjectTypeChange: (type: string) => void;
  selectedUrgency: string;
  onUrgencyChange: (urgency: string) => void;
  selectedSkill: string;
  onSkillChange: (skill: string) => void;
  selectedRole?: string;
  onRoleChange?: (role: string) => void;
  selectedAvailability?: string;
  onAvailabilityChange?: (availability: string) => void;
  sortBy?: PostSortOption;
  onSortChange?: (sort: PostSortOption) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  counts: {
    total: number;
    myPosts: number;
    bookmarked: number;
  };
  isAuthenticated: boolean;
}

const CATEGORIES = [
  'All',
  'Hackathon',
  'Startup',
  'Research',
  'Open Source',
  'Coursework',
  'Design Project',
  'Technical Project',
];

const PROJECT_TYPES = [
  'All',
  'Web / Full-Stack',
  'AI / Machine Learning',
  'Mobile App',
  'Hardware / IoT',
  'UI / UX Design',
  'Robotics',
  'Systems & DevOps',
  'Data Science',
];

const URGENCIES = ['All', 'High', 'Normal', 'Flexible'];

const POPULAR_SKILLS = [
  'All',
  'React',
  'TypeScript',
  'Python',
  'PyTorch',
  'Figma',
  'Node.js',
  'OpenCV',
  'Tailwind CSS',
  'Flutter',
];

const POPULAR_ROLES = [
  'All',
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'UI/UX Designer',
  'ML Engineer',
  'Robotics Software Lead',
  'Mobile Flutter Dev',
];

const AVAILABILITY_OPTIONS = [
  'All',
  '8-10 hrs/week',
  '10-15 hrs/week',
  '15-20 hrs/week',
  '20+ hrs/week',
];

export const PostFilterBar: React.FC<PostFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  selectedCategory,
  onCategoryChange,
  selectedProjectType,
  onProjectTypeChange,
  selectedUrgency,
  onUrgencyChange,
  selectedSkill,
  onSkillChange,
  selectedRole = 'All',
  onRoleChange,
  selectedAvailability = 'All',
  onAvailabilityChange,
  sortBy = 'newest',
  onSortChange,
  hasActiveFilters,
  onClearFilters,
  counts,
  isAuthenticated,
}) => {
  return (
    <div className="space-y-4" id="post-filter-bar">
      {/* Primary Row: Tab Navigation & Responsive Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        {/* Scope Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-[#0B0D10] border border-[#1A1F26] shrink-0 self-start">
          <button
            type="button"
            onClick={() => onTabChange('all')}
            className={cn(
              'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer',
              activeTab === 'all'
                ? 'bg-[#2563FF] text-white shadow-sm'
                : 'text-[#8E97A4] hover:text-[#A7ADB5]'
            )}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>All Posts</span>
            <span
              className={cn(
                'px-1.5 py-0.2 rounded text-[10px]',
                activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-[#161B22] text-[#8E97A4]'
              )}
            >
              {counts.total}
            </span>
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => onTabChange('my-posts')}
              className={cn(
                'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer',
                activeTab === 'my-posts'
                  ? 'bg-[#2563FF] text-white shadow-sm'
                  : 'text-[#8E97A4] hover:text-[#A7ADB5]'
              )}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>My Posts</span>
              <span
                className={cn(
                  'px-1.5 py-0.2 rounded text-[10px]',
                  activeTab === 'my-posts' ? 'bg-white/20 text-white' : 'bg-[#161B22] text-[#8E97A4]'
                )}
              >
                {counts.myPosts}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onTabChange('bookmarked')}
            className={cn(
              'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer',
              activeTab === 'bookmarked'
                ? 'bg-[#2563FF] text-white shadow-sm'
                : 'text-[#8E97A4] hover:text-[#A7ADB5]'
            )}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved</span>
            <span
              className={cn(
                'px-1.5 py-0.2 rounded text-[10px]',
                activeTab === 'bookmarked' ? 'bg-white/20 text-white' : 'bg-[#161B22] text-[#8E97A4]'
              )}
            >
              {counts.bookmarked}
            </span>
          </button>
        </div>

        {/* Search Input & Sort Selector */}
        <div className="flex items-center gap-2.5 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E97A4]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by keyword, role, stack, or campus..."
              className="w-full pl-10 pr-10 py-2 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-sm text-white placeholder-[#8E97A4] focus:outline-none focus:border-[#2563FF] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8E97A4] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Menu */}
          {onSortChange && (
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="post-sort-select" className="sr-only">Sort collaborations by</label>
              <div className="relative">
                <select
                  id="post-sort-select"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as PostSortOption)}
                  className="pl-8 pr-7 py-2 rounded-xl text-xs font-mono bg-[#0B0D10] text-[#E6EDF3] border border-[#1A1F26] hover:border-[#262D38] focus:outline-none focus:border-[#2563FF] cursor-pointer appearance-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="relevance">Most Relevant</option>
                  <option value="engagement">Most Active</option>
                  <option value="urgency">Urgent First</option>
                </select>
                <ArrowUpDown className="w-3.5 h-3.5 text-[#8E97A4] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[10px] text-[#8E97A4]">▼</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Secondary Row: Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-mono font-medium whitespace-nowrap transition-colors border cursor-pointer shrink-0',
                isSelected
                  ? 'bg-[#161B22] text-white border-[#2563FF] shadow-sm'
                  : 'bg-[#0B0D10] text-[#8E97A4] hover:text-[#A7ADB5] border-[#1A1F26] hover:border-[#262D38]'
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Tertiary Row: Granular Composable Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#1A1F26]/70">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-[#8E97A4] flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563FF]" /> Filter:
          </span>

          {/* Project Type Domain */}
          <select
            value={selectedProjectType}
            onChange={(e) => onProjectTypeChange(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#0B0D10] text-[#A7ADB5] border border-[#1A1F26] hover:border-[#262D38] focus:outline-none focus:border-[#2563FF] cursor-pointer"
          >
            <option value="All">All Domains</option>
            {PROJECT_TYPES.filter((t) => t !== 'All').map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          {/* Role Needed */}
          {onRoleChange && (
            <select
              value={selectedRole}
              onChange={(e) => onRoleChange(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#0B0D10] text-[#A7ADB5] border border-[#1A1F26] hover:border-[#262D38] focus:outline-none focus:border-[#2563FF] cursor-pointer"
            >
              <option value="All">All Roles</option>
              {POPULAR_ROLES.filter((r) => r !== 'All').map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          )}

          {/* Skill / Technology */}
          <select
            value={selectedSkill}
            onChange={(e) => onSkillChange(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#0B0D10] text-[#A7ADB5] border border-[#1A1F26] hover:border-[#262D38] focus:outline-none focus:border-[#2563FF] cursor-pointer"
          >
            <option value="All">All Skills</option>
            {POPULAR_SKILLS.filter((s) => s !== 'All').map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>

          {/* Commitment / Availability */}
          {onAvailabilityChange && (
            <select
              value={selectedAvailability}
              onChange={(e) => onAvailabilityChange(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#0B0D10] text-[#A7ADB5] border border-[#1A1F26] hover:border-[#262D38] focus:outline-none focus:border-[#2563FF] cursor-pointer"
            >
              <option value="All">All Commitment</option>
              {AVAILABILITY_OPTIONS.filter((a) => a !== 'All').map((avail) => (
                <option key={avail} value={avail}>
                  {avail}
                </option>
              ))}
            </select>
          )}

          {/* Urgency */}
          <select
            value={selectedUrgency}
            onChange={(e) => onUrgencyChange(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#0B0D10] text-[#A7ADB5] border border-[#1A1F26] hover:border-[#262D38] focus:outline-none focus:border-[#2563FF] cursor-pointer"
          >
            <option value="All">All Urgency</option>
            {URGENCIES.filter((u) => u !== 'All').map((u) => (
              <option key={u} value={u}>
                {u} Urgency
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="flex items-center gap-1.5 text-xs font-mono text-[#38BDF8] hover:text-white transition-colors cursor-pointer ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      {/* Active Filter Chips Bar (Quick Dismiss) */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-[#8E97A4] mr-1">Active:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              "{searchQuery}"
              <button onClick={() => onSearchChange('')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedCategory !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              Cat: {selectedCategory}
              <button onClick={() => onCategoryChange('All')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedProjectType !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              Domain: {selectedProjectType}
              <button onClick={() => onProjectTypeChange('All')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedRole !== 'All' && onRoleChange && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              Role: {selectedRole}
              <button onClick={() => onRoleChange('All')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedSkill !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              Skill: {selectedSkill}
              <button onClick={() => onSkillChange('All')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedAvailability !== 'All' && onAvailabilityChange && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              Hours: {selectedAvailability}
              <button onClick={() => onAvailabilityChange('All')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedUrgency !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#E6EDF3]">
              Urgency: {selectedUrgency}
              <button onClick={() => onUrgencyChange('All')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
          {sortBy !== 'newest' && onSortChange && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161B22] border border-[#262D38] text-[11px] font-mono text-[#38BDF8]">
              Sorted: {sortBy}
              <button onClick={() => onSortChange('newest')} className="text-[#8E97A4] hover:text-white cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
