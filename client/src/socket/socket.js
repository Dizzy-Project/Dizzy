import { io } from "socket.io-client";

const DEFAULT_SERVER_URL = import.meta.env.DEV ? "http://localhost:3000" : window.location.origin;
const SERVER_URL = (import.meta.env.VITE_SERVER_URL || DEFAULT_SERVER_URL).trim();

// Single socket instance for the whole app
export const socket = io(SERVER_URL, {
  autoConnect: false,
  reconnection: true,
  timeout: 10000,
});

// Connects with the given username. If we're already connected (or connecting)
// with a different username, reconnect so the server sees the new name.
export function connectSocket(username) {
  const isActive = socket.connected || socket.active;

  if (isActive && socket.auth?.username === username) return;
  if (isActive) socket.disconnect();

  socket.auth = { username };
  socket.connect();
}

export default socket;
