import React, { useState } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  Users, 
  Compass, 
  Search, 
  GraduationCap,
  AlertCircle
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { useToast } from '../components/ui/Toast';
import { useMatches } from '../hooks/useMatches';
import { ProfileCompletenessBanner } from '../components/matches/ProfileCompletenessBanner';
import { MatchFilterBar } from '../components/matches/MatchFilterBar';
import { MatchCard } from '../components/matches/MatchCard';
import { MatchAnalysisModal } from '../components/matches/MatchAnalysisModal';
import { AppRoute, Match, StudentProfile } from '../types';

interface MatchesPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function MatchesPage({ onNavigate }: MatchesPageProps) {
  const { toast } = useToast();
  const {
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
  } = useMatches();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshMatches();
    setIsRefreshing(false);
    toast.success('Matches Recalculated', 'Synergy matrix recomputed relative to your current profile.');
  };

  const handleConnect = async (m: Match) => {
    const success = await connectWithPeer(m.targetStudentId);
    if (success) {
      toast.success(
        'Connection Request Dispatched',
        `Sent collaboration request to ${m.targetStudent?.name || 'peer'}.`
      );
    } else {
      toast.error('Unable to send request', 'Please try again momentarily.');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterRole('All');
    setFilterMinScore(0);
    setFilterAvailability('All');
    setSortBy('score');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    filterRole !== 'All' ||
    filterMinScore > 0 ||
    filterAvailability !== 'All' ||
    sortBy !== 'score';

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white min-h-screen">
      <Container>
        {/* Header Section */}
        <div className="pb-8 border-b border-[#1A1F26] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#38BDF8] text-xs font-mono border border-[#2563FF]/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                PEERLY SYNERGY ENGINE
              </span>
              <span className="text-xs font-mono text-[#8E97A4]">
                {currentStudent?.college || 'CAMPUS NETWORK'}
              </span>
            </div>

            {/* Authenticated user context & refresh */}
            <div className="flex items-center gap-3">
              {currentStudent && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B0D10] border border-[#1F2937]">
                  <Avatar
                    name={currentStudent.name}
                    seed={currentStudent.avatarSeed}
                    bgColor={currentStudent.avatarBgColor}
                    size="sm"
                  />
                  <div className="text-left">
                    <p className="text-xs font-bold text-white leading-none">
                      {currentStudent.name}
                    </p>
                    <p className="text-[10px] font-mono text-[#8E97A4] leading-tight mt-0.5">
                      Relative matching active
                    </p>
                  </div>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading || isRefreshing}
                icon={
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#38BDF8]' : ''}`}
                  />
                }
              >
                {isRefreshing ? 'Recalculating...' : 'Recalculate'}
              </Button>
            </div>
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              AI Peer Compatibility Matrix
            </h1>
            <p className="text-sm sm:text-base text-[#A7ADB5] mt-1.5 max-w-3xl leading-relaxed">
              Deterministic matching calculated relative to your technical skills, role preferences,
              hackathon tracks, and availability. All scores are explainable across 5 weighted dimensions.
            </p>
          </div>
        </div>

        {/* Profile Completeness Recommendation */}
        <div className="pt-6">
          <ProfileCompletenessBanner
            completeness={profileCompleteness}
            onNavigate={onNavigate}
          />
        </div>

        {/* Filters and Controls */}
        <div className="pt-6">
          <MatchFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterMinScore={filterMinScore}
            onMinScoreChange={setFilterMinScore}
            filterRole={filterRole}
            onRoleChange={setFilterRole}
            filterAvailability={filterAvailability}
            onAvailabilityChange={setFilterAvailability}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onReset={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
            totalCount={matches.length}
            filteredCount={filteredMatches.length}
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-950/40 border border-red-800 text-red-300 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Matches Feed / Loading / Empty States */}
        <div className="space-y-6 pt-6">
          {isLoading ? (
            // Skeleton loaders
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-8 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] animate-pulse space-y-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#1F2937]" />
                    <div className="space-y-2 flex-1">
                      <div className="w-48 h-4 rounded bg-[#1F2937]" />
                      <div className="w-32 h-3 rounded bg-[#141920]" />
                    </div>
                    <div className="w-16 h-8 rounded-lg bg-[#1F2937]" />
                  </div>
                  <div className="w-full h-16 rounded-xl bg-[#141920]" />
                </div>
              ))}
            </div>
          ) : filteredMatches.length > 0 ? (
            // Render match cards
            filteredMatches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                currentStudentSkills={currentStudent?.skills || []}
                isConnected={connectedIds.has(m.targetStudentId)}
                isPending={pendingIds.has(m.targetStudentId)}
                onConnect={handleConnect}
                onSelectDeepAnalysis={(match) => setSelectedMatch(match)}
                onViewProfile={() => onNavigate('/discover')}
              />
            ))
          ) : matches.length > 0 ? (
            // Filters returned 0 results
            <div className="p-12 text-center rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#11151A] text-[#8E97A4] flex items-center justify-center mx-auto border border-[#1F2937]">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">No peers match the selected criteria</h3>
              <p className="text-xs sm:text-sm text-[#A7ADB5] max-w-md mx-auto">
                Try widening your minimum score, clearing the role filter, or searching for broader technical skills.
              </p>
              <Button variant="outline" size="sm" onClick={handleResetFilters}>
                Clear all filters
              </Button>
            </div>
          ) : (
            // No candidates found
            <div className="p-12 text-center rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#11151A] text-[#8E97A4] flex items-center justify-center mx-auto border border-[#1F2937]">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">No eligible campus peers found</h3>
              <p className="text-xs sm:text-sm text-[#A7ADB5] max-w-md mx-auto">
                We couldn't locate other student profiles in {currentStudent?.college || 'your campus network'}.
                Explore the discover directory to view students from other branches and years.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('/discover')}
                icon={<Compass className="w-4 h-4" />}
              >
                Browse Campus Directory
              </Button>
            </div>
          )}
        </div>

        {/* Deep Analysis Modal */}
        {selectedMatch && (
          <MatchAnalysisModal
            match={selectedMatch}
            isOpen={Boolean(selectedMatch)}
            onClose={() => setSelectedMatch(null)}
            isConnected={connectedIds.has(selectedMatch.targetStudentId)}
            isPending={pendingIds.has(selectedMatch.targetStudentId)}
            onConnect={handleConnect}
            onMessage={() => onNavigate('/messages')}
          />
        )}
      </Container>
    </div>
  );
}
