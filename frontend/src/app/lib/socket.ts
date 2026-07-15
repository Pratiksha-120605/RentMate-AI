import { io, Socket } from "socket.io-client";
import { authService } from "../services/authService";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket) return socket;

  const session = authService.getSession();
  const token = session?.token || "";

  // The backend runs on http://localhost:5000
  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  socket = io(url, {
    auth: { token },
    autoConnect: false,
  });

  return socket;
}

export function connectSocket() {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
  }
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
