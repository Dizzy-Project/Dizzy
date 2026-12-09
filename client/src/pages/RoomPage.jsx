import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import Navbar from "../components/Navbar";
import SpinWheel from "../components/SpinWheel";
import TurnPanel from "../components/TurnPanel";
import Loading from "../components/Loading";
import ChatBox from "../components/ChatBox";
import { socket } from "../socket/socket";
import useSocketStore from "../stores/useSocketStore";
import { getUsername } from "../helpers/player";
import { showError, showSuccess } from "../helpers/toast";

export default function RoomPage() {
  const { code } = useParams();
  const roomCode = code.toUpperCase();
  const navigate = useNavigate();
  const username = getUsername();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [wheelResult, setWheelResult] = useState(null);
  const [wheelPlayers, setWheelPlayers] = useState([]);
  const [prompt, setPrompt] = useState(null);
  const [joinError, setJoinError] = useState(null);
  const [isConnectionDown, setIsConnectionDown] = useState(false);
  const roomRef = useRef(null);
  const hasJoinedRef = useRef(false);
  const connect = useSocketStore((state) => state.connect);
  const setConnected = useSocketStore((state) => state.setConnected);
  const setSocketId = useSocketStore((state) => state.setSocketId);
  const myId = useSocketStore((state) => state.socketId);

  useEffect(() => {
    if (!username) return;
    function joinRoom() { hasJoinedRef.current = false; socket.emit("room:join", { code: roomCode }); }
    function onConnect() { setIsConnectionDown(false); setConnected(true); setSocketId(socket.id || null); joinRoom(); }
    function onConnectError() { setIsConnectionDown(true); setConnected(false); }
    function onRoomJoined(joinedRoom) {
      if (joinedRoom.code !== roomCode) return;
      hasJoinedRef.current = true; roomRef.current = joinedRoom; setRoom(joinedRoom);
      setMessages(joinedRoom.messages || []); setWheelPlayers(joinedRoom.players || []);
      setPrompt(joinedRoom.currentPrompt ? { username: joinedRoom.players.find((player) => player.id === joinedRoom.currentPlayerId)?.username, choice: joinedRoom.currentChoice, prompt: joinedRoom.currentPrompt } : null);
      if (joinedRoom.status === "spinning" && Number.isInteger(joinedRoom.wheelPrizeIndex)) {
        const selectedPlayer = joinedRoom.players[joinedRoom.wheelPrizeIndex];
        setWheelResult({ prizeIndex: joinedRoom.wheelPrizeIndex, playerId: selectedPlayer?.id, username: selectedPlayer?.username });
      } else setWheelResult(null);
    }
    function onRoomUpdate(updatedRoom) {
      if (updatedRoom.code !== roomCode) return;
      roomRef.current = updatedRoom; setRoom(updatedRoom);
      if (updatedRoom.status !== "spinning") setWheelPlayers(updatedRoom.players || []);
      setPrompt(updatedRoom.currentPrompt ? { username: updatedRoom.players.find((player) => player.id === updatedRoom.currentPlayerId)?.username, choice: updatedRoom.currentChoice, prompt: updatedRoom.currentPrompt } : null);
      if (updatedRoom.status === "waiting") setWheelResult(null);
    }
    function onWheelResult(result) { setWheelPlayers(roomRef.current?.players || []); setWheelResult(result); }
    function onTurnPrompt(turnPrompt) { setPrompt(turnPrompt); }
    function onMessageUpdate(message) { setMessages((prev) => [...prev, message].slice(-100)); }
    function onError({ message }) { showError(message); if (!hasJoinedRef.current) setJoinError(message); }
    socket.on("connect", onConnect); socket.on("connect_error", onConnectError);
    socket.on("room:joined", onRoomJoined); socket.on("room:update", onRoomUpdate);
    socket.on("wheel:result", onWheelResult); socket.on("turn:prompt", onTurnPrompt);
    socket.on("message:update", onMessageUpdate); socket.on("error:message", onError);
    connect(username);
    if (socket.connected) { setConnected(true); setSocketId(socket.id || null); joinRoom(); }
    return () => {
      socket.off("connect", onConnect); socket.off("connect_error", onConnectError);
      socket.off("room:joined", onRoomJoined); socket.off("room:update", onRoomUpdate);
      socket.off("wheel:result", onWheelResult); socket.off("turn:prompt", onTurnPrompt);
      socket.off("message:update", onMessageUpdate); socket.off("error:message", onError);
    };
  }, [roomCode, username, connect, setConnected, setSocketId]);
  const leaveRoom = useCallback(() => socket.emit("room:leave", { code: roomCode }), [roomCode]);
  const sendMessage = useCallback((text) => { const trimmed = text.trim(); if (trimmed) socket.emit("message:new", { code: roomCode, text: trimmed }); }, [roomCode]);
  const spinWheel = useCallback((code = roomCode) => socket.emit("wheel:spin", { code }), [roomCode]);
  const wheelStopped = useCallback((code) => socket.emit("wheel:stopped", { code }), []);
  const chooseTurn = useCallback((choice) => socket.emit("turn:choose", { code: roomCode, choice }), [roomCode]);
  const submitAnswer = useCallback((answer) => socket.emit("turn:answer", { code: roomCode, answer }), [roomCode]);
  const actions = { leaveRoom, sendMessage, spinWheel, wheelStopped, chooseTurn, submitAnswer };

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



