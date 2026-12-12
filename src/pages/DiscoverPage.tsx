import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  Sparkles, 
  ShieldCheck, 
  Building2, 
  GraduationCap, 
  ArrowUpRight, 
  UserPlus, 
  MessageSquare,
  CheckCircle2,
  Clock,
  Trophy,
  Code2
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { ProfileCard } from '../components/ui/ProfileCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { MatchScore } from '../components/ui/MatchScore';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useToast } from '../components/ui/Toast';
import { useDiscoverFilters } from '../hooks/useDiscoverFilters';
import { useCurrentStudent } from '../hooks/useCurrentStudent';
import { DiscoverFilterBar } from '../components/discover/DiscoverFilterBar';
import { StudentProfilePreviewDialog } from '../components/discover/StudentProfilePreviewDialog';
import { connectionService } from '../services/connectionService';
import { AppRoute, StudentProfile } from '../types';

interface DiscoverPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function DiscoverPage({ onNavigate }: DiscoverPageProps) {
  const { toast } = useToast();
  const {
    filteredStudents,
    loading,
    error,
    filters,
    activeFilters,
    totalCount,
    filteredCount,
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
  } = useDiscoverFilters();

  const { studentId: currentStudentId } = useCurrentStudent();
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const loadConnections = useCallback(async () => {
    try {
      const [connected, outgoing] = await Promise.all([
        connectionService.getActiveConnections(currentStudentId || undefined),
        connectionService.getOutgoingRequests(currentStudentId || undefined),
      ]);
      setConnectedIds(new Set(connected.map((c) => c.studentId)));
      setPendingIds(new Set(outgoing.map((c) => c.studentId)));
    } catch {
      // safe fallback
    }
  }, [currentStudentId]);

  useEffect(() => {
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
  }, [loadConnections]);

  const handleOpenProfile = (student: StudentProfile) => {
    setSelectedStudent(student);
    setIsPreviewOpen(true);
  };

  const handleOpenProfileById = (studentId: string) => {
    const found = filteredStudents.find((s) => s.id === studentId);
    if (found) {
      setSelectedStudent(found);
      setIsPreviewOpen(true);
    }
  };

  const handleConnect = async (student: StudentProfile | string) => {
    const studentObj = typeof student === 'string' 
      ? filteredStudents.find((s) => s.id === student)
      : student;

    const targetId = typeof student === 'string' ? student : student.id;
    const studentName = studentObj?.name || 'Student';

    if (currentStudentId === targetId) {
      toast.info('Self Connection', 'You cannot connect with your own profile.');
      return;
    }

    if (connectedIds.has(targetId)) {
      toast.info('Already Connected', `You are already connected with ${studentName}.`);
      return;
    }

    if (pendingIds.has(targetId)) {
      toast.info('Request Pending', `You have already sent a connection request to ${studentName}.`);
      return;
    }

    try {
      await connectionService.sendConnectionRequest(targetId, undefined, currentStudentId || undefined);
      setPendingIds((prev) => new Set([...prev, targetId]));
      toast.success('Connection Request Sent', `Request dispatched to ${studentName}.`);
    } catch {
      toast.error('Unable to send request', 'Please try again in a few moments.');
    }
  };

  const handleMessage = (student: StudentProfile) => {
    toast.info('Opening Messages', `Initiating direct message thread with ${student.name}.`);
    onNavigate('/messages');
  };

