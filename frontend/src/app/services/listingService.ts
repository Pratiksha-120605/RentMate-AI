import { apiClient } from "../lib/apiClient";
import type { Furnishing, Listing, RoomType } from "@/app/types";

export interface ListingFilters {
  location?: string;
  minRent?: number;
  maxRent?: number;
  roomType?: RoomType | "any";
  furnishing?: Furnishing | "any";
  availableFrom?: string;
  q?: string;
  status?: string;
}

function mapListing(l: any): Listing {
  return {
    id: l._id || l.id,
    ownerId: l.ownerId?._id || l.ownerId?.id || l.ownerId,
    ownerName: l.ownerId?.name || "Owner",
    ownerPhone: l.ownerId?.phone || "",
    title: l.title,
    description: l.description || "",
    location: l.location,
    rent: l.rent,
    roomType: l.roomType,
    furnishing: l.furnishingStatus || "unfurnished",
    availableFrom: l.availableFrom ? new Date(l.availableFrom).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
    imageUrl: l.photos?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
    status: l.status === "available" ? "active" : "filled",
    createdAt: l.createdAt,
  };
}

export const listingService = {
  async list(filters: ListingFilters = {}): Promise<Listing[]> {
    const params: Record<string, any> = {};
    if (filters.location) params.location = filters.location;
    if (filters.minRent) params.minRent = filters.minRent;
    if (filters.maxRent) params.maxRent = filters.maxRent;
    if (filters.roomType && filters.roomType !== "any") params.roomType = filters.roomType;
    if (filters.furnishing && filters.furnishing !== "any") params.furnishingStatus = filters.furnishing;
    if (filters.q) params.q = filters.q;
    if (filters.status) params.status = filters.status;

    const res = await apiClient.get<{ success: boolean; data: any[] }>("/listings", params);
    return res.data.map(mapListing);
  },

  async get(id: string): Promise<Listing | null> {
    const res = await apiClient.get<{ success: boolean; data: any }>(`/listings/${id}`);
    return mapListing(res.data);
  },

  async listByOwner(ownerId: string): Promise<Listing[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>("/listings/owner/my-listings");
    return res.data.map(mapListing);
  },

  async create(input: Omit<Listing, "id" | "createdAt" | "status">): Promise<Listing> {
    const payload = {
      title: input.title,
      description: input.description,
      location: input.location,
      rent: input.rent,
      roomType: input.roomType,
      furnishingStatus: input.furnishing,
      availableFrom: input.availableFrom,
      photos: [input.imageUrl],
    };
    const res = await apiClient.post<{ success: boolean; data: any }>("/listings", payload);
    return mapListing(res.data);
  },

  async update(id: string, patch: Partial<Listing>): Promise<Listing | null> {
    if (patch.status === "filled") {
      const res = await apiClient.patch<{ success: boolean; data: any }>(`/listings/${id}/fill`, {});
      return mapListing(res.data);
    }
    
    const backendPatch: any = {};
    if (patch.title !== undefined) backendPatch.title = patch.title;
    if (patch.description !== undefined) backendPatch.description = patch.description;
    if (patch.location !== undefined) backendPatch.location = patch.location;
    if (patch.rent !== undefined) backendPatch.rent = patch.rent;
    if (patch.roomType !== undefined) backendPatch.roomType = patch.roomType;
    if (patch.furnishing !== undefined) backendPatch.furnishingStatus = patch.furnishing;
    if (patch.availableFrom !== undefined) backendPatch.availableFrom = patch.availableFrom;
    if (patch.imageUrl !== undefined) backendPatch.photos = [patch.imageUrl];
    if (patch.status === "active") backendPatch.status = "available";

    const res = await apiClient.put<{ success: boolean; data: any }>(`/listings/${id}`, backendPatch);
    return mapListing(res.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/listings/${id}`);
  },
};
