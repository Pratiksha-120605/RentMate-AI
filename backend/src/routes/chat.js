import express from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { ChatController } from '../controllers/chat.js';

const router = express.Router();

// All chat routes require authentication.
router.get('/', authMiddleware, ChatController.getChats);
router.post('/messages', authMiddleware, ChatController.sendMessage);
router.get('/:chatId/messages', authMiddleware, ChatController.getMessages);
router.get('/unread-count', authMiddleware, ChatController.getUnreadCount);

export default router;
