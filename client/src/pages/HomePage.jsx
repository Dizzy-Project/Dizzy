import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import Navbar from "../components/Navbar";
import UsernameForm from "../components/UsernameForm";
import { showError } from "../helpers/toast";

export default function HomePage() {
  const navigate = useNavigate();
  const [name, setName] = useState(localStorage.getItem("username") || "");
  // Set when someone opened a room link without a name: /?room=ABCD
  const [searchParams] = useSearchParams();
  const roomParam = (searchParams.get("room") || "").toUpperCase();
  const roomToJoin = /^[A-Z0-9]{4,5}$/.test(roomParam) ? roomParam : null;

  function handleEnter(event) {
    event.preventDefault();
    const username = name.trim();
    if (!username) {
      showError("Please enter your name first");
      return;
    }

    localStorage.setItem("username", username);
    navigate(roomToJoin ? `/room/${roomToJoin}` : "/lobby");
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto flex min-h-[calc(100dvh-3.75rem)] max-w-sm flex-col justify-center gap-4 px-4 py-4">
        <div className="text-center text-slate-50">
          <div className="mb-1 animate-bounce text-5xl" aria-hidden="true">🎡</div>
          <h1 className="text-4xl font-black tracking-tight">Dizzy</h1>
          <p className="mt-1 text-base font-semibold text-slate-300">
            Spin the wheel. Truth or dare. No escape.
          </p>
        </div>

        <form onSubmit={handleEnter} className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl shadow-black/30">
          {roomToJoin && (
            <p className="rounded-2xl border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-center text-sm font-bold text-violet-300">
              Enter your name to join room <span className="tracking-widest">{roomToJoin}</span>
            </p>
          )}
          <UsernameForm username={name} onChange={setName} />
          <button
            type="submit"
            className="rounded-2xl bg-violet-600 px-5 py-3 text-lg font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-[0.98]"
          >
            {roomToJoin ? `Join room ${roomToJoin}` : "Enter"}
          </button>
        </form>
      </main>
    </>
  );
}
