import { Chat, Message } from '../models/Chat.js';
import { AppError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';

function samePair(a, b) {
  const [x, y] = [a.toString(), b.toString()].sort();
  return [x, y];
}

export class ChatService {
  /**
   * Create a chat between a tenant and an owner. Idempotent — if a chat
   * already exists for the pair it is returned instead of creating a duplicate.
   * This is only ever called AFTER an interest has been accepted.
   */
  async createChatAfterAcceptance(tenantId, ownerId) {
    try {
      const [t, o] = samePair(tenantId, ownerId);

      const existing = await Chat.findOne({
        participants: { $all: [t, o], $size: 2 },
      });
      if (existing) return existing;

      return await Chat.create({ participants: [t, o] });
    } catch (error) {
      logger.error('Create chat failed:', error.message);
      throw error;
    }
  }

  async getChatsForUser(userId) {
    try {
      return await Chat.find({ participants: userId })
        .populate('participants', 'name email avatar')
        .sort({ updatedAt: -1 });
    } catch (error) {
      logger.error('Get chats failed:', error.message);
      throw error;
    }
  }

  async getOrCreateChat(userId, otherUserId) {
    try {
      const [u, o] = samePair(userId, otherUserId);
      let chat = await Chat.findOne({ participants: { $all: [u, o], $size: 2 } });
      if (!chat) {
        chat = await Chat.create({ participants: [u, o] });
      }
      return chat;
    } catch (error) {
      logger.error('Get/create chat failed:', error.message);
      throw error;
    }
  }

  async sendMessage(chatId, senderId, message) {
    try {
      const chat = await Chat.findById(chatId);
      if (!chat) {
        throw new AppError('Chat not found', 404);
      }
      if (!chat.participants.some((p) => p.toString() === senderId.toString())) {
        throw new AppError('Unauthorized to send message in this chat', 403);
      }

      const created = await Message.create({ chatId, senderId, message });
      chat.lastMessage = message;
      chat.updatedAt = new Date();
      await chat.save();

      return await created.populate('senderId', 'name email avatar');
    } catch (error) {
      logger.error('Send message failed:', error.message);
      throw error;
    }
  }

  async getMessages(chatId, userId) {
    try {
      const chat = await Chat.findById(chatId);
      if (!chat) {
        throw new AppError('Chat not found', 404);
      }
      if (!chat.participants.some((p) => p.toString() === userId.toString())) {
        throw new AppError('Unauthorized to view this chat', 403);
      }

      const messages = await Message.find({ chatId })
        .populate('senderId', 'name email avatar')
        .sort({ createdAt: 1 });

      // Mark the other participant's messages as read.
      await Message.updateMany(
        { chatId, senderId: { $ne: userId }, isRead: false },
        { isRead: true }
      );

      return messages;
    } catch (error) {
      logger.error('Get messages failed:', error.message);
      throw error;
    }
  }

  async getUnreadCount(userId) {
    try {
      const chats = await Chat.find({ participants: userId });
      const chatIds = chats.map((c) => c._id);
      return await Message.countDocuments({
        chatId: { $in: chatIds },
        senderId: { $ne: userId },
        isRead: false,
      });
    } catch (error) {
      logger.error('Get unread count failed:', error.message);
      throw error;
    }
  }
}
