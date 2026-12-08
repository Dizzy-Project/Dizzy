import { useEffect, useRef, useState } from "react";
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
      setRoom(joinedRoom);
      setMessages(joinedRoom.messages || []);
    }

    function onRoomUpdate(updatedRoom) {
      if (updatedRoom.code !== roomCode) return;
      setRoom(updatedRoom);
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
      socket.off("message:update", onMessageUpdate);
      socket.off("error:message", onError);
    };
  }, [roomCode, username]);

  function leaveRoom() {
    socket.emit("room:leave", { code: roomCode });
  }

  function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    socket.emit("message:new", { code: roomCode, text: trimmed });
  }

  return {
    room,
    messages,
    joinError,
    isConnectionDown,
    myId: socket.id,
    actions: { leaveRoom, sendMessage },
  };
}
