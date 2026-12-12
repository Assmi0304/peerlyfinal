import React from 'react';
import {
  Users,
  MessageSquare,
  UserMinus,
  Search,
  ArrowUpRight,
  GraduationCap,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { EmptyState } from '../ui/EmptyState';
import { AppRoute, Connection, StudentProfile } from '../../types';

const BRANCH_OPTIONS = [
  'All',
  'Computer Science',
  'Information Technology',
  'AI & Data Science',
  'Electronics',
  'Mechanical',
];

interface ConnectedPeersTabProps {
  connectedList: Connection[];
  filteredConnectedList: Connection[];
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  selectedBranch: string;
  onSelectedBranchChange: (branch: string) => void;
  sortBy: 'recent' | 'name';
  onSortByChange: (sort: 'recent' | 'name') => void;
  onOpenPreview: (student: StudentProfile) => void;
  onOpenRemoveDialog: (conn: Connection) => void;
  onMessagePeer: (student: StudentProfile) => void;
  onNavigate: (route: AppRoute) => void;
}

export const ConnectedPeersTab: React.FC<ConnectedPeersTabProps> = ({
  connectedList,
  filteredConnectedList,
  searchQuery,
  onSearchQueryChange,
  selectedBranch,
  onSelectedBranchChange,
  sortBy,
  onSortByChange,
  onOpenPreview,
  onOpenRemoveDialog,
  onMessagePeer,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#0B0D10] border border-[#1A1F26]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E97A4] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search connected peers by name, skill, or branch"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search peers by name, skill, branch..."
            className="w-full bg-[#141920] border border-[#222933] rounded-xl pl-10 pr-8 py-2 text-xs text-white placeholder-[#8E97A4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:border-[#2563FF] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear connection search"
              onClick={() => onSearchQueryChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E97A4] hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-mono text-[#8E97A4]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span className="hidden sm:inline">Branch:</span>
          </div>
          <select
            aria-label="Filter connections by branch"
            value={selectedBranch}
            onChange={(e) => onSelectedBranchChange(e.target.value)}
            className="bg-[#141920] border border-[#222933] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:border-[#2563FF] transition-colors cursor-pointer"
          >
            {BRANCH_OPTIONS.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort connections"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as 'recent' | 'name')}
            className="bg-[#141920] border border-[#222933] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus:border-[#2563FF] transition-colors cursor-pointer"
          >
            <option value="recent">Recently Connected</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Active Connections List */}
      {filteredConnectedList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredConnectedList.map((conn) => {
            const student = conn.student;
            if (!student) return null;

            return (
              <div
                key={conn.id}
                className="group flex flex-col justify-between p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/40 hover:bg-[#11151A]/80 transition-all duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <Avatar
                        name={student.name}
                        seed={student.avatarSeed}
                        bgColor={student.avatarBgColor}
                        size="md"
                        status={student.status || 'online'}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-white text-base truncate">
                            <button
                              type="button"
                              onClick={() => onOpenPreview(student)}
                              className="hover:text-[#38BDF8] transition-colors cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded"
                            >
                              {student.name}
                            </button>
                          </h3>
                          <Badge variant="blue" size="sm">
                            Connected
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#8E97A4] font-mono mt-0.5">
                          <GraduationCap className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                          <span className="truncate">{student.branch} • {student.year}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenRemoveDialog(conn)}
                      className="p-1.5 rounded-lg text-[#8E97A4] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                      title="Remove Connection"
                      aria-label={`Remove connection with ${student.name}`}
                    >
                      <UserMinus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {student.headline && (
                    <p className="text-xs text-[#A7ADB5] line-clamp-2 leading-relaxed mb-3">
                      {student.headline}
                    </p>
                  )}

                  {student.skills && student.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {student.skills.slice(0, 4).map((skill) => (
                        <Badge key={skill} variant="neutral" size="sm">
                          {skill}
                        </Badge>
                      ))}
                      {student.skills.length > 4 && (
                        <Badge variant="outline" size="sm">
                          +{student.skills.length - 4}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] font-mono text-[#8E97A4] py-2 border-t border-[#141920] mb-3">
                    <span className="truncate">
                      {conn.connectedSince ? `Connected: ${conn.connectedSince}` : 'Direct Peer'}
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      <Users className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                      {conn.mutualConnectionsCount} mutual peers
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => onOpenPreview(student)}
                    icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                    iconPosition="right"
                  >
                    Profile
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    icon={<MessageSquare className="w-3.5 h-3.5" />}
                    onClick={() => onMessagePeer(student)}
                  >
                    Message
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : connectedList.length > 0 ? (
        <EmptyState
          title="No connections matched your search"
          description="Try clearing your search keyword or changing the branch filter."
          actionLabel="Reset Search"
          onAction={() => {
            onSearchQueryChange('');
            onSelectedBranchChange('All');
          }}
        />
      ) : (
        <EmptyState
          title="No active connections yet"
          description="Explore the campus directory to connect with student developers, designers, and innovators."
          actionLabel="Discover Peers"
          onAction={() => onNavigate('/discover')}
        />
      )}
    </div>
  );
};
