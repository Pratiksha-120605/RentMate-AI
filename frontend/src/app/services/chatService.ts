import { apiClient } from "../lib/apiClient";

export interface Conversation {
  id: string;
  participants: any[];
  lastMessage?: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const chatService = {
  async listConversations(): Promise<Conversation[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>("/chat/");
    return res.data.map(c => ({
      id: c._id || c.id,
      participants: c.participants,
      lastMessage: c.lastMessage,
      updatedAt: c.updatedAt,
    }));
  },

  async listMessages(chatId: string): Promise<ChatMessage[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>(`/chat/${chatId}/messages`);
    return res.data.map(m => ({
      id: m._id || m.id,
      chatId: m.chatId,
      senderId: m.senderId?._id || m.senderId?.id || m.senderId,
      message: m.message,
      isRead: m.isRead,
      createdAt: m.createdAt,
    }));
  },

  async sendMessage(input: { chatId: string; message: string }): Promise<ChatMessage> {
    const res = await apiClient.post<{ success: boolean; data: any }>("/chat/messages", {
      chatId: input.chatId,
      message: input.message,
    });
    return {
      id: res.data._id || res.data.id,
      chatId: res.data.chatId,
      senderId: res.data.senderId?._id || res.data.senderId?.id || res.data.senderId,
      message: res.data.message,
      isRead: res.data.isRead,
      createdAt: res.data.createdAt,
    };
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get<{ success: boolean; data: { unreadCount: number } }>("/chat/unread-count");
    return res.data.unreadCount;
  },
};
