import { apiClient } from "../lib/apiClient";
import type { Role, User } from "@/app/types";

const SESSION_KEY = "rentmate.session";

export const authService = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await apiClient.post<{ success: boolean; data: { token: string; user: any } }>("/users/login", { email, password });
    const { token, user } = res.data;
    const mappedUser: User = {
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatar,
      createdAt: user.createdAt || new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user: mappedUser }));
    return { token, user: mappedUser };
  },

  async register(input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: Exclude<Role, "admin">;
  }): Promise<{ token: string; user: User }> {
    const res = await apiClient.post<{ success: boolean; data: { token: string; user: any } }>("/users/register", input);
    const { token, user } = res.data;
    const mappedUser: User = {
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatar,
      createdAt: user.createdAt || new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user: mappedUser }));
    return { token, user: mappedUser };
  },

  async logout(): Promise<void> {
    localStorage.removeItem(SESSION_KEY);
  },

  getSession(): { token: string; user: User } | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
};
