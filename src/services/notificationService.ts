import { notificationRepository, INotificationRepository } from '../repositories/notificationRepository';
import { Notification } from '../types';

export class NotificationService {
  constructor(private repo: INotificationRepository = notificationRepository) {}

  async getAllNotifications(): Promise<Notification[]> {
    return this.repo.getAll();
  }

  async getUnreadCount(): Promise<number> {
    return this.repo.getUnreadCount();
  }

  async markAllAsRead(): Promise<void> {
    return this.repo.markAllAsRead();
  }

  async markAsRead(id: string): Promise<void> {
    return this.repo.markAsRead(id);
  }
}

export const notificationService = new NotificationService();
