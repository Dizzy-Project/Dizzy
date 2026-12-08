// In-memory room store. Everything is lost when the server restarts (by design).
// rooms: Map<code, Room>
const rooms = new Map();

const MAX_RECENT_PROMPTS = 10;
const MAX_MESSAGES = 50;
// No I, O, 0, 1 so codes are easy to read out loud
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 4;

function generateCode() {
  let code;
  do {
    code = "";
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
  } while (rooms.has(code));
  return code;
}

function normalizeCode(code) {
  return String(code || "").trim().toUpperCase();
}

function createRoom(host) {
  const code = generateCode();
  const room = {
    code,
    hostId: host.id,
    players: [{ id: host.id, username: host.username }],
    status: "waiting", // "waiting" | "spinning" | "choosing" | "prompting" | "answered"
    wheelPrizeIndex: null,
    currentPlayerId: null,
    currentChoice: null, // "truth" | "dare"
    currentPrompt: null,
    currentAnswer: null,
    recentPrompts: [],
    messages: [],
  };
  rooms.set(code, room);
  return room;
}

function getRoom(code) {
  return rooms.get(normalizeCode(code)) || null;
}

function listRooms() {
  return [...rooms.values()].map((room) => ({
    code: room.code,
    host: room.players.find((player) => player.id === room.hostId)?.username || "Unknown",
    playerCount: room.players.length,
    status: room.status,
  }));
}

function hasPlayer(room, playerId) {
  return room.players.some((p) => p.id === playerId);
}

function isUsernameTaken(room, username) {
  const name = username.toLowerCase();
  return room.players.some((p) => p.username.toLowerCase() === name);
}

function addPlayer(room, player) {
  if (!hasPlayer(room, player.id)) {
    room.players.push({ id: player.id, username: player.username });
  }
  return room;
}

function resetTurn(room) {
  room.status = "waiting";
  room.currentPlayerId = null;
  room.wheelPrizeIndex = null;
  room.currentChoice = null;
  room.currentPrompt = null;
  room.currentAnswer = null;
}

// Removes a player, reassigns the host and fixes the turn state if needed.
function removePlayer(room, playerId) {
  const wasHost = room.hostId === playerId;
  room.players = room.players.filter((p) => p.id !== playerId);

  if (room.players.length === 0) return room;

  if (wasHost) {
    room.hostId = room.players[0].id;
  }

  if (room.currentPlayerId === playerId) {
    // The chosen player left mid-turn
    resetTurn(room);
  } else if (wasHost && room.status === "spinning") {
    // Only the host reports "wheel:stopped"; if the host left mid-spin,
    // move on so the room doesn't get stuck.
    room.status = "choosing";
  }

  return room;
}

function pickRandomIndex(room) {
  return Math.floor(Math.random() * room.players.length);
}

function addMessage(room, message) {
  room.messages.push(message);
  if (room.messages.length > MAX_MESSAGES) {
    room.messages = room.messages.slice(-MAX_MESSAGES);
  }
  return message;
}

function addRecentPrompt(room, prompt) {
  room.recentPrompts.push(prompt);
  if (room.recentPrompts.length > MAX_RECENT_PROMPTS) {
    room.recentPrompts = room.recentPrompts.slice(-MAX_RECENT_PROMPTS);
  }
}

function deleteRoomIfEmpty(code) {
  const room = getRoom(code);
  if (room && room.players.length === 0) {
    rooms.delete(room.code);
    return true;
  }
  return false;
}

// Only what the client needs (no recentPrompts)
function toPublicRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    players: room.players,
    status: room.status,
    currentPlayerId: room.currentPlayerId,
    wheelPrizeIndex: room.wheelPrizeIndex,
    currentChoice: room.currentChoice,
    currentPrompt: room.currentPrompt,
    currentAnswer: room.currentAnswer,
    messages: room.messages,
  };
}

module.exports = {
  normalizeCode,
  createRoom,
  getRoom,
  listRooms,
  hasPlayer,
  isUsernameTaken,
  addPlayer,
  removePlayer,
  resetTurn,
  pickRandomIndex,
  addMessage,
  addRecentPrompt,
  deleteRoomIfEmpty,
  toPublicRoom,
};
