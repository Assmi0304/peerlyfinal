import { connectionRepository, IConnectionRepository } from '../repositories/connectionRepository';
import { Connection, ConnectionStatus } from '../types';

export class ConnectionService {
  constructor(private repo: IConnectionRepository = connectionRepository) {}

  async getAllConnections(currentUserId?: string): Promise<Connection[]> {
    return this.repo.getAll(currentUserId);
  }

  async getActiveConnections(currentUserId?: string): Promise<Connection[]> {
    return this.repo.getConnections(currentUserId);
  }

  async getIncomingRequests(currentUserId?: string): Promise<Connection[]> {
    return this.repo.getIncomingRequests(currentUserId);
  }

  async getOutgoingRequests(currentUserId?: string): Promise<Connection[]> {
    return this.repo.getOutgoingRequests(currentUserId);
  }

  async getConnectionStatus(targetStudentId: string, currentUserId?: string): Promise<ConnectionStatus> {
    return this.repo.getConnectionStatus(targetStudentId, currentUserId);
  }

  async acceptRequest(id: string): Promise<boolean> {
    return this.repo.accept(id);
  }

  async declineRequest(id: string): Promise<boolean> {
    return this.repo.decline(id);
  }

  async cancelRequest(id: string): Promise<boolean> {
    return this.repo.cancelRequest(id);
  }

  async removeConnection(id: string): Promise<boolean> {
    return this.repo.remove(id);
  }

  async sendConnectionRequest(targetStudentId: string, note?: string, currentUserId?: string): Promise<Connection> {
    return this.repo.sendRequest(targetStudentId, note, currentUserId);
  }

  // Backward compatibility alias for earlier Phase 1-10 callers
  async getPendingRequests(currentUserId?: string): Promise<Connection[]> {
    return this.repo.getIncomingRequests(currentUserId);
  }
}

export const connectionService = new ConnectionService();
