import { apiClient } from "../lib/apiClient";
import type { Notification, NotificationType } from "@/app/types";

function mapNotification(n: any): Notification {
  return {
    id: n._id || n.id,
    userId: n.userId,
    title: n.title,
    message: n.message || "",
    type: n.type as NotificationType,
    read: n.isRead,
    createdAt: n.createdAt,
    link: n.relatedId,
  };
}

export const notificationService = {
  async list(_userId: string): Promise<Notification[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>("/notifications");
    return res.data.map(mapNotification);
  },

  async markAllRead(_userId: string): Promise<void> {
    await apiClient.put<{ success: boolean; message: string }>("/notifications/read-all", {});
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.put<{ success: boolean; data: any }>(`/notifications/${id}/read`, {});
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get<{ success: boolean; data: { unreadCount: number } }>("/notifications/unread-count");
    return res.data.unreadCount;
  },
};
