import { useEffect, useState } from "react";

export default function TurnPanel({ room, myId, prompt, onChoose, onSubmitAnswer, onNextTurn }) {
  const [answer, setAnswer] = useState("");
  const selectedPlayer = room.players.find((player) => player.id === room.currentPlayerId);
  const isSelectedPlayer = room.currentPlayerId === myId;
  const choiceLabel = room.currentChoice === "truth" ? "Truth" : "Dare";

  useEffect(() => {
    setAnswer("");
  }, [prompt?.prompt]);

  if (room.status !== "choosing" && room.status !== "prompting" && room.status !== "answered") return null;

  function handleSubmit(event) {
    event.preventDefault();
    if (answer.trim()) onSubmitAnswer(answer.trim());
  }

  return (
    <section className="flex h-[clamp(30rem,calc(100dvh_-_7rem),40rem)] w-full flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900 p-3 text-center shadow-xl shadow-black/30">
      {room.status === "choosing" && isSelectedPlayer ? (
        <>
          <h2 className="text-xl font-black text-slate-50">You were picked!</h2>
          <p className="mt-1 text-sm font-semibold text-slate-300">Choose Truth or Dare to continue.</p>
          <div className="mt-4 grid w-full max-w-lg gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onChoose("truth")}
              className="rounded-2xl border border-cyan-500/50 bg-cyan-500 px-5 py-4 text-lg font-black text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400 active:scale-95"
            >
              Truth
            </button>
            <button
              type="button"
              onClick={() => onChoose("dare")}
              className="rounded-2xl border border-rose-500/50 bg-rose-500 px-5 py-4 text-lg font-black text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-400 active:scale-95"
            >
              Dare
            </button>
          </div>
        </>
      ) : room.status === "choosing" ? (
        <>
          <h2 className="text-xl font-black text-slate-50">{selectedPlayer?.username || "The selected player"} was picked!</h2>
          <p className="mt-1 text-sm font-semibold text-slate-300">Waiting for them to choose Truth or Dare...</p>
        </>
      ) : (
        <>
          <span className={`rounded-full px-4 py-1 text-xs font-black uppercase tracking-[0.2em] ${
            room.currentChoice === "truth"
              ? "border border-cyan-500/50 bg-cyan-500/10 text-cyan-400"
              : "border border-rose-500/50 bg-rose-500/10 text-rose-400"
          }`}>
            {choiceLabel}
          </span>
          <h2 className="mt-3 text-xl font-black text-slate-50">
            {isSelectedPlayer ? "Your turn" : `${selectedPlayer?.username || "The selected player"}'s turn`}
          </h2>

          {prompt?.prompt ? (
            <>
              <p className="mt-4 max-w-2xl text-xl font-bold leading-relaxed text-slate-50">{prompt.prompt}</p>
              {room.status === "prompting" && isSelectedPlayer && (
                <form onSubmit={handleSubmit} className="mt-5 flex w-full max-w-2xl flex-col gap-3">
                  <label htmlFor="turn-answer" className="text-left text-sm font-bold text-slate-300">
                    Type your answer
                  </label>
                  <textarea
                    id="turn-answer"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    maxLength={500}
                    rows={3}
                    autoComplete="off"
                    placeholder="Write your answer here..."
                    className="w-full resize-y rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-left font-semibold text-slate-50 outline-none placeholder:text-slate-500 focus:border-violet-500"
                  />
                  <button
                    type="submit"
                    disabled={!answer.trim()}
                    className="self-center rounded-2xl bg-violet-600 px-8 py-3 font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-violet-600"
                  >
                    Submit
                  </button>
                </form>
              )}
              {room.status === "prompting" && !isSelectedPlayer && (
                <p className="mt-3 text-sm font-semibold text-slate-300">Waiting for {selectedPlayer?.username || "the selected player"} to submit...</p>
              )}
              {room.status === "answered" && (
                <>
                  <div className="mt-5 w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-800 p-4 text-left">
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">{selectedPlayer?.username}'s answer</p>
                    <p className="whitespace-pre-wrap break-words font-semibold text-slate-50">{room.currentAnswer}</p>
                  </div>
                  {isSelectedPlayer ? (
                    <button
                      type="button"
                      onClick={() => onNextTurn(room.code)}
                      className="mt-5 rounded-2xl bg-violet-600 px-8 py-3 text-lg font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95"
                    >
                      Spin next turn
                    </button>
                  ) : (
                    <p className="mt-4 text-sm font-semibold text-slate-300">
                      Waiting for {selectedPlayer?.username || "the selected player"} to spin next...
                    </p>
                  )}
                </>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm font-semibold text-slate-300">Gemini is preparing the prompt...</p>
          )}
        </>
      )}
    </section>
  );
}
