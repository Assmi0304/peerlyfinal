import { MOCK_CONNECTIONS } from '../data/mock/connections';
import { MOCK_STUDENTS } from '../data/mock/students';
import { studentRepository } from './studentRepository';
import { authRepository } from './authRepository';
import { Connection, StudentProfile, ConnectionStatus } from '../types';
import { apiClient, isRemoteApiEnabled } from '../lib/api';

export interface IConnectionRepository {
  getAll(currentUserId?: string): Promise<Connection[]>;
  getConnections(currentUserId?: string): Promise<Connection[]>;
  getIncomingRequests(currentUserId?: string): Promise<Connection[]>;
  getOutgoingRequests(currentUserId?: string): Promise<Connection[]>;
  getConnectionStatus(targetStudentId: string, currentUserId?: string): Promise<ConnectionStatus>;
  sendRequest(targetStudentId: string, note?: string, currentUserId?: string): Promise<Connection>;
  accept(id: string): Promise<boolean>;
  decline(id: string): Promise<boolean>;
  remove(id: string): Promise<boolean>;
  cancelRequest(id: string): Promise<boolean>;
  
  // Legacy aliases for backward compatibility with Phase 1-10 callers
  getPending(currentUserId?: string): Promise<Connection[]>;
  getConnected(currentUserId?: string): Promise<Connection[]>;
}

const STORAGE_CONNECTIONS_KEY = 'peerly_mock_connections';

export class MockConnectionRepository implements IConnectionRepository {
  private connections: Connection[];

  constructor() {
    this.connections = this.loadInitialConnections();
  }

  private loadInitialConnections(): Connection[] {
    try {
      const stored = sessionStorage.getItem(STORAGE_CONNECTIONS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // safe fallback
    }
    return [...MOCK_CONNECTIONS];
  }

  private persist(): void {
    try {
      sessionStorage.setItem(STORAGE_CONNECTIONS_KEY, JSON.stringify(this.connections));
    } catch {
      // safe fallback if storage is blocked
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('peerly_connections_changed'));
    }
  }

  /**
   * Resolves the current student ID from active session or fallback.
   */
  private resolveCurrentStudentId(providedId?: string): string {
    if (providedId) return providedId;
    try {
      const session = authRepository.getSession();
      if (session?.userId) {
        // Attempt synchronous lookup in auth users
        const usersStored = sessionStorage.getItem('peerly_mock_auth_users');
        if (usersStored) {
          const users = JSON.parse(usersStored);
          const found = users.find((u: { id: string; studentId?: string }) => u.id === session.userId);
          if (found?.studentId) return found.studentId;
        }
      }
    } catch {
      // Fallback
    }
    return 'student-1'; // Default seed student (Aarav Sharma)
  }

  /**
   * Helper to lookup real student profile
   */
  private async getStudentProfile(studentId: string): Promise<StudentProfile> {
    const student = await studentRepository.getById(studentId);
    if (student) return student;
    const mock = MOCK_STUDENTS.find((s) => s.id === studentId);
    if (mock) return { ...mock };
    return {
      id: studentId,
      name: 'Peer Student',
      avatarSeed: studentId,
      college: 'PSIT Kanpur',
      branch: 'Computer Science',
      year: '3rd Year',
      headline: 'Peer Developer',
      bio: '',
      skills: ['React'],
      interests: ['Hackathons'],
      goals: [],
      experienceLevel: 'Intermediate',
      availability: 'Open to Collaboration',
      preferredRoles: ['Developer'],
      hackathonsCount: 2,
      projectsCount: 3,
      endorsementsCount: 5,
    };
  }

  /**
   * Maps an internal connection record to the perspective of the current user.
   */
  private async mapToPerspective(conn: Connection, currentUserId: string): Promise<Connection> {
    const isRequester = conn.requesterId === currentUserId;
    const peerId = isRequester ? (conn.recipientId || conn.studentId) : (conn.requesterId || conn.studentId);
    const peerStudent = await this.getStudentProfile(peerId);

    let status = conn.status;
    if (conn.status === 'requested' || conn.status === 'pending_approval') {
      status = isRequester ? 'requested' : 'pending_approval';
    }

    return {
      ...conn,
      studentId: peerId,
      student: peerStudent,
      status,
    };
  }

