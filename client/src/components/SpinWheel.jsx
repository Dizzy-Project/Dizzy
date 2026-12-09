import { memo, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Wheel } from "react-custom-roulette";
import { wheelStyleContext } from "../contexts/initialContext";

const StableWheel = memo(Wheel);

// The library draws names on a 900x900 canvas (radius ~440px) at fontSize * 2 px.
// Each name gets its own font size: as big as the style allows, smaller only if it wouldn't fit.
const CANVAS_RADIUS = 440;
const MIN_FONT_SIZE = 10;
let measureContext = null;

// Real width of a name in canvas pixels, measured the same way the library draws it
function measureName(name, fontWeight, fontSize) {
  if (!measureContext) measureContext = document.createElement("canvas").getContext("2d");
  measureContext.font = `${fontWeight} ${fontSize * 2}px Arial`;
  return measureContext.measureText(name).width;
}

// Returns the text and font size to draw a name with, so it stays inside its slice
function fitName(styleProps, name, sliceCount) {
  const textCenter = (styleProps.textDistance / 100) * CANVAS_RADIUS;
  let available;
  if (styleProps.perpendicularText) {
    // text runs across the slice: limited by the slice width at the text's distance
    available = ((2 * Math.PI * textCenter) / sliceCount) * 0.85;
  } else {
    // text runs from the center outwards: limited by the space to the rim / the inner hole
    const toRim = CANVAS_RADIUS - textCenter - styleProps.outerBorderWidth * 2;
    const toHole = textCenter - (styleProps.innerRadius / 100) * CANVAS_RADIUS - styleProps.innerBorderWidth * 2;
    available = 2 * Math.min(toRim, toHole) * 0.95;
  }
  const width = measureName(name, styleProps.fontWeight, styleProps.fontSize);
  const fitting = Math.floor((styleProps.fontSize * available) / Math.max(width, 1));
  if (fitting >= MIN_FONT_SIZE) {
    return { text: name, fontSize: Math.min(styleProps.fontSize, fitting) };
  }
  // Too long even at the smallest size: cut it short with "…" (the full name still shows in "X was picked!")
  let text = name;
  while (text.length > 1 && measureName(`${text}…`, styleProps.fontWeight, MIN_FONT_SIZE) > available) {
    text = text.slice(0, -1);
  }
  return { text: `${text}…`, fontSize: MIN_FONT_SIZE };
}

export default function SpinWheel({
  room,
  myId,
  wheelResult,
  wheelPlayers,
  onSpin,
  onSpinStopped,
}) {
  const [mustSpin, setMustSpin] = useState(false);
  // Each player picks their own wheel look (React Context); the result still comes from the server
  const { currentWheelStyle, setCurrentWheelStyle, wheelStyles } = useContext(wheelStyleContext);
  const isHost = room.hostId === myId;
  const isWaiting = room.status === "waiting";
  const dataPlayers = wheelPlayers.length ? wheelPlayers : room.players;
  const styleProps = wheelStyles[currentWheelStyle].props;
  const data = useMemo(() => {
    const names = dataPlayers.length ? dataPlayers.map((player) => player.username) : ["Waiting for players"];
    return names.map((name) => {
      const { text, fontSize } = fitName(styleProps, name, names.length);
      return { option: text, style: { fontSize } };
    });
  }, [dataPlayers, styleProps]);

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
        {/* 3 columns: empty | title (centered) | style picker (top right) */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
          <span aria-hidden="true" />
          <h2 className="text-xl font-black text-slate-50">The wheel</h2>
          <label className="flex items-center gap-1.5 justify-self-end text-xs font-bold text-slate-400">
            <span className="sr-only sm:not-sr-only">Style</span>
            <select
              id="wheel-style"
              value={currentWheelStyle}
              onChange={(event) => setCurrentWheelStyle(event.target.value)}
              disabled={room.status === "spinning"}
              title={room.status === "spinning" ? "Wait for the spin to finish" : "Choose how your wheel looks"}
              className="max-w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-bold text-slate-50 outline-none transition focus:border-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {Object.entries(wheelStyles).map(([key, style]) => (
                <option key={key} value={key}>
                  {style.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-1 min-h-6 text-sm font-semibold text-slate-400" aria-live="polite">
          {room.status === "spinning" && "Good luck!"}
          {room.status === "choosing" && selectedPlayer && `${selectedPlayer.username} was picked!`}
          {isWaiting && isHost && room.players.length < 2 && "Invite at least one more player to spin."}
          {isWaiting && !isHost && `Waiting for ${room.players.find((player) => player.id === room.hostId)?.username || "the host"} to spin.`}
        </p>
      </div>

      <div className="relative flex h-[min(80vw,20rem)] w-full justify-center overflow-hidden">
        <div className="dizzy-wheel absolute left-1/2 top-1/2 origin-center -translate-x-1/2 -translate-y-1/2 scale-[0.8] sm:scale-[0.72]">
          <StableWheel
            // New key = brand-new wheel canvas when the style changes. The library only clears
            // part of its canvas before redrawing, so old slices showed through Neon ring's hole.
            key={currentWheelStyle}
            mustStartSpinning={mustSpin}
            prizeNumber={wheelResult?.prizeIndex ?? 0}
            data={data}
            onStopSpinning={handleSpinStopped}
            // colors, borders and text layout of the chosen style
            {...styleProps}
            fontFamily="Arial"
            // multiplier on the library's ~11.35s spin: 0.5 ≈ 5.7s (lower = faster)
            spinDuration={0.5}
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
