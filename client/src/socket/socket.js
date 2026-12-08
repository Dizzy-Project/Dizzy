import { io } from "socket.io-client";

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

// Single socket instance for the whole app
export const socket = io(SERVER_URL, { autoConnect: false });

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