  /**
   * Returns all connections (connected + pending + requested) relative to current student
   */
  async getAll(currentUserId?: string): Promise<Connection[]> {
    const userId = this.resolveCurrentStudentId(currentUserId);
    const userConns = this.connections.filter(
      (c) =>
        (c.requesterId === userId || c.recipientId === userId || (!c.requesterId && c.studentId === userId)) &&
        c.status !== 'declined'
    );
    return Promise.all(userConns.map((c) => this.mapToPerspective(c, userId)));
  }

  /**
   * Returns active, connected peers for current student
   */
  async getConnections(currentUserId?: string): Promise<Connection[]> {
    const userId = this.resolveCurrentStudentId(currentUserId);
    const active = this.connections.filter(
      (c) => (c.requesterId === userId || c.recipientId === userId) && c.status === 'connected'
    );
    return Promise.all(active.map((c) => this.mapToPerspective(c, userId)));
  }

  /**
   * Returns incoming pending connection requests received by current student
   */
  async getIncomingRequests(currentUserId?: string): Promise<Connection[]> {
    const userId = this.resolveCurrentStudentId(currentUserId);
    const incoming = this.connections.filter(
      (c) => c.recipientId === userId && (c.status === 'pending_approval' || c.status === 'requested')
    );
    return Promise.all(incoming.map((c) => this.mapToPerspective(c, userId)));
  }

  /**
   * Returns outgoing connection requests sent by current student awaiting response
   */
  async getOutgoingRequests(currentUserId?: string): Promise<Connection[]> {
    const userId = this.resolveCurrentStudentId(currentUserId);
    const outgoing = this.connections.filter(
      (c) => c.requesterId === userId && (c.status === 'requested' || c.status === 'pending_approval')
    );
    return Promise.all(outgoing.map((c) => this.mapToPerspective(c, userId)));
  }

  /**
   * Gets the connection status between current student and target student
   */
  async getConnectionStatus(targetStudentId: string, currentUserId?: string): Promise<ConnectionStatus> {
    const userId = this.resolveCurrentStudentId(currentUserId);
    if (userId === targetStudentId) {
      return 'none';
    }

    const conn = this.connections.find(
      (c) =>
        (c.requesterId === userId && c.recipientId === targetStudentId) ||
        (c.requesterId === targetStudentId && c.recipientId === userId) ||
        (c.studentId === targetStudentId && (!c.requesterId || c.requesterId === userId))
    );

    if (!conn) return 'none';

    if (conn.status === 'connected') return 'connected';
    if (conn.status === 'declined') return 'declined';
    if (conn.status === 'requested' || conn.status === 'pending_approval') {
      return conn.requesterId === userId ? 'requested' : 'pending_approval';
    }
    return 'none';
  }

