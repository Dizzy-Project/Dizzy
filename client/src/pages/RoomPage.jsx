import { useCallback, useEffect, useRef } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import Navbar from "../components/Navbar";
import SpinWheel from "../components/SpinWheel";
import TurnPanel from "../components/TurnPanel";
import Loading from "../components/Loading";
import ChatBox from "../components/ChatBox";
import GameBox from "../components/GameBox";
import { socket, connectSocket } from "../socket/socket";
import { useRoomStore } from "../stores/useRoomStore";
import { showError } from "../helpers/toast";

// Builds the prompt card data from a public room (null when there is no prompt yet)
function getPromptFromRoom(room) {
  if (!room.currentPrompt) return null;
  return {
    username: room.players.find((player) => player.id === room.currentPlayerId)?.username,
    choice: room.currentChoice,
    prompt: room.currentPrompt,
  };
}

export default function RoomPage() {
  const { code } = useParams();
  const roomCode = code.toUpperCase();
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "";
  const myId = socket.id;

  // Read the room state from the Zustand store
  const room = useRoomStore((state) => state.room);
  const messages = useRoomStore((state) => state.messages);
  const wheelResult = useRoomStore((state) => state.wheelResult);
  const wheelPlayers = useRoomStore((state) => state.wheelPlayers);
  const prompt = useRoomStore((state) => state.prompt);
  const joinError = useRoomStore((state) => state.joinError);
  const isConnectionDown = useRoomStore((state) => state.isConnectionDown);

  // True once the server has accepted us into this room
  const hasJoinedRef = useRef(false);

  useEffect(() => {
    if (!username) return;

    const store = useRoomStore.getState();

    function joinRoom() {
      hasJoinedRef.current = false;
      socket.emit("room:join", { code: roomCode });
    }

    function onConnect() {
      store.setIsConnectionDown(false);
      // Also runs after a reconnect (new socket id), so we rejoin automatically
      joinRoom();
    }

    function onConnectError() {
      store.setIsConnectionDown(true);
    }

    function onRoomJoined(joinedRoom) {
      if (joinedRoom.code !== roomCode) return;
      hasJoinedRef.current = true;
      store.setRoom(joinedRoom);
      store.setMessages(joinedRoom.messages || []);
      store.setWheelPlayers(joinedRoom.players || []);
      store.setPrompt(getPromptFromRoom(joinedRoom));
      if (joinedRoom.status === "spinning" && Number.isInteger(joinedRoom.wheelPrizeIndex)) {
        const selectedPlayer = joinedRoom.players[joinedRoom.wheelPrizeIndex];
        store.setWheelResult({
          prizeIndex: joinedRoom.wheelPrizeIndex,
          playerId: selectedPlayer?.id,
          username: selectedPlayer?.username,
        });
      } else {
        store.setWheelResult(null);
      }
    }

    function onRoomUpdate(updatedRoom) {
      if (updatedRoom.code !== roomCode) return;
      store.setRoom(updatedRoom);
      if (updatedRoom.status !== "spinning") store.setWheelPlayers(updatedRoom.players || []);
      store.setPrompt(getPromptFromRoom(updatedRoom));
      // Clear the old result between spins. Otherwise SpinWheel re-mounts with the
      // previous turn's result and starts spinning to the wrong player before the
      // new "wheel:result" arrives (the wheel only reads prizeNumber when it starts).
      if (updatedRoom.status !== "spinning") store.setWheelResult(null);
    }

    function onWheelResult(result) {
      // Freeze the players shown on the wheel for this spin
      store.setWheelPlayers(useRoomStore.getState().room?.players || []);
      store.setWheelResult(result);
    }

    function onTurnPrompt(turnPrompt) {
      store.setPrompt(turnPrompt);
    }

    function onMessageUpdate(message) {
      store.addMessage(message);
    }

    function onError({ message }) {
      showError(message);
      // An error before we're in the room means the join failed (not found, name taken...)
      if (!hasJoinedRef.current) store.setJoinError(message);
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

    // clean up so listeners don't pile up when switching pages
    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.off("room:joined", onRoomJoined);
      socket.off("room:update", onRoomUpdate);
      socket.off("wheel:result", onWheelResult);
      socket.off("turn:prompt", onTurnPrompt);
      socket.off("message:update", onMessageUpdate);
      socket.off("error:message", onError);
      // The store is global, so clear it when leaving (or switching) rooms
      store.reset();
    };
  }, [roomCode, username]);

  // ----- emit to the server -----

  const leaveRoom = useCallback(() => {
    socket.emit("room:leave", { code: roomCode });
  }, [roomCode]);

  const sendMessage = useCallback((text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    socket.emit("message:new", { code: roomCode, text: trimmed });
  }, [roomCode]);

  const spinWheel = useCallback((spinCode = roomCode) => {
    socket.emit("wheel:spin", { code: spinCode });
  }, [roomCode]);

  const wheelStopped = useCallback((stoppedCode) => {
    socket.emit("wheel:stopped", { code: stoppedCode });
  }, []);

  const chooseTurn = useCallback((choice) => {
    socket.emit("turn:choose", { code: roomCode, choice });
  }, [roomCode]);

  const submitAnswer = useCallback((answer) => {
    socket.emit("turn:answer", { code: roomCode, answer });
  }, [roomCode]);

  // No name yet: go home to type one, then come straight back to this room
  if (!username) {
    return <Navigate to={`/?room=${roomCode}`} replace />;
  }

  // Join failed: name taken -> home to pick another name; room gone -> lobby
  if (joinError) {
    return <Navigate to={joinError.includes("already taken") ? `/?room=${roomCode}` : "/lobby"} replace />;
  }

  function handleLeave() {
    leaveRoom();

    navigate("/lobby");
  }

  if (!room) {
    return (
      <>
        <Navbar username={username} onLogout={() => leaveRoom()} />
        <Loading text={isConnectionDown ? "Can't reach the server, retrying..." : `Joining room ${roomCode}...`} />
      </>
    );
  }

  // After the wheel stops, the box shows the turn (Truth/Dare, prompt, answer)
  const isTurnStage = room.status === "choosing" || room.status === "prompting" || room.status === "answered";

  return (
    <>
      <Navbar username={username} onLogout={() => leaveRoom()} />
      <main className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pb-3">
        {isConnectionDown && (
          <p className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-2 text-center font-bold text-slate-300">
            Connection lost, reconnecting...
          </p>
        )}

        <div className="grid gap-3 lg:grid-cols-2">
          <GameBox
            title={isTurnStage ? "Truth or Dare" : "The wheel"}
            isSpinning={room.status === "spinning"}
          >
            {isTurnStage ? (
              <TurnPanel
                key={`${room.code}-${room.currentPlayerId}-${room.currentChoice}-${prompt?.prompt || ""}`}
                room={room}
                myId={myId}
                prompt={prompt}
                onChoose={chooseTurn}
                onSubmitAnswer={submitAnswer}
                onNextTurn={spinWheel}
              />
            ) : (
              <SpinWheel
                room={room}
                myId={myId}
                wheelResult={wheelResult}
                wheelPlayers={wheelPlayers}
                onSpin={spinWheel}
                onSpinStopped={wheelStopped}
              />
            )}
          </GameBox>

          <ChatBox
            messages={messages}
            username={username}
            roomCode={room.code}
            onSend={sendMessage}
            onLeave={handleLeave}
          />
        </div>
      </main>
    </>
  );
}
