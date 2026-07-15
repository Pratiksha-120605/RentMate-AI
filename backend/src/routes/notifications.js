import express from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { NotificationController } from '../controllers/notifications.js';

const router = express.Router();

// Notification routes (protected)
router.get('/', authMiddleware, NotificationController.getNotifications);
router.put('/:id/read', authMiddleware, NotificationController.markAsRead);
router.put('/read-all', authMiddleware, NotificationController.markAllAsRead);
router.get('/unread-count', authMiddleware, NotificationController.getUnreadCount);

export default router;