  /**
   * Dispatches a new connection request from current student to target student
   */
  async sendRequest(targetStudentId: string, note?: string, currentUserId?: string): Promise<Connection> {
    const userId = this.resolveCurrentStudentId(currentUserId);

    if (userId === targetStudentId) {
      throw new Error('You cannot send a connection request to yourself.');
    }

    // Check if a connection already exists
    const existingIndex = this.connections.findIndex(
      (c) =>
        (c.requesterId === userId && c.recipientId === targetStudentId) ||
        (c.requesterId === targetStudentId && c.recipientId === userId) ||
        (c.studentId === targetStudentId && (!c.requesterId || c.requesterId === userId))
    );

    if (existingIndex !== -1) {
      const existing = this.connections[existingIndex];
      // If previously declined or removed, renew it as requested
      if (existing.status === 'declined') {
        existing.status = 'requested';
        existing.requesterId = userId;
        existing.recipientId = targetStudentId;
        existing.note = note || existing.note;
        existing.createdAt = new Date().toISOString();
        this.persist();
        return this.mapToPerspective(existing, userId);
      }
      return this.mapToPerspective(existing, userId);
    }

    const targetStudent = await this.getStudentProfile(targetStudentId);

    const newConn: Connection = {
      id: `conn-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      studentId: targetStudentId,
      student: targetStudent,
      requesterId: userId,
      recipientId: targetStudentId,
      status: 'requested',
      createdAt: new Date().toISOString(),
      mutualConnectionsCount: Math.floor(Math.random() * 8) + 1,
      note: note || undefined,
    };

    this.connections.push(newConn);
    this.persist();
    return this.mapToPerspective(newConn, userId);
  }

  /**
   * Accepts an incoming connection request
   */
  async accept(id: string): Promise<boolean> {
    const conn = this.connections.find((c) => c.id === id);
    if (conn) {
      conn.status = 'connected';
      conn.connectedSince = 'Just now';
      conn.updatedAt = new Date().toISOString();
      this.persist();
      return true;
    }
    return false;
  }

  /**
   * Declines an incoming connection request (tracks as declined)
   */
  async decline(id: string): Promise<boolean> {
    const conn = this.connections.find((c) => c.id === id);
    if (conn) {
      conn.status = 'declined';
      conn.updatedAt = new Date().toISOString();
      this.persist();
      return true;
    }
    return false;
  }

  /**
   * Cancels/withdraws an outgoing request
   */
  async cancelRequest(id: string): Promise<boolean> {
    const index = this.connections.findIndex((c) => c.id === id);
    if (index !== -1) {
      this.connections.splice(index, 1);
      this.persist();
      return true;
    }
    return false;
  }

  /**
   * Removes an existing active connection
   */
  async remove(id: string): Promise<boolean> {
    const index = this.connections.findIndex((c) => c.id === id);
    if (index !== -1) {
      this.connections.splice(index, 1);
      this.persist();
      return true;
    }
    return false;
  }

  // Legacy aliases
  async getPending(currentUserId?: string): Promise<Connection[]> {
    return this.getIncomingRequests(currentUserId);
  }

  async getConnected(currentUserId?: string): Promise<Connection[]> {
    return this.getConnections(currentUserId);
  }
}

export class ApiConnectionRepository implements IConnectionRepository {
  async getAll(currentUserId?: string): Promise<Connection[]> {
    return apiClient.get<Connection[]>('/connections', { query: { userId: currentUserId } });
  }

  async getConnections(currentUserId?: string): Promise<Connection[]> {
    return apiClient.get<Connection[]>('/connections', {
      query: { userId: currentUserId, status: 'connected' },
    });
  }

  async getIncomingRequests(currentUserId?: string): Promise<Connection[]> {
    return apiClient.get<Connection[]>('/connections/incoming', { query: { userId: currentUserId } });
  }

  async getOutgoingRequests(currentUserId?: string): Promise<Connection[]> {
    return apiClient.get<Connection[]>('/connections/outgoing', { query: { userId: currentUserId } });
  }

  async getConnectionStatus(targetStudentId: string, currentUserId?: string): Promise<ConnectionStatus> {
    const res = await apiClient.get<{ status: ConnectionStatus }>(
      `/connections/status/${encodeURIComponent(targetStudentId)}`,
      { query: { userId: currentUserId } }
    );
    return res.status;
  }

  async sendRequest(targetStudentId: string, note?: string, currentUserId?: string): Promise<Connection> {
    return apiClient.post<Connection>('/connections', { targetStudentId, note, currentUserId });
  }

  async accept(id: string): Promise<boolean> {
    const res = await apiClient.post<{ success: boolean }>(`/connections/${encodeURIComponent(id)}/accept`);
    return res.success;
  }

  async decline(id: string): Promise<boolean> {
    const res = await apiClient.post<{ success: boolean }>(`/connections/${encodeURIComponent(id)}/decline`);
    return res.success;
  }

  async remove(id: string): Promise<boolean> {
    const res = await apiClient.delete<{ success: boolean }>(`/connections/${encodeURIComponent(id)}`);
    return res.success;
  }

  async cancelRequest(id: string): Promise<boolean> {
    const res = await apiClient.delete<{ success: boolean }>(`/connections/${encodeURIComponent(id)}/request`);
    return res.success;
  }

  getPending(currentUserId?: string): Promise<Connection[]> {
    return this.getIncomingRequests(currentUserId);
  }

  getConnected(currentUserId?: string): Promise<Connection[]> {
    return this.getConnections(currentUserId);
  }
}

export const connectionRepository: IConnectionRepository = isRemoteApiEnabled()
  ? new ApiConnectionRepository()
  : new MockConnectionRepository();
