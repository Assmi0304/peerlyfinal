import { messageRepository, IMessageRepository } from '../repositories/messageRepository';
import { Conversation, ChatMessage } from '../types';

export class MessageService {
  constructor(private repo: IMessageRepository = messageRepository) {}

  async getConversations(): Promise<Conversation[]> {
    return this.repo.getConversations();
  }

  async getConversationById(id: string): Promise<Conversation | null> {
    return this.repo.getConversationById(id);
  }

  async sendMessage(conversationId: string, text: string, codeSnippet?: { language: string; code: string }): Promise<ChatMessage> {
    return this.repo.sendMessage(conversationId, text, codeSnippet);
  }

  async markAsRead(conversationId: string): Promise<void> {
    return this.repo.markAsRead(conversationId);
  }
}

export const messageService = new MessageService();
