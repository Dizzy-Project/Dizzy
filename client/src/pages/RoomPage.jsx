import { Navigate, useNavigate, useParams } from "react-router";
import Navbar from "../components/Navbar";
import PlayerList from "../components/PlayerList";
import Loading from "../components/Loading";
import ChatBox from "../components/ChatBox";
import useRoomSocket from "../hooks/useRoomSocket";
import { getUsername } from "../helpers/player";
import { showError, showSuccess } from "../helpers/toast";

export default function RoomPage() {
  const { code } = useParams();
  const roomCode = code.toUpperCase();
  const navigate = useNavigate();
  const username = getUsername();

  const { room, messages, joinError, isConnectionDown, myId, actions } = useRoomSocket(roomCode, username);

  // No name yet, or the join failed: go home with the code prefilled
  if (!username || joinError) {
    return <Navigate to={`/?code=${roomCode}`} replace />;
  }

  if (!room) {
    return (
      <>
        <Navbar username={username} />
        <Loading text={isConnectionDown ? "Can't reach the server, retrying..." : `Joining room ${roomCode}...`} />
      </>
    );
  }

  function handleLeave() {
    actions.leaveRoom();
    navigate("/");
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/room/${room.code}`);
      showSuccess("Room link copied!");
    } catch {
      showError("Couldn't copy, share the code instead");
    }
  }

  return (
    <>
      <Navbar username={username} />
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white/20 p-3 backdrop-blur">
          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy room link"
            className="rounded-2xl bg-white px-4 py-2 text-left shadow-lg transition hover:scale-105 active:scale-95"
          >
            <span className="block text-xs font-bold text-purple-400">ROOM CODE · tap to copy</span>
            <span className="text-2xl font-black tracking-[0.3em] text-purple-900">{room.code}</span>
          </button>
          <button
            type="button"
            onClick={handleLeave}
            className="rounded-2xl bg-rose-500 px-4 py-3 font-black text-white shadow-lg transition hover:scale-105 active:scale-95"
          >
            Leave
          </button>
        </div>

        {isConnectionDown && (
          <p className="rounded-2xl bg-yellow-300 px-4 py-2 text-center font-bold text-purple-900">
            Connection lost, reconnecting...
          </p>
        )}

        <div className="grid gap-4 lg:grid-cols-[16rem_1fr_20rem]">
          <PlayerList
            players={room.players}
            hostId={room.hostId}
            currentPlayerId={room.currentPlayerId}
            myId={myId}
          />

          {/* Spin wheel + turn panel come in the wheel step */}
          <section className="flex min-h-64 items-center justify-center rounded-3xl border-4 border-dashed border-white/40 p-6 text-center font-bold text-white/80">
            🎡 The wheel goes here
          </section>

          <ChatBox messages={messages} username={username} onSend={actions.sendMessage} />
        </div>
      </main>
    </>
  );
}
