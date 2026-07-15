import { verifyToken } from '../middlewares/auth.js';
import { ChatService } from '../services/chat.js';
import { Chat } from '../models/Chat.js';
import { logger } from '../utils/logger.js';

const chatService = new ChatService();

/** Extract + verify the JWT from the Socket.io handshake. */
function authenticate(socket) {
  const token =
    socket.handshake?.auth?.token ||
    (socket.handshake?.headers?.authorization || '').replace('Bearer ', '');

  if (!token) return null;

  try {
    const decoded = verifyToken(token);
    return { userId: decoded.userId, role: decoded.role };
  } catch {
    return null;
  }
}

/** Is `userId` actually a participant of this chat? */
async function isParticipant(chatId, userId) {
  const chat = await Chat.findById(chatId).lean();
  if (!chat) return false;
  return chat.participants.some((p) => p.toString() === userId.toString());
}

export function initializeSocket(io) {
  // Authenticate every incoming connection.
  io.use((socket, next) => {
    const user = authenticate(socket);
    if (!user) {
      return next(new Error('Unauthorized: invalid or missing token'));
    }
    socket.user = user;
    next();
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (user ${socket.user.userId})`);

    // join_chat — subscribe to a chat room (only if participant).
    socket.on('join_chat', async (chatId, ack) => {
      try {
        if (!chatId) return ack?.({ error: 'chatId required' });
        const ok = await isParticipant(chatId, socket.user.userId);
        if (!ok) return ack?.({ error: 'Forbidden: not a participant' });

        socket.join(chatId);
        ack?.({ success: true, chatId });
      } catch (err) {
        ack?.({ error: err.message });
      }
    });

    // send_message — persist and broadcast to the room.
    socket.on('send_message', async (payload, ack) => {
      try {
        const { chatId, message } = payload || {};
        if (!chatId || !message) {
          return ack?.({ error: 'chatId and message are required' });
        }

        const saved = await chatService.sendMessage(
          chatId,
          socket.user.userId,
          message
        );

        // Real-time delivery to everyone in the room (sender + peer).
        io.to(chatId).emit('receive_message', {
          _id: saved._id,
          chatId: saved.chatId,
          senderId: saved.senderId,
          message: saved.message,
          createdAt: saved.createdAt,
        });

        ack?.({ success: true, data: saved });
      } catch (err) {
        ack?.({ error: err.message });
      }
    });

    // typing — notify the peer the user is composing.
    socket.on('typing', (chatId) => {
      if (chatId) socket.to(chatId).emit('typing', { chatId, userId: socket.user.userId });
    });

    // stop_typing — notify the peer typing stopped.
    socket.on('stop_typing', (chatId) => {
      if (chatId) socket.to(chatId).emit('stop_typing', { chatId, userId: socket.user.userId });
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
}
