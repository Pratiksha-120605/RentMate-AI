import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { NotificationService } from '../services/notifications.js';
import { logger } from '../utils/logger.js';

const notificationService = new NotificationService();

export class NotificationController {
  static getNotifications = asyncHandler(async (req, res) => {
    const notifications = await notificationService.getNotifications(req.user.userId);
    res.status(200).json({ success: true, data: notifications });
  });

  static markAsRead = asyncHandler(async (req, res) => {
    const notification = await notificationService.markAsRead(req.params.id);
    res.status(200).json({ success: true, data: notification });
  });

  static markAllAsRead = asyncHandler(async (req, res) => {
    await notificationService.markAllAsRead(req.user.userId);
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  });

  static getUnreadCount = asyncHandler(async (req, res) => {
    const count = await notificationService.getUnreadCount(req.user.userId);
    res.status(200).json({ success: true, data: { unreadCount: count } });
  });
}