  return (
    <div className="min-h-screen py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        {/* Editorial Discover Header */}
        <div className="pb-8 border-b border-[#1A1F26]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563FF]/15 text-[#38BDF8] text-xs font-mono border border-[#2563FF]/30">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  INSTITUTIONAL DIRECTORY
                </span>
                <span className="text-xs font-mono text-[#8E97A4]">
                  {totalCount} VERIFIED STUDENTS
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white font-display">
                Find your people.
              </h1>
              <p className="text-sm sm:text-base text-[#A7ADB5] mt-2 max-w-2xl leading-relaxed">
                Discover students who complement your skills, interests, and ambitions across engineering, design, and product disciplines.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('/matches')}
                icon={<Sparkles className="w-4 h-4 text-[#38BDF8]" />}
              >
                AI Synergy Matches
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('/posts')}
              >
                Collaboration Posts
              </Button>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <DiscoverFilterBar
          searchQuery={filters.searchQuery}
          onSearchChange={setSearchQuery}
          selectedBranch={filters.selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedYear={filters.selectedYear}
          onYearChange={setSelectedYear}
          selectedSkill={filters.selectedSkill}
          onSkillChange={setSelectedSkill}
          selectedAvailability={filters.selectedAvailability}
          onAvailabilityChange={setSelectedAvailability}
          selectedRole={filters.selectedRole}
          onRoleChange={setSelectedRole}
          sortBy={filters.sortBy}
          onSortChange={setSortBy}
          viewMode={filters.viewMode}
          onViewModeChange={setViewMode}
          activeFilters={activeFilters}
          onRemoveFilter={removeFilter}
          onResetFilters={resetFilters}
          totalCount={totalCount}
          filteredCount={filteredCount}
        />

        {/* Main Content Area: Loading / Empty / Student Grid */}
        {loading ? (
          <div className="py-16">
            <LoadingState label="Loading verified campus directory..." />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-12">
            <EmptyState
              title="No peers found matching your criteria"
              description="No students in your verified college directory match all the selected filters. Try clearing some filters or searching for different keywords."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          </div>
        ) : filters.viewMode === 'grid' ? (
          /* Responsive Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
            {filteredStudents.map((student) => {
              const isConnected = connectedIds.has(student.id);
              const isPending = pendingIds.has(student.id);

              return (
                <ProfileCard
                  key={student.id}
                  profile={student}
                  showMatchScore={true}
                  matchScoreMode="ai"
                  isConnected={isConnected}
                  isPending={isPending}
                  onViewProfile={() => handleOpenProfile(student)}
                  onConnect={() => handleConnect(student)}
                />
              );
            })}
          </div>
        ) : (
          /* Compact / Accessible List View */
          <div className="space-y-3 pt-4">
            {filteredStudents.map((student) => {
              const isConnected = connectedIds.has(student.id);
              const isPending = pendingIds.has(student.id);

              return (
                <div
                  key={student.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] hover:border-[#2563FF]/40 hover:bg-[#11151A]/80 transition-all duration-200"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Avatar
                      name={student.name}
                      seed={student.avatarSeed}
                      bgColor={student.avatarBgColor}
                      size="lg"
                      status={student.availability === 'Actively Looking' ? 'online' : 'away'}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base font-semibold text-white truncate">{student.name}</h4>
                        <span className="text-xs text-[#8E97A4] font-mono">
                          {student.branch} • {student.year}
                        </span>
                        {student.availability === 'Actively Looking' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Actively Looking
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#A7ADB5] line-clamp-1 mt-1">{student.headline}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {student.skills.slice(0, 5).map((skill) => (
                          <Badge key={skill} variant="neutral" size="sm">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    {student.matchScore !== undefined && (
                      <MatchScore score={student.matchScore} mode="compact" />
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenProfile(student)}
                    >
                      Profile
                    </Button>
                    <Button
                      variant={isConnected ? 'outline' : isPending ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => handleConnect(student)}
                      disabled={isConnected || isPending}
                      icon={
                        isConnected ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : isPending ? (
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                        ) : undefined
                      }
                    >
                      {isConnected ? 'Connected' : isPending ? 'Requested' : 'Connect'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Student Profile Preview Dialog */}
        <StudentProfilePreviewDialog
          student={selectedStudent}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          onConnect={handleConnect}
          onMessage={handleMessage}
          isConnected={selectedStudent ? connectedIds.has(selectedStudent.id) : false}
          isPending={selectedStudent ? pendingIds.has(selectedStudent.id) : false}
          onViewFullProfile={() => onNavigate('/profile')}
        />
      </Container>
    </div>
  );
}
