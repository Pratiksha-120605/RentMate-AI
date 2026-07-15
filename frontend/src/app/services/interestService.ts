import { apiClient } from "../lib/apiClient";
import type { Interest, InterestStatus, Listing } from "@/app/types";

function mapInterest(i: any): Interest {
  return {
    id: i._id || i.id,
    listingId: i.listingId?._id || i.listingId?.id || i.listingId,
    tenantId: i.tenantId?._id || i.tenantId?.id || i.tenantId,
    ownerId: i.ownerId?._id || i.ownerId?.id || i.ownerId,
    status: i.status,
    message: i.message,
    createdAt: i.createdAt,
    listing: i.listingId && typeof i.listingId === 'object' ? {
      id: i.listingId._id || i.listingId.id,
      title: i.listingId.title,
      location: i.listingId.location,
      imageUrl: i.listingId.photos?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
    } as any : undefined,
    tenant: i.tenantId && typeof i.tenantId === 'object' ? {
      id: i.tenantId._id || i.tenantId.id,
      name: i.tenantId.name,
      email: i.tenantId.email,
      phone: i.tenantId.phone,
    } as any : undefined,
  };
}

export const interestService = {
  async create(input: { listingId: string; ownerId: string; message?: string }): Promise<Interest> {
    const res = await apiClient.post<{ success: boolean; data: any }>("/interests", {
      listingId: input.listingId,
      ownerId: input.ownerId,
      message: input.message,
    });
    return mapInterest(res.data);
  },

  async listForTenant(_tenantId: string): Promise<Interest[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>("/interests/tenant/my-interests");
    return res.data.map(mapInterest);
  },

  async listForOwner(_ownerId: string): Promise<Interest[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>("/interests/owner/my-interests");
    return res.data.map(mapInterest);
  },

  async updateStatus(id: string, status: InterestStatus): Promise<Interest | null> {
    const res = await apiClient.put<{ success: boolean; data: any }>(`/interests/${id}/status`, { status });
    return mapInterest(res.data);
  },

  async getStats(): Promise<{ total: number; pending: number; accepted: number; rejected: number }> {
    const res = await apiClient.get<{ success: boolean; data: any }>("/interests/stats");
    return res.data;
  },
};
