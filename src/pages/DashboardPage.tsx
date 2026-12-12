import React, { useState, useEffect, useCallback } from 'react';
import { Container } from '../components/ui/Container';
import { LoadingState } from '../components/ui/LoadingState';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../hooks/useAuth';
import { useCurrentStudent } from '../hooks/useCurrentStudent';
import { DashboardHero } from '../components/dashboard/DashboardHero';
import { ProjectIdeaBuilderCard } from '../components/dashboard/ProjectIdeaBuilderCard';
import { QuickMetricsGrid } from '../components/dashboard/QuickMetricsGrid';
import { RecommendedPeersSection } from '../components/dashboard/RecommendedPeersSection';
import { UrgentOpportunitiesSection } from '../components/dashboard/UrgentOpportunitiesSection';
import { PendingActivitySection } from '../components/dashboard/PendingActivitySection';
import { QuickActionsBar } from '../components/dashboard/QuickActionsBar';
import { RecentActivityFeed } from '../components/dashboard/RecentActivityFeed';
import { StudentProfilePreviewDialog } from '../components/discover/StudentProfilePreviewDialog';
import { matchService } from '../services/matchService';
import { postService } from '../services/postService';
import { teamService } from '../services/teamService';
import { connectionService } from '../services/connectionService';
import { notificationService } from '../services/notificationService';
import { 
  AppRoute, 
  Match, 
  CollaborationPost, 
  Team, 
  Connection, 
  Notification, 
  StudentProfile 
} from '../types';

interface DashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { currentStudent } = useCurrentStudent();

  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState<Match[]>([]);
  const [posts, setPosts] = useState<CollaborationPost[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [pendingConnections, setPendingConnections] = useState<Connection[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Interactive state
  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set());
  const [appliedPostIds, setAppliedPostIds] = useState<Set<string>>(new Set());
  const [previewStudent, setPreviewStudent] = useState<StudentProfile | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const studentId = currentStudent?.id;
      const [
        topMatches,
        allPosts,
        allTeams,
        allConnections,
        pendingRequests,
        allNotifs,
      ] = await Promise.all([
        matchService.getTopMatches(4, currentStudent),
        postService.getAllPosts(),
        teamService.getAllTeams(),
        connectionService.getAllConnections(studentId),
        connectionService.getIncomingRequests(studentId),
        notificationService.getAllNotifications(),
      ]);

      setMatches(topMatches);
      setPosts(allPosts);
      setTeams(allTeams);
      setConnections(allConnections);
      setPendingConnections(pendingRequests);
      setNotifications(allNotifs);

      const connectedSet = new Set(
        allConnections.filter((c) => c.status === 'connected').map((c) => c.studentId)
      );
      setConnectedIds(connectedSet);
    } catch {
      toast.error('Dashboard sync error', 'Failed to synchronize real-time mock data.');
    } finally {
      setLoading(false);
    }
  }, [currentStudent, toast]);

  useEffect(() => {
    setLoading(true);
    loadDashboardData();

    const handleConnUpdate = () => {
      loadDashboardData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('peerly_connections_changed', handleConnUpdate);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('peerly_connections_changed', handleConnUpdate);
      }
    };
  }, [loadDashboardData]);

  // Connect handler
  const handleConnect = async (student: StudentProfile) => {
    if (connectedIds.has(student.id)) {
      toast.info('Already connected', `You are already connected with ${student.name}.`);
      return;
    }

    try {
      await connectionService.sendConnectionRequest(student.id, undefined, currentStudent?.id);
      toast.success('Connection Request Sent', `Request dispatched to ${student.name}.`);
      await loadDashboardData();
    } catch {
      toast.error('Unable to send request', 'Please try again.');
    }
  };

  // Message handler
  const handleMessage = (student: StudentProfile) => {
    toast.info('Opening Messages', `Initiating direct message thread with ${student.name}.`);
    onNavigate('/messages');
  };

  // View profile preview
  const handleViewProfile = (student: StudentProfile) => {
    setPreviewStudent(student);
    setIsPreviewOpen(true);
  };

  // Express interest on post
  const handleExpressInterest = (post: CollaborationPost) => {
    setAppliedPostIds((prev) => new Set([...prev, post.id]));
    toast.success('Application Received', `Your interest and profile have been submitted to ${post.authorName} for "${post.title}".`);
  };

  // Accept pending connection
  const handleAcceptConnection = async (connId: string, studentName: string) => {
    await connectionService.acceptRequest(connId);
    toast.success('Connection Confirmed', `You and ${studentName} are now connected on Peerly.`);
    await loadDashboardData();
  };

  // Decline pending connection
  const handleDeclineConnection = async (connId: string, studentName: string) => {
    await connectionService.declineRequest(connId);
    toast.info('Request Declined', `Declined connection request from ${studentName}.`);
    await loadDashboardData();
  };

  const activeConnectionsCount = connections.filter((c) => c.status === 'connected').length;

  return (
    <div className="min-h-screen py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        <div className="space-y-8">
          {/* 1. Editorial Dashboard Hero */}
          <DashboardHero user={user} onNavigate={onNavigate} />

          {/* 1.5 Project-Driven Team Builder Idea Input */}
          <ProjectIdeaBuilderCard onNavigate={onNavigate} />

          {/* 2. Quick Metrics Grid */}
          <QuickMetricsGrid
            connectionsCount={activeConnectionsCount}
            matchesCount={matches.length}
            opportunitiesCount={posts.length}
            teamsCount={teams.length}
            unreadCount={pendingConnections.length + notifications.filter((n) => !n.read).length}
            onNavigate={onNavigate}
          />

          {loading ? (
            <div className="py-16">
              <LoadingState label="Synchronizing real-time campus data..." />
            </div>
          ) : (
            /* 3. Main Dashboard Layout (2 Columns on Desktop) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column (8 cols): Recommendations & Live Opportunities */}
              <div className="lg:col-span-8 space-y-8">
                {/* 3.1 Recommended for You */}
                <RecommendedPeersSection
                  matches={matches}
                  onConnect={handleConnect}
                  onMessage={handleMessage}
                  onViewProfile={handleViewProfile}
                  connectedIds={connectedIds}
                  onNavigate={onNavigate}
                />

                {/* 3.2 Urgent Opportunities */}
                <UrgentOpportunitiesSection
                  posts={posts.slice(0, 3)}
                  onExpressInterest={handleExpressInterest}
                  appliedPostIds={appliedPostIds}
                  onNavigate={onNavigate}
                />
              </div>

              {/* Right Column (4 cols): Pending Activity, Quick Commands & Recent Feed */}
              <div className="lg:col-span-4 space-y-6">
                {/* 3.3 Pending Activity Section */}
                <PendingActivitySection
                  pendingConnections={pendingConnections}
                  notifications={notifications}
                  onAcceptConnection={handleAcceptConnection}
                  onDeclineConnection={handleDeclineConnection}
                  onNavigate={onNavigate}
                />

                {/* 3.4 Quick Actions Command Bar */}
                <QuickActionsBar onNavigate={onNavigate} />

                {/* 3.5 Live Campus Activity Stream */}
                <RecentActivityFeed />
              </div>
            </div>
          )}
        </div>

        {/* Modal: Student Profile Preview Dialog */}
        <StudentProfilePreviewDialog
          student={previewStudent}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          onConnect={handleConnect}
          onMessage={handleMessage}
          isConnected={previewStudent ? connectedIds.has(previewStudent.id) : false}
          onViewFullProfile={() => onNavigate('/profile')}
        />
      </Container>
    </div>
  );
}
