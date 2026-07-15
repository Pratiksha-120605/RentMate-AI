import type { User } from "@/app/types";

export const dummyUsers: User[] = [
  {
    id: "t1",
    name: "Priya Sharma",
    email: "tenant@demo.com",
    phone: "+91 98111 00001",
    role: "tenant",
    createdAt: "2026-06-01T10:00:00.000Z",
  },
  {
    id: "o1",
    name: "Rahul Deshmukh",
    email: "owner@demo.com",
    phone: "+91 98200 11111",
    role: "owner",
    createdAt: "2026-06-01T10:00:00.000Z",
  },
  {
    id: "a1",
    name: "Admin",
    email: "admin@demo.com",
    phone: "+91 90000 00000",
    role: "admin",
    createdAt: "2026-06-01T10:00:00.000Z",
  },
];
