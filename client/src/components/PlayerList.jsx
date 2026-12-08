export default function PlayerList({ players, hostId, currentPlayerId, myId }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 shadow-xl shadow-black/30">
      <h2 className="mb-3 flex items-center justify-between text-lg font-black text-slate-50">
        Players
        <span className="rounded-full bg-violet-600 px-2 py-0.5 text-sm text-white shadow-lg shadow-violet-600/30">
          {players.length}
        </span>
      </h2>
      <ul className="flex flex-wrap gap-2 lg:flex-col">
        {players.map((player) => (
          <li
            key={player.id}
            className={`flex items-center gap-2 rounded-2xl px-3 py-2 font-bold ${
              player.id === currentPlayerId
                ? "animate-pulse bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                : "border border-slate-700 bg-slate-800 text-slate-300"
            }`}
          >
            {player.id === hostId && <span title="Host">👑</span>}
            <span className="max-w-[10rem] truncate">{player.username}</span>
            {player.id === myId && <span className="text-xs font-semibold text-violet-400">(you)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
