import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { socket, connectSocket } from "../socket/socket";
import { showError } from "../helpers/toast";

// Socket logic for the HomePage: creating a room.
// (Joining is done by RoomPage itself, so a shared /room/:code link works too.)
export default function useLobbySocket() {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    // Coming back to the home page means leaving whatever room we were in
    if (socket.connected) socket.emit("room:leave");

    function onRoomJoined(room) {
      setIsCreating(false);
      navigate(`/room/${room.code}`);
    }

    function onError({ message }) {
      setIsCreating(false);
      showError(message);
    }

    function onConnectError() {
      setIsCreating(false);
      showError("Can't reach the Dizzy server.");
    }

    socket.on("room:joined", onRoomJoined);
    socket.on("error:message", onError);
    socket.on("connect_error", onConnectError);

    return () => {
      socket.off("room:joined", onRoomJoined);
      socket.off("error:message", onError);
      socket.off("connect_error", onConnectError);
    };
  }, [navigate]);

  function createRoom(username) {
    setIsCreating(true);
    connectSocket(username);
    socket.emit("room:create");
  }

  return { isCreating, actions: { createRoom } };
}
