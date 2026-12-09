import { create } from "zustand";

const MAX_CLIENT_MESSAGES = 100;

const initialState = {
  room: null, // public room from the server (players, hostId, status, ...)
  messages: [], // chat messages
  wheelResult: null, // { prizeIndex, playerId, username } from "wheel:result"
  wheelPlayers: [], // players frozen for the wheel while it spins
  prompt: null, // { username, choice, prompt } from "turn:prompt"
  joinError: null, // set when joining the room failed
  isConnectionDown: false,
};

// Global state for the room page.
// RoomPage's socket listeners write into this store; the page and components read from it.
export const useRoomStore = create((set) => ({
  ...initialState,

  setRoom: (room) => set({ room }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message].slice(-MAX_CLIENT_MESSAGES),
    })),
  setWheelResult: (wheelResult) => set({ wheelResult }),
  setWheelPlayers: (wheelPlayers) => set({ wheelPlayers }),
  setPrompt: (prompt) => set({ prompt }),
  setJoinError: (joinError) => set({ joinError }),
  setIsConnectionDown: (isConnectionDown) => set({ isConnectionDown }),

  // Clear everything when leaving the room page
  reset: () => set(initialState),
}));
