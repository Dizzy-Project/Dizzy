import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { socket, connectSocket } from "../socket/socket";

const useSocketStore = create(
  devtools((set) => ({
    socketId: socket.id || null,
    connected: socket.connected,
    connect: (username) => connectSocket(username),
    setConnected: (connected) => set({ connected }, false, "socket/setConnected"),
    setSocketId: (socketId) => set({ socketId }, false, "socket/setSocketId"),
  }))
);

export default useSocketStore;
