import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import Navbar from "../components/Navbar";
import UsernameForm from "../components/UsernameForm";
import JoinRoomForm from "../components/JoinRoomForm";
import useLobbySocket from "../hooks/useLobbySocket";
import { getUsername, setUsername } from "../helpers/player";
import { showError } from "../helpers/toast";

export default function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isCreating, actions } = useLobbySocket();

  const [name, setName] = useState(getUsername());
  // ?code=XXXX is set when someone opened a room link without a username
  const [code, setCode] = useState((searchParams.get("code") || "").toUpperCase());

  function saveName() {
    const trimmed = name.trim();
    if (!trimmed) {
      showError("Please enter your name first");
      return null;
    }
    setUsername(trimmed);
    return trimmed;
  }

  function handleCreate() {
    const username = saveName();
    if (username) actions.createRoom(username);
  }

  function handleJoin() {
    const username = saveName();
    if (!username) return;
    if (!code) return showError("Enter a room code to join");
    navigate(`/room/${code}`);
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col gap-6 px-4 pt-6 pb-12">
        <div className="text-center text-white">
          <div className="mb-2 animate-bounce text-7xl">🎡</div>
          <h1 className="text-5xl font-black tracking-tight drop-shadow-lg">Dizzy</h1>
          <p className="mt-2 text-lg font-semibold text-white/90">
            Spin the wheel. Truth or dare. No escape.
          </p>
        </div>

        <div className="flex flex-col gap-5 rounded-3xl bg-white p-6 shadow-2xl">
          <UsernameForm username={name} onChange={setName} />

          <button
            type="button"
            onClick={handleCreate}
            disabled={isCreating}
            className="rounded-2xl bg-gradient-to-r from-fuchsia-500 to-orange-400 px-5 py-4 text-xl font-black text-white shadow-lg transition hover:scale-105 active:scale-95 disabled:opacity-60 disabled:hover:scale-100"
          >
            {isCreating ? "Creating..." : "✨ Create Room"}
          </button>

          <div className="flex items-center gap-3 text-sm font-bold text-purple-300">
            <span className="h-px flex-1 bg-purple-100" />
            or join friends
            <span className="h-px flex-1 bg-purple-100" />
          </div>

          <JoinRoomForm code={code} onChange={setCode} onSubmit={handleJoin} disabled={isCreating} />
        </div>
      </main>
    </>
  );
}
