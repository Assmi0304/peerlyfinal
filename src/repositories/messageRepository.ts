import { MOCK_CONVERSATIONS } from '../data/mock/conversations';
import { Conversation, ChatMessage } from '../types';

export interface IMessageRepository {
  getConversations(): Promise<Conversation[]>;
  getConversationById(id: string): Promise<Conversation | null>;
  sendMessage(conversationId: string, text: string, codeSnippet?: { language: string; code: string }): Promise<ChatMessage>;
  markAsRead(conversationId: string): Promise<void>;
}

export class MockMessageRepository implements IMessageRepository {
  private conversations: Conversation[] = [...MOCK_CONVERSATIONS];

  async getConversations(): Promise<Conversation[]> {
    return [...this.conversations];
  }

  async getConversationById(id: string): Promise<Conversation | null> {
    const conv = this.conversations.find((c) => c.id === id);
    return conv ? { ...conv } : null;
  }

  async sendMessage(conversationId: string, text: string, codeSnippet?: { language: string; code: string }): Promise<ChatMessage> {
    const conv = this.conversations.find((c) => c.id === conversationId);
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'student-current',
      senderName: 'Assmi Singh',
      senderAvatarSeed: 'assmi',
      text,
      timestamp: 'Just now',
      isSelf: true,
      codeSnippet,
    };

    if (conv) {
      conv.messages.push(newMessage);
      conv.lastMessage = text;
      conv.lastMessageTime = 'Just now';
    }

    return newMessage;
  }

  async markAsRead(conversationId: string): Promise<void> {
    const conv = this.conversations.find((c) => c.id === conversationId);
    if (conv) {
      conv.unreadCount = 0;
    }
  }
}

export const messageRepository = new MockMessageRepository();
