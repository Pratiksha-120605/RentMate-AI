import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authService } from "@/app/services/authService";
import type { Role, User } from "@/app/types";
import { connectSocket, disconnectSocket } from "../lib/socket";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: Exclude<Role, "admin">;
  }) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = authService.getSession();
    setUser(session?.user ?? null);
    if (session?.user) {
      connectSocket();
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user } = await authService.login(email, password);
    setUser(user);
    connectSocket();
    return user;
  }, []);

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      phone: string;
      password: string;
      role: Exclude<Role, "admin">;
    }) => {
      const { user } = await authService.register(input);
      setUser(user);
      connectSocket();
      return user;
    },
    [],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    disconnectSocket();
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function homePathForRole(role: Role): string {
  switch (role) {
    case "tenant":
      return "/tenant";
    case "owner":
      return "/owner";
    case "admin":
      return "/admin";
  }
}
