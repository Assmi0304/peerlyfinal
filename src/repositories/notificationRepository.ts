import { MOCK_NOTIFICATIONS } from '../data/mock/notifications';
import { Notification } from '../types';

export interface INotificationRepository {
  getAll(): Promise<Notification[]>;
  getUnreadCount(): Promise<number>;
  markAllAsRead(): Promise<void>;
  markAsRead(id: string): Promise<void>;
}

export class MockNotificationRepository implements INotificationRepository {
  private notifications: Notification[] = [...MOCK_NOTIFICATIONS];

  async getAll(): Promise<Notification[]> {
    return [...this.notifications];
  }

  async getUnreadCount(): Promise<number> {
    return this.notifications.filter((n) => !n.read).length;
  }

  async markAllAsRead(): Promise<void> {
    this.notifications.forEach((n) => {
      n.read = true;
    });
  }

  async markAsRead(id: string): Promise<void> {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
    }
  }
}

export const notificationRepository = new MockNotificationRepository();
