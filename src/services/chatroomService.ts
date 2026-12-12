import { chatroomRepository, IChatroomRepository } from '../repositories/chatroomRepository';
import { Chatroom, ChatroomMessage } from '../types';

export class ChatroomService {
  constructor(private repo: IChatroomRepository = chatroomRepository) {}

  async getAllChatrooms(): Promise<Chatroom[]> {
    return this.repo.getAll();
  }

  async getChatroomById(id: string): Promise<Chatroom | null> {
    return this.repo.getById(id);
  }

  async toggleJoinChatroom(id: string): Promise<boolean> {
    return this.repo.toggleJoin(id);
  }

  async sendMessage(roomId: string, text: string): Promise<ChatroomMessage> {
    return this.repo.sendMessage(roomId, text);
  }
}

export const chatroomService = new ChatroomService();
