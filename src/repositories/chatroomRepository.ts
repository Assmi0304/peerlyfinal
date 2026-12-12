import { MOCK_CHATROOMS } from '../data/mock/chatrooms';
import { Chatroom, ChatroomMessage } from '../types';

export interface IChatroomRepository {
  getAll(): Promise<Chatroom[]>;
  getById(id: string): Promise<Chatroom | null>;
  toggleJoin(id: string): Promise<boolean>;
  sendMessage(roomId: string, text: string): Promise<ChatroomMessage>;
}

export class MockChatroomRepository implements IChatroomRepository {
  private chatrooms: Chatroom[] = [...MOCK_CHATROOMS];

  async getAll(): Promise<Chatroom[]> {
    return [...this.chatrooms];
  }

  async getById(id: string): Promise<Chatroom | null> {
    const room = this.chatrooms.find((r) => r.id === id);
    return room ? { ...room } : null;
  }

  async toggleJoin(id: string): Promise<boolean> {
    const room = this.chatrooms.find((r) => r.id === id);
    if (room) {
      room.isJoined = !room.isJoined;
      room.memberCount += room.isJoined ? 1 : -1;
      return room.isJoined;
    }
    return false;
  }

  async sendMessage(roomId: string, text: string): Promise<ChatroomMessage> {
    const room = this.chatrooms.find((r) => r.id === roomId);
    const newMsg: ChatroomMessage = {
      id: `crm-${Date.now()}`,
      senderId: 'student-current',
      senderName: 'Assmi Singh',
      senderAvatarSeed: 'assmi',
      senderRole: 'Full-Stack Developer',
      text,
      timestamp: 'Just now',
    };

    if (room) {
      room.messages.push(newMsg);
    }

    return newMsg;
  }
}

export const chatroomRepository = new MockChatroomRepository();
