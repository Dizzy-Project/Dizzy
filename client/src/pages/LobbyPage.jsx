import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import Loading from "../components/Loading";
import { socket, connectSocket } from "../socket/socket";
import { getUsername } from "../helpers/player";
import { showError } from "../helpers/toast";

export default function LobbyPage() {
  const username = getUsername();
  if (!username) return <Navigate to="/" replace />;
  return <RoomLobby username={username} />;
}

function RoomLobby({ username }) {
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

    // clean up so listeners don't pile up when switching pages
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

  return (
    <>
      <Navbar username={username} />
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 pt-6 pb-12">
        <header className="text-center text-slate-50">
          <h1 className="text-4xl font-black tracking-tight">Choose a room</h1>
          <p className="mt-2 font-semibold text-slate-300">Join your friends or start a new room.</p>
        </header>

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl shadow-black/30 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black text-slate-50">Available rooms</h2>
            <button
              type="button"
              onClick={createRoom}
              className="rounded-2xl bg-violet-600 px-5 py-3 font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-[0.98]"
            >
              Create room
            </button>
          </div>

          {isLoading ? (
            <p className="py-8 text-center font-bold text-violet-400">Loading rooms...</p>
          ) : rooms.length === 0 ? (
              <p className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-8 text-center font-semibold text-slate-300">
              No rooms yet. Create one and invite your friends!
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {rooms.map((room) => (
                <li key={room.code}>
                  <button
                    type="button"
                    onClick={() => joinRoom(room.code)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-800 px-4 py-4 text-left transition hover:border-violet-500 hover:bg-slate-800"
                  >
                    <span>
                      <span className="block text-xl font-black tracking-widest text-slate-50">{room.code}</span>
                      <span className="mt-1 block text-sm font-semibold text-slate-300">Hosted by {room.host}</span>
                    </span>
                    <span className="rounded-full bg-violet-600 px-3 py-1 text-sm font-bold text-white shadow-lg shadow-violet-600/30">
                      {room.playerCount} {room.playerCount === 1 ? "player" : "players"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
