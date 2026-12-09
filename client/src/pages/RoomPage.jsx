import { Navigate, useNavigate, useParams } from "react-router";
import Navbar from "../components/Navbar";
import SpinWheel from "../components/SpinWheel";
import TurnPanel from "../components/TurnPanel";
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

  const {
    room,
    messages,
    wheelResult,
    wheelPlayers,
    prompt,
    joinError,
    isConnectionDown,
    myId,
    actions,
  } = useRoomSocket(roomCode, username);

  if (!username || joinError) {
    return <Navigate to="/" replace />;
  }

  function handleLeave() {
    actions.leaveRoom();

    navigate("/lobby");
  }

  if (!room) {
    return (
      <>
        <Navbar username={username} onLogout={() => actions.leaveRoom()} />
        <Loading text={isConnectionDown ? "Can't reach the server, retrying..." : `Joining room ${roomCode}...`} />
      </>
    );
  }

  async function handleCopyRoomCode() {
    try {
      await navigator.clipboard.writeText(room.code);
      showSuccess("Room code copied!");
    } catch {
      showError("Couldn't copy the room code");
    }
  }

  return (
    <>
      <Navbar username={username} onLogout={() => actions.leaveRoom()} />
      <main className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pb-3">
        {isConnectionDown && (
          <p className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-2 text-center font-bold text-slate-300">
            Connection lost, reconnecting...
          </p>
        )}

        <div className="grid gap-3 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            {room.status === "choosing" || room.status === "prompting" || room.status === "answered" ? (
              <TurnPanel
                room={room}
                myId={myId}
                prompt={prompt}
                onChoose={actions.chooseTurn}
                onSubmitAnswer={actions.submitAnswer}
                onNextTurn={actions.spinWheel}
              />
            ) : (
              <SpinWheel
                room={room}
                myId={myId}
                wheelResult={wheelResult}
                wheelPlayers={wheelPlayers}
                onSpin={actions.spinWheel}
                onSpinStopped={actions.wheelStopped}
              />
            )}
          </div>

          <ChatBox
            messages={messages}
            username={username}
            roomCode={room.code}
            onSend={actions.sendMessage}
            onCopyRoomCode={handleCopyRoomCode}
            onLeave={handleLeave}
          />
        </div>
      </main>
    </>
  );
}



