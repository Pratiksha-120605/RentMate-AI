import { apiClient } from "../lib/apiClient";
import type { TenantProfile } from "@/app/types";

export const userService = {
  async getTenantProfile(userId: string): Promise<TenantProfile | null> {
    const res = await apiClient.get<{ success: boolean; data: TenantProfile | null }>(`/users/${userId}/tenant-profile`);
    return res.data;
  },

  async saveTenantProfile(profile: TenantProfile): Promise<TenantProfile> {
    const res = await apiClient.put<{ success: boolean; data: TenantProfile }>(`/users/me/tenant-profile`, profile);
    return res.data;
  },

  // Admin methods
  async listAllUsers(filters: { role?: string; search?: string; limit?: number; skip?: number } = {}): Promise<any[]> {
    const params: Record<string, any> = {};
    if (filters.role) params.role = filters.role;
    if (filters.limit) params.limit = filters.limit;
    if (filters.skip) params.skip = filters.skip;
    const res = await apiClient.get<{ success: boolean; data: any[] }>("/users", params);
    return res.data.map((u: any) => ({
      id: u._id || u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.isActive ? "active" : "suspended",
      joinedDate: u.createdAt,
      avatar: u.avatar || "👤",
    }));
  },

  async suspendUser(id: string): Promise<any> {
    const res = await apiClient.post<{ success: boolean; data: any }>(`/users/${id}/suspend`, {});
    return res.data;
  },

  async deleteUser(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  }
};
