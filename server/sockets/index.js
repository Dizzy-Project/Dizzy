const {
  normalizeCode,
  createRoom,
  getRoom,
  listRooms,
  hasPlayer,
  isUsernameTaken,
  addPlayer,
  pickRandomIndex,
  addRecentPrompt,
  resetTurn,
  removePlayer,
  addMessage,
  deleteRoomIfEmpty,
  toPublicRoom,
} = require("../store/rooms");
const generatePrompt = require("../helpers/gemini");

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
    io.emit("room:list:update", listRooms());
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

    socket.on("room:list", () => {
      socket.emit("room:list:update", listRooms());
    });

    socket.on(
      "room:create",
      safe(socket, () => {
        leaveCurrentRoom(socket);

        const room = createRoom({ id: socket.id, username });
        socket.join(room.code);
        socket.data.roomCode = room.code;

        socket.emit("room:joined", toPublicRoom(room));
        io.emit("room:list:update", listRooms());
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
        io.emit("room:list:update", listRooms());
      })
    );

    socket.on(
      "room:leave",
      safe(socket, () => {
        leaveCurrentRoom(socket);
      })
    );

    socket.on(
      "wheel:spin",
      safe(socket, ({ code }) => {
        const room = getMyRoom(socket, code);
        if (!room) return;
        const canStartFirstSpin = room.status === "waiting" && socket.id === room.hostId;
        const canSpinNext = room.status === "answered" && socket.id === room.currentPlayerId;
        if (!canStartFirstSpin && !canSpinNext) {
          return emitError(socket, "The host starts the first spin; after answering, the selected player spins next.");
        }
        if (room.players.length < 2) return emitError(socket, "At least two players are needed to spin.");
        if (room.status !== "waiting" && room.status !== "answered") {
          return emitError(socket, "The wheel is not ready to spin.");
        }

        resetTurn(room);
        const prizeIndex = pickRandomIndex(room);
        const selectedPlayer = room.players[prizeIndex];
        room.status = "spinning";
        room.currentPlayerId = selectedPlayer.id;
        room.wheelPrizeIndex = prizeIndex;

        io.to(room.code).emit("room:update", toPublicRoom(room));
        io.to(room.code).emit("wheel:result", {
          prizeIndex,
          playerId: selectedPlayer.id,
          username: selectedPlayer.username,
        });
      })
    );

    socket.on(
      "wheel:stopped",
      safe(socket, ({ code }) => {
        const room = getMyRoom(socket, code);
        if (!room) return;
        if (socket.id !== room.hostId) return emitError(socket, "Only the host can finish the wheel spin.");
        if (room.status !== "spinning") return;

        room.status = "choosing";
        io.to(room.code).emit("room:update", toPublicRoom(room));
      })
    );

    socket.on(
      "turn:choose",
      safe(socket, async ({ code, choice }) => {
        const room = getMyRoom(socket, code);
        if (!room) return;
        if (room.status !== "choosing") return emitError(socket, "It's not time to choose Truth or Dare.");
        if (room.currentPlayerId !== socket.id) {
          return emitError(socket, "Only the selected player can choose Truth or Dare.");
        }
        if (choice !== "truth" && choice !== "dare") {
          return emitError(socket, "Choose either Truth or Dare.");
        }

        room.currentChoice = choice;
        room.status = "prompting";
        room.currentPrompt = null;
        io.to(room.code).emit("room:update", toPublicRoom(room));

        const selectedPlayer = room.players.find((player) => player.id === socket.id);
        let prompt;
        try {
          prompt = await generatePrompt({
            choice,
            username: selectedPlayer.username,
            recentPrompts: room.recentPrompts,
          });
        } catch (error) {
          console.error("Gemini prompt generation failed:", error.message);
          if (
            getRoom(room.code) === room &&
            room.status === "prompting" &&
            room.currentPlayerId === socket.id &&
            room.currentChoice === choice
          ) {
            room.status = "choosing";
            room.currentChoice = null;
            room.currentPrompt = null;
            io.to(room.code).emit("room:update", toPublicRoom(room));
          }
          emitError(socket, "Gemini couldn't generate a prompt. Please choose Truth or Dare again.");
          return;
        }

        // The selected player may have left while Gemini was generating.
        if (
          getRoom(room.code) !== room ||
          room.status !== "prompting" ||
          room.currentPlayerId !== socket.id ||
          room.currentChoice !== choice
        ) return;

        room.currentPrompt = prompt;
        addRecentPrompt(room, prompt);
        const turnPrompt = { username: selectedPlayer.username, choice, prompt };
        io.to(room.code).emit("turn:prompt", turnPrompt);
        io.to(room.code).emit("room:update", toPublicRoom(room));
      })
    );

    socket.on(
      "turn:answer",
      safe(socket, ({ code, answer }) => {
        const room = getMyRoom(socket, code);
        if (!room) return;
        if (room.status !== "prompting" || !room.currentPrompt) {
          return emitError(socket, "There is no active prompt to answer.");
        }
        if (socket.id !== room.currentPlayerId) {
          return emitError(socket, "Only the selected player can submit an answer.");
        }

        const cleanAnswer = String(answer || "").trim().slice(0, 500);
        if (!cleanAnswer) return emitError(socket, "Enter your answer before submitting.");

        room.currentAnswer = cleanAnswer;
        room.status = "answered";
        io.to(room.code).emit("room:update", toPublicRoom(room));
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
