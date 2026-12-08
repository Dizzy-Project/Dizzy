import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Wheel } from "react-custom-roulette";

const WHEEL_COLORS = ["#7C3AED", "#0891B2", "#BE123C", "#4F46E5", "#0E7490", "#9D174D"];
const WHEEL_TEXT_COLORS = ["#F8FAFC"];
const StableWheel = memo(Wheel);

export default function SpinWheel({
  room,
  myId,
  wheelResult,
  wheelPlayers,
  onSpin,
  onSpinStopped,
}) {
  const [mustSpin, setMustSpin] = useState(false);
  const isHost = room.hostId === myId;
  const isWaiting = room.status === "waiting";
  const dataPlayers = wheelPlayers.length ? wheelPlayers : room.players;
  const data = useMemo(
    () => dataPlayers.length
      ? dataPlayers.map((player) => ({ option: player.username }))
      : [{ option: "Waiting for players" }],
    [dataPlayers]
  );

  useEffect(() => {
    if (wheelResult) setMustSpin(true);
  }, [wheelResult]);

  const handleSpinStopped = useCallback(() => {
    setMustSpin(false);
    if (isHost) onSpinStopped(room.code);
  }, [isHost, onSpinStopped, room.code]);

  const selectedPlayer = room.players.find((player) => player.id === room.currentPlayerId);

  return (
    <section className="flex h-[clamp(30rem,calc(100dvh_-_7rem),40rem)] flex-col items-center justify-center gap-3 rounded-3xl border border-slate-800 bg-slate-900 p-3 text-center shadow-xl shadow-black/30">
      <div className="w-full">
        <h2 className="text-xl font-black text-slate-50">The wheel</h2>
        <p className="mt-1 min-h-6 text-sm font-semibold text-slate-400" aria-live="polite">
          {room.status === "spinning" && "Good luck!"}
          {room.status === "choosing" && selectedPlayer && `${selectedPlayer.username} was picked!`}
          {isWaiting && isHost && room.players.length < 2 && "Invite at least one more player to spin."}
          {isWaiting && !isHost && `Waiting for ${room.players.find((player) => player.id === room.hostId)?.username || "the host"} to spin.`}
        </p>
      </div>

      <div className="relative flex h-[min(80vw,20rem)] w-full justify-center overflow-hidden">
        <div className="absolute left-1/2 top-1/2 origin-center -translate-x-1/2 -translate-y-1/2 scale-[0.8] sm:scale-[0.72]">
          <StableWheel
            mustStartSpinning={mustSpin}
            prizeNumber={wheelResult?.prizeIndex ?? 0}
            data={data}
            onStopSpinning={handleSpinStopped}
            backgroundColors={WHEEL_COLORS}
            textColors={WHEEL_TEXT_COLORS}
            outerBorderColor="#1E293B"
            outerBorderWidth={8}
            innerBorderColor="#020617"
            innerBorderWidth={4}
            radiusLineColor="#020617"
            radiusLineWidth={3}
            fontFamily="Arial"
            fontSize={16}
            fontWeight={700}
            spinDuration={1.2}
            disableInitialAnimation
          />
        </div>
      </div>

      {isHost && (
        <button
          type="button"
          onClick={() => onSpin(room.code)}
          disabled={room.players.length < 2 || !isWaiting}
          className="rounded-2xl bg-violet-600 px-8 py-3 text-lg font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-violet-600"
        >
          {room.status === "spinning" ? "Spinning..." : "Spin the wheel"}
        </button>
      )}
    </section>
  );
}
