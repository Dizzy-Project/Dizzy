import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { socket, connectSocket } from "../socket/socket";
import { showError } from "../helpers/toast";

export default function useLobbySocket(username) {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    function requestRooms() {
      socket.emit("room:list");
    }

    function onRoomsUpdate(roomList) {
      setRooms(roomList);
      setIsLoading(false);
    }

    function onRoomJoined(room) {
      navigate(`/room/${room.code}`);
    }

    function onError({ message }) {
      setIsLoading(false);
      showError(message);
    }

    function onConnectError() {
      setIsLoading(false);
      showError("Can't reach the Dizzy server.");
    }

    socket.on("connect", requestRooms);
    socket.on("room:list:update", onRoomsUpdate);
    socket.on("room:joined", onRoomJoined);
    socket.on("error:message", onError);
    socket.on("connect_error", onConnectError);

    connectSocket(username);
    if (socket.connected) requestRooms();

    return () => {
      socket.off("connect", requestRooms);
      socket.off("room:list:update", onRoomsUpdate);
      socket.off("room:joined", onRoomJoined);
      socket.off("error:message", onError);
      socket.off("connect_error", onConnectError);
    };
  }, [navigate, username]);

  function createRoom() {
    socket.emit("room:create");
  }

  function joinRoom(code) {
    socket.emit("room:join", { code });
  }

  return { rooms, isLoading, actions: { createRoom, joinRoom } };
}
