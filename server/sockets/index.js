const {
  normalizeCode,
  createRoom,
  getRoom,
  hasPlayer,
  isUsernameTaken,
  addPlayer,
  removePlayer,
  addMessage,
  deleteRoomIfEmpty,
  toPublicRoom,
} = require("../store/rooms");

const MAX_USERNAME_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 200;
let messageCounter = 0;

function emitError(socket, message) {
  socket.emit("error:message", { message });
}

// Wrap every handler so one bad event can't crash the server
function safe(socket, handler) {
  return async (payload = {}) => {
    try {
      await handler(payload || {});
    } catch (err) {
      console.error(err);
      emitError(socket, "Something went wrong, please try again.");
    }
  };
}

function getUsername(socket) {
  return String(socket.handshake.auth?.username || "")
    .trim()
    .slice(0, MAX_USERNAME_LENGTH);
}

module.exports = function registerSocketHandlers(io) {
  // Returns the room only if it exists and this socket is a player in it
  function getMyRoom(socket, code) {
    const room = getRoom(code);
    if (!room || room.code !== socket.data.roomCode || !hasPlayer(room, socket.id)) {
      emitError(socket, "You're not in this room.");
      return null;
    }
    return room;
  }

  // Removes the socket from whatever room it is in and notifies the others
  function leaveCurrentRoom(socket) {
    const code = socket.data.roomCode;
    if (!code) return;

    socket.leave(code);
    socket.data.roomCode = null;

    const room = getRoom(code);
    if (!room) return;

    removePlayer(room, socket.id);
    if (!deleteRoomIfEmpty(code)) {
      io.to(code).emit("room:update", toPublicRoom(room));
    }
  }

  io.on("connection", (socket) => {
    const username = getUsername(socket);
    console.log(`connected: ${socket.id} (${username || "no username"})`);

    if (!username) {
      emitError(socket, "Please enter a username first.");
      socket.disconnect(true);
      return;
    }

    socket.data.roomCode = null;

    socket.on(
      "room:create",
      safe(socket, () => {
        leaveCurrentRoom(socket);

        const room = createRoom({ id: socket.id, username });
        socket.join(room.code);
        socket.data.roomCode = room.code;

        socket.emit("room:joined", toPublicRoom(room));
      })
    );

    socket.on(
      "room:join",
      safe(socket, ({ code }) => {
        const room = getRoom(code);
        if (!room) {
          return emitError(socket, `Room ${normalizeCode(code) || ""} not found.`);
        }

        // Already in this room (e.g. page re-mounted): just resend the state
        if (hasPlayer(room, socket.id)) {
          return socket.emit("room:joined", toPublicRoom(room));
        }

        if (isUsernameTaken(room, username)) {
          return emitError(socket, `The name "${username}" is already taken in this room.`);
        }

        leaveCurrentRoom(socket);

        addPlayer(room, { id: socket.id, username });
        socket.join(room.code);
        socket.data.roomCode = room.code;

        socket.emit("room:joined", toPublicRoom(room));
        io.to(room.code).emit("room:update", toPublicRoom(room));
      })
    );

    socket.on(
      "room:leave",
      safe(socket, () => {
        leaveCurrentRoom(socket);
      })
    );

    socket.on(
      "message:new",
      safe(socket, ({ code, text }) => {
        const room = getMyRoom(socket, code);
        if (!room) return;

        const cleanText = String(text || "").trim().slice(0, MAX_MESSAGE_LENGTH);
        if (!cleanText) return;

        const message = addMessage(room, {
          id: `${Date.now()}-${++messageCounter}`,
          from: username,
          text: cleanText,
          time: new Date().toISOString(),
        });

        io.to(room.code).emit("message:update", message);
      })
    );

    socket.on("disconnect", () => {
      try {
        console.log(`disconnected: ${socket.id} (${username})`);
        leaveCurrentRoom(socket);
      } catch (err) {
        console.error(err);
      }
    });
  });
};
