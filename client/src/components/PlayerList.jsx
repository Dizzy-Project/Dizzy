export default function PlayerList({ players, hostId, currentPlayerId, myId }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-xl">
      <h2 className="mb-3 flex items-center justify-between text-lg font-black text-purple-900">
        Players
        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-sm text-purple-700">
          {players.length}
        </span>
      </h2>
      <ul className="flex flex-wrap gap-2 lg:flex-col">
        {players.map((player) => (
          <li
            key={player.id}
            className={`flex items-center gap-2 rounded-2xl px-3 py-2 font-bold ${
              player.id === currentPlayerId
                ? "animate-pulse bg-yellow-300 text-purple-900"
                : "bg-purple-50 text-purple-800"
            }`}
          >
            {player.id === hostId && <span title="Host">👑</span>}
            <span className="max-w-[10rem] truncate">{player.username}</span>
            {player.id === myId && <span className="text-xs font-semibold text-purple-400">(you)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
