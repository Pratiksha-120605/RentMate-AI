import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { ChatService } from '../services/chat.js';
import { logger } from '../utils/logger.js';

const chatService = new ChatService();

export class ChatController {
  // List all chats the current user participates in.
  static getChats = asyncHandler(async (req, res) => {
    const chats = await chatService.getChatsForUser(req.user.userId);
    res.status(200).json({ success: true, data: chats });
  });

  // REST fallback to send a message (socket is the primary path).
  static sendMessage = asyncHandler(async (req, res) => {
    const { chatId, message } = req.body;

    if (!chatId || !message) {
      throw new AppError('Chat ID and message are required', 400);
    }

    const created = await chatService.sendMessage(chatId, req.user.userId, message);
    res.status(201).json({ success: true, data: created });
  });

  // Fetch message history for a chat (marks peer messages read).
  static getMessages = asyncHandler(async (req, res) => {
    const messages = await chatService.getMessages(req.params.chatId, req.user.userId);
    res.status(200).json({ success: true, data: messages });
  });

  static getUnreadCount = asyncHandler(async (req, res) => {
    const count = await chatService.getUnreadCount(req.user.userId);
    res.status(200).json({ success: true, data: { unreadCount: count } });
  });
}
