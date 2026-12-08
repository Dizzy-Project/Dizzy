import { useCallback, useEffect, useRef, useState } from "react";
import { socket, connectSocket } from "../socket/socket";
import { showError } from "../helpers/toast";

const MAX_CLIENT_MESSAGES = 100;

// All socket logic for the RoomPage lives here, so components never call socket.on directly.
// (wheelResult and prompt are added in the wheel / truth-or-dare steps.)
export default function useRoomSocket(code, username) {
  const roomCode = code.toUpperCase();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [joinError, setJoinError] = useState(null);
  const [isConnectionDown, setIsConnectionDown] = useState(false);
  const [wheelResult, setWheelResult] = useState(null);
  const [wheelPlayers, setWheelPlayers] = useState([]);
  const [prompt, setPrompt] = useState(null);
  const roomRef = useRef(null);

  // True once the server has accepted us into this room
  const hasJoinedRef = useRef(false);

  useEffect(() => {
    if (!username) return;

    function joinRoom() {
      hasJoinedRef.current = false;
      socket.emit("room:join", { code: roomCode });
    }

    function onConnect() {
      setIsConnectionDown(false);
      // Also runs after a reconnect (new socket id), so we rejoin automatically
      joinRoom();
    }

    function onConnectError() {
      setIsConnectionDown(true);
    }

    function onRoomJoined(joinedRoom) {
      if (joinedRoom.code !== roomCode) return;
      hasJoinedRef.current = true;
      roomRef.current = joinedRoom;
      setRoom(joinedRoom);
      setMessages(joinedRoom.messages || []);
      setWheelPlayers(joinedRoom.players || []);
      setPrompt(joinedRoom.currentPrompt ? {
        username: joinedRoom.players.find((player) => player.id === joinedRoom.currentPlayerId)?.username,
        choice: joinedRoom.currentChoice,
        prompt: joinedRoom.currentPrompt,
      } : null);
      if (joinedRoom.status === "spinning" && Number.isInteger(joinedRoom.wheelPrizeIndex)) {
        const selectedPlayer = joinedRoom.players[joinedRoom.wheelPrizeIndex];
        setWheelResult({
          prizeIndex: joinedRoom.wheelPrizeIndex,
          playerId: selectedPlayer?.id,
          username: selectedPlayer?.username,
        });
      } else {
        setWheelResult(null);
      }
    }

    function onRoomUpdate(updatedRoom) {
      if (updatedRoom.code !== roomCode) return;
      roomRef.current = updatedRoom;
      setRoom(updatedRoom);
      if (updatedRoom.status !== "spinning") setWheelPlayers(updatedRoom.players || []);
      setPrompt(updatedRoom.currentPrompt ? {
        username: updatedRoom.players.find((player) => player.id === updatedRoom.currentPlayerId)?.username,
        choice: updatedRoom.currentChoice,
        prompt: updatedRoom.currentPrompt,
      } : null);
      if (updatedRoom.status === "waiting") setWheelResult(null);
    }

    function onWheelResult(result) {
      setWheelPlayers(roomRef.current?.players || []);
      setWheelResult(result);
    }

    function onTurnPrompt(turnPrompt) {
      setPrompt(turnPrompt);
    }

    function onMessageUpdate(message) {
      setMessages((prev) => [...prev, message].slice(-MAX_CLIENT_MESSAGES));
    }

    function onError({ message }) {
      showError(message);
      // An error before we're in the room means the join failed (not found, name taken...)
      if (!hasJoinedRef.current) setJoinError(message);
    }

    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);
    socket.on("room:joined", onRoomJoined);
    socket.on("room:update", onRoomUpdate);
    socket.on("wheel:result", onWheelResult);
    socket.on("turn:prompt", onTurnPrompt);
    socket.on("message:update", onMessageUpdate);
    socket.on("error:message", onError);

    connectSocket(username);
    // If we were already connected, "connect" won't fire again, so join right away
    if (socket.connected) joinRoom();

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.off("room:joined", onRoomJoined);
      socket.off("room:update", onRoomUpdate);
      socket.off("wheel:result", onWheelResult);
      socket.off("turn:prompt", onTurnPrompt);
      socket.off("message:update", onMessageUpdate);
      socket.off("error:message", onError);
    };
  }, [roomCode, username]);

  const leaveRoom = useCallback(() => {
    socket.emit("room:leave", { code: roomCode });
  }, [roomCode]);

  const sendMessage = useCallback((text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    socket.emit("message:new", { code: roomCode, text: trimmed });
  }, [roomCode]);

  const spinWheel = useCallback((code = roomCode) => {
    socket.emit("wheel:spin", { code });
  }, [roomCode]);

  const wheelStopped = useCallback((code) => {
    socket.emit("wheel:stopped", { code });
  }, []);

  const chooseTurn = useCallback((choice) => {
    socket.emit("turn:choose", { code: roomCode, choice });
  }, [roomCode]);

  const submitAnswer = useCallback((answer) => {
    socket.emit("turn:answer", { code: roomCode, answer });
  }, [roomCode]);

  return {
    room,
    messages,
    wheelResult,
    wheelPlayers,
    prompt,
    joinError,
    isConnectionDown,
    myId: socket.id,
    actions: { leaveRoom, sendMessage, spinWheel, wheelStopped, chooseTurn, submitAnswer },
  };
}
