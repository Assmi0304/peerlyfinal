import { useState, useEffect, useCallback, useMemo } from 'react';
import { useCurrentStudent } from './useCurrentStudent';
import { connectionService } from '../services/connectionService';
import { Connection } from '../types';

export function useConnections() {
  const { currentStudent, studentId } = useCurrentStudent();

  const [connectedList, setConnectedList] = useState<Connection[]>([]);
  const [incomingList, setIncomingList] = useState<Connection[]>([]);
  const [outgoingList, setOutgoingList] = useState<Connection[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state for "My Connections" tab
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');

  const loadData = useCallback(async () => {
    if (!studentId) {
      setIsLoading(false);
      return;
    }
    try {
      setError(null);
      const [connected, incoming, outgoing] = await Promise.all([
        connectionService.getActiveConnections(studentId),
        connectionService.getIncomingRequests(studentId),
        connectionService.getOutgoingRequests(studentId),
      ]);

      setConnectedList(connected);
      setIncomingList(incoming);
      setOutgoingList(outgoing);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load connections.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('peerly_connections_changed', handleUpdate);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('peerly_connections_changed', handleUpdate);
      }
    };
  }, [loadData]);

  // Derived sets of student IDs for cross-page lookup
  const connectedIds = useMemo(() => {
    return new Set(connectedList.map((c) => c.studentId));
  }, [connectedList]);

  const pendingIds = useMemo(() => {
    return new Set(outgoingList.map((c) => c.studentId));
  }, [outgoingList]);

  const incomingIds = useMemo(() => {
    return new Set(incomingList.map((c) => c.studentId));
  }, [incomingList]);

  // Filtered & sorted active connections
  const filteredConnectedList = useMemo(() => {
    return connectedList
      .filter((conn) => {
        const student = conn.student;
        if (!student) return false;

        if (selectedBranch !== 'All' && !student.branch.toLowerCase().includes(selectedBranch.toLowerCase())) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameMatch = student.name.toLowerCase().includes(q);
          const branchMatch = student.branch.toLowerCase().includes(q);
          const headlineMatch = (student.headline || '').toLowerCase().includes(q);
          const skillMatch = (student.skills || []).some((s) => s.toLowerCase().includes(q));
          if (!nameMatch && !branchMatch && !headlineMatch && !skillMatch) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return (a.student?.name || '').localeCompare(b.student?.name || '');
        }
        // default recent
        return 0;
      });
  }, [connectedList, searchQuery, selectedBranch, sortBy]);

  // Actions
  const acceptRequest = useCallback(async (id: string): Promise<boolean> => {
    const ok = await connectionService.acceptRequest(id);
    if (ok) await loadData();
    return ok;
  }, [loadData]);

  const declineRequest = useCallback(async (id: string): Promise<boolean> => {
    const ok = await connectionService.declineRequest(id);
    if (ok) await loadData();
    return ok;
  }, [loadData]);

  const cancelRequest = useCallback(async (id: string): Promise<boolean> => {
    const ok = await connectionService.cancelRequest(id);
    if (ok) await loadData();
    return ok;
  }, [loadData]);

  const removeConnection = useCallback(async (id: string): Promise<boolean> => {
    const ok = await connectionService.removeConnection(id);
    if (ok) await loadData();
    return ok;
  }, [loadData]);

  const sendRequest = useCallback(
    async (targetStudentId: string, note?: string): Promise<Connection> => {
      const res = await connectionService.sendConnectionRequest(targetStudentId, note, studentId || undefined);
      await loadData();
      return res;
    },
    [studentId, loadData]
  );

  return {
    currentStudent,
    studentId,
    connectedList,
    filteredConnectedList,
    incomingList,
    outgoingList,
    connectedIds,
    pendingIds,
    incomingIds,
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
    sendRequest,
    refresh: loadData,
  };
}
