export type Role = "tenant" | "owner" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatarUrl?: string;
  createdAt: string;
}

export interface TenantProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  preferredLocation: string;
  minBudget: number;
  maxBudget: number;
  moveInDate: string; // ISO
  roomPreference: RoomType;
}

export type RoomType = "single" | "shared" | "studio" | "1bhk" | "2bhk";
export type Furnishing = "furnished" | "semi-furnished" | "unfurnished";

export interface Listing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  title: string;
  description: string;
  location: string;
  rent: number;
  roomType: RoomType;
  furnishing: Furnishing;
  availableFrom: string;
  imageUrl: string;
  status: "active" | "filled";
  createdAt: string;
}

export type InterestStatus = "pending" | "accepted" | "rejected";

export interface Interest {
  id: string;
  listingId: string;
  tenantId: string;
  ownerId: string;
  status: InterestStatus;
  createdAt: string;
  message?: string;
  aiScore?: number;
  listing?: Listing;
  tenant?: { id: string; name: string; email: string; phone?: string };
}

export type NotificationType = "HIGH_MATCH_INTEREST" | "INTEREST_ACCEPTED" | "INTEREST_DECLINED";

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface AIMatch {
  score: number;
  reasons: string[];
  summary: string;
}
