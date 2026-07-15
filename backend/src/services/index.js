import { Notification } from '../models/Notification.js';
import { AppError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';

export class NotificationService {
  async createNotification(userId, type, title, body, relatedId) {
    try {
      return await Notification.create({
        userId,
        type,
        title,
        body,
        relatedId,
      });
    } catch (error) {
      logger.error('Create notification failed:', error.message);
      throw error;
    }
  }

  async getNotifications(userId) {
    try {
      return await Notification.find({ userId })
        .sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Get notifications failed:', error.message);
      throw error;
    }
  }

  async markAsRead(notificationId) {
    try {
      return await Notification.findByIdAndUpdate(
        notificationId,
        { isRead: true },
        { new: true }
      );
    } catch (error) {
      logger.error('Mark notification as read failed:', error.message);
      throw error;
    }
  }

  async markAllAsRead(userId) {
    try {
      return await Notification.updateMany(
        { userId, isRead: false },
        { isRead: true }
      );
    } catch (error) {
      logger.error('Mark all notifications as read failed:', error.message);
      throw error;
    }
  }

  async getUnreadCount(userId) {
    try {
      return await Notification.countDocuments({ userId, isRead: false });
    } catch (error) {
      logger.error('Get unread count failed:', error.message);
      throw error;
    }
  }
}
