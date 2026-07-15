import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    // The two participants of the chat (tenant + owner). Order-independent uniqueness.
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ],
    lastMessage: { type: String },
    // `updatedAt` is maintained automatically by `timestamps: true`
  },
  { timestamps: true }
);

// Ensure only one chat exists per unique participant pair.
chatSchema.index({ participants: 1 }, { unique: true });

const messageSchema = new mongoose.Schema(
  {
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    // `createdAt` is maintained automatically by `timestamps: true`
  },
  { timestamps: true }
);

export const Chat = mongoose.model('Chat', chatSchema);
export const Message = mongoose.model('Message', messageSchema);
