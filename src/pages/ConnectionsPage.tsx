import { useState } from 'react';
import { Container } from '../components/ui/Container';
import { Tabs } from '../components/ui/Tabs';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../components/ui/Toast';
import { StudentProfilePreviewDialog } from '../components/discover/StudentProfilePreviewDialog';
import { ConnectionsHeader } from '../components/connections/ConnectionsHeader';
import { ConnectedPeersTab } from '../components/connections/ConnectedPeersTab';
import { IncomingRequestsTab } from '../components/connections/IncomingRequestsTab';
import { OutgoingRequestsTab } from '../components/connections/OutgoingRequestsTab';
import { RemoveConnectionDialog } from '../components/connections/RemoveConnectionDialog';
import { useConnections } from '../hooks/useConnections';
import { useAuth } from '../hooks/useAuth';
import { AppRoute, Connection, ConnectionTab, StudentProfile } from '../types';

interface ConnectionsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ConnectionsPage({ onNavigate }: ConnectionsPageProps) {
  const { toast } = useToast();
  const { user, demoLogin } = useAuth();

  const {
    currentStudent,
    studentId,
    connectedList,
    filteredConnectedList,
    incomingList,
    outgoingList,
    connectedIds,
    pendingIds,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    selectedBranch,
    setSelectedBranch,
    sortBy,
    setSortBy,
    acceptRequest,
    declineRequest,
    cancelRequest,
    removeConnection,
    refresh,
  } = useConnections();

  const [activeTab, setActiveTab] = useState<ConnectionTab>('connected');
  const [selectedStudentForPreview, setSelectedStudentForPreview] = useState<StudentProfile | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [connectionToRemove, setConnectionToRemove] = useState<Connection | null>(null);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState<boolean>(false);
  const [isSwitchingPersona, setIsSwitchingPersona] = useState<boolean>(false);

  const handleAccept = async (id: string, name: string) => {
    try {
      const ok = await acceptRequest(id);
      if (ok) {
        toast.success('Connection Confirmed', `You and ${name} are now connected on Peerly.`);
      }
    } catch {
      toast.error('Unable to accept request', 'Please try again.');
    }
  };

  const handleDecline = async (id: string, name: string) => {
    try {
      const ok = await declineRequest(id);
      if (ok) {
        toast.info('Request Declined', `Declined connection request from ${name}.`);
      }
    } catch {
      toast.error('Unable to decline request', 'Please try again.');
    }
  };

  const handleCancel = async (id: string, name: string) => {
    try {
      const ok = await cancelRequest(id);
      if (ok) {
        toast.info('Request Withdrawn', `Cancelled connection request to ${name}.`);
      }
    } catch {
      toast.error('Unable to withdraw request', 'Please try again.');
    }
  };

  const handleOpenRemoveDialog = (conn: Connection) => {
    setConnectionToRemove(conn);
    setIsRemoveDialogOpen(true);
  };

  const handleConfirmRemove = async () => {
    if (!connectionToRemove) return;
    try {
      const name = connectionToRemove.student?.name || 'Peer';
      await removeConnection(connectionToRemove.id);
      setIsRemoveDialogOpen(false);
      setConnectionToRemove(null);
      toast.info('Connection Removed', `Removed ${name} from your direct network.`);
    } catch {
      toast.error('Unable to remove connection', 'Please try again.');
    }
  };

  const handleOpenPreview = (student: StudentProfile) => {
    setSelectedStudentForPreview(student);
    setIsPreviewOpen(true);
  };

  const handleSwitchPersona = async (newStudentId: string) => {
    if (newStudentId === studentId) return;
    try {
      setIsSwitchingPersona(true);
      await demoLogin(newStudentId);
      toast.success('Switched Active Persona', 'Active workspace persona updated.');
      await refresh();
    } catch {
      toast.error('Unable to switch persona');
    } finally {
      setIsSwitchingPersona(false);
    }
  };

  return (
    <div className="min-h-screen py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        <ConnectionsHeader
          connectedCount={connectedList.length}
          currentStudent={currentStudent}
          fallbackName={user?.fullName}
          fallbackSeed={user?.avatarSeed}
          studentId={studentId}
          isSwitchingPersona={isSwitchingPersona}
          onSwitchPersona={handleSwitchPersona}
        />

        <div className="pt-6 pb-4">
          <Tabs
            tabs={[
              { id: 'connected', label: `My Connections (${connectedList.length})` },
              { id: 'pending', label: `Incoming Requests (${incomingList.length})` },
              { id: 'requested', label: `Sent Requests (${outgoingList.length})` },
            ]}
            activeTab={activeTab}
            onChange={(tab) => setActiveTab(tab as ConnectionTab)}
          />
        </div>

        <div className="pt-2" role="tabpanel" aria-label={activeTab}>
          {isLoading ? (
            <div className="py-16">
              <LoadingState message="Loading network connections..." />
            </div>
          ) : error ? (
            <ErrorState
              title="Unable to load connections"
              message={error}
              onRetry={() => {
                void refresh();
              }}
            />
          ) : activeTab === 'connected' ? (
            <ConnectedPeersTab
              connectedList={connectedList}
              filteredConnectedList={filteredConnectedList}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              selectedBranch={selectedBranch}
              onSelectedBranchChange={setSelectedBranch}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onOpenPreview={handleOpenPreview}
              onOpenRemoveDialog={handleOpenRemoveDialog}
              onMessagePeer={(student) => {
                toast.info('Opening Messages', `Initiating thread with ${student.name}.`);
                onNavigate('/messages');
              }}
              onNavigate={onNavigate}
            />
          ) : activeTab === 'pending' ? (
            <IncomingRequestsTab
              incomingList={incomingList}
              onAccept={handleAccept}
              onDecline={handleDecline}
              onOpenPreview={handleOpenPreview}
              onNavigate={onNavigate}
            />
          ) : (
            <OutgoingRequestsTab
              outgoingList={outgoingList}
              onCancel={handleCancel}
              onOpenPreview={handleOpenPreview}
              onNavigate={onNavigate}
            />
          )}
        </div>

        <RemoveConnectionDialog
          connection={connectionToRemove}
          isOpen={isRemoveDialogOpen}
          onClose={() => {
            setIsRemoveDialogOpen(false);
            setConnectionToRemove(null);
          }}
          onConfirm={handleConfirmRemove}
        />

        <StudentProfilePreviewDialog
          student={selectedStudentForPreview}
          isOpen={isPreviewOpen}
          onClose={() => {
            setIsPreviewOpen(false);
            setSelectedStudentForPreview(null);
          }}
          onConnect={async (student) => {
            if (studentId === student.id) {
              toast.info('Self Connection', 'You cannot connect with your own profile.');
              return;
            }
            try {
              await acceptRequest(student.id);
              toast.success('Connection Request Sent', `Request dispatched to ${student.name}.`);
            } catch {
              toast.error('Unable to connect');
            }
          }}
          onMessage={(student) => {
            toast.info('Opening Messages', `Direct messaging with ${student.name}.`);
            onNavigate('/messages');
          }}
          onViewFullProfile={() => {
            setIsPreviewOpen(false);
            onNavigate('/profile');
          }}
          isConnected={selectedStudentForPreview ? connectedIds.has(selectedStudentForPreview.id) : false}
          isPending={selectedStudentForPreview ? pendingIds.has(selectedStudentForPreview.id) : false}
        />
      </Container>
    </div>
  );
}
