import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { wheelStyleContext } from "../contexts/initialContext";

const VIEW_SIZE = 400;
const CENTER = VIEW_SIZE / 2;
const RADIUS = 184;
const SPIN_DURATION = 5600;
const SPIN_TURNS = 5;
const EMPTY_PLAYERS = Object.freeze([]);

function normalizeDegrees(degrees) {
  return ((degrees % 360) + 360) % 360;
}

function pointOnCircle(angle, radius) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
}

function segmentPath(index, count) {
  const step = 360 / count;
  const start = pointOnCircle(-90 + index * step, RADIUS);
  const end = pointOnCircle(-90 + (index + 1) * step, RADIUS);

  return `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${step > 180 ? 1 : 0} 1 ${end.x} ${end.y} Z`;
}

export default function SpinWheel({ room, myId, wheelResult, wheelPlayers, onSpin, onSpinStopped }) {
  const { currentWheelStyle, wheelStyles } = useContext(wheelStyleContext);
  const style = wheelStyles?.[currentWheelStyle] ?? wheelStyles.dark;
  const styleProps = style.props;
  const roomPlayers = Array.isArray(room.players) ? room.players : EMPTY_PLAYERS;
  const players = Array.isArray(wheelPlayers) && wheelPlayers.length ? wheelPlayers : roomPlayers;
  const labels = useMemo(
    () => players.length ? players.map((player) => player.username || "Player") : ["Waiting for players"],
    [players],
  );
  const sliceAngle = 360 / labels.length;
  const isHost = room.hostId === myId;
  const isWaiting = room.status === "waiting";
  const rotationRef = useRef(0);
  const [rotation, setRotation] = useState(0);

  const segments = useMemo(() => labels.map((label, index) => {
    const midpoint = -90 + (index + 0.5) * sliceAngle;
    const position = pointOnCircle(midpoint, styleProps.textDistance / 100 * RADIUS);
    let textRotation = midpoint + 90;
    if (normalizeDegrees(textRotation) > 90 && normalizeDegrees(textRotation) < 270) {
      textRotation += 180;
    }
    const fontSize = Math.max(9, Math.min(17, (styleProps.fontSize || 26) * 0.62));
    const maxTextWidth = Math.max(30, (2 * Math.PI * styleProps.textDistance / 100 * RADIUS / labels.length) * 0.76);
    const textLength = label.length * fontSize * 0.58 > maxTextWidth ? maxTextWidth : undefined;

    return {
      label,
      index,
      midpoint,
      position,
      textRotation,
      fontSize,
      textLength,
      color: styleProps.backgroundColors[index % styleProps.backgroundColors.length],
      textColor: styleProps.textColors[index % styleProps.textColors.length],
    };
  }), [labels, sliceAngle, styleProps]);

  useEffect(() => {
    if (!wheelResult || !segments.length) return undefined;

    const selectedIndex = Math.max(0, Math.min(segments.length - 1, Number.isInteger(wheelResult.prizeIndex) ? wheelResult.prizeIndex : 0));
    const targetOrientation = normalizeDegrees(360 - (selectedIndex + 0.5) * sliceAngle);
    const currentOrientation = normalizeDegrees(rotationRef.current);
    const extraRotation = normalizeDegrees(targetOrientation - currentOrientation);
    const nextRotation = rotationRef.current + SPIN_TURNS * 360 + extraRotation;
    rotationRef.current = nextRotation;

    const frame = window.requestAnimationFrame(() => setRotation(nextRotation));
    const timer = window.setTimeout(() => {
      if (isHost) onSpinStopped(room.code);
    }, SPIN_DURATION + 120);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [isHost, onSpinStopped, room.code, segments.length, sliceAngle, wheelResult]);

  const handleSpin = useCallback(() => onSpin(room.code), [onSpin, room.code]);
  const selectedPlayer = players.find((player) => player.id === room.currentPlayerId);
  const innerRadius = Math.max(0, (styleProps.innerRadius / 100) * RADIUS);
  const borderWidth = Math.max(1, (styleProps.outerBorderWidth || 6) * VIEW_SIZE / 900);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <p className="min-h-6 w-full text-center text-sm font-semibold text-slate-400" aria-live="polite">
        {room.status === "spinning" && "Good luck!"}
        {room.status === "choosing" && selectedPlayer && `${selectedPlayer.username} was picked!`}
        {isWaiting && isHost && players.length < 2 && "Invite at least one more player to spin."}
        {isWaiting && !isHost && `Waiting for ${players.find((player) => player.id === room.hostId)?.username || "the host"} to spin.`}
      </p>

      <div className="relative flex h-[min(80vw,20rem)] w-full items-center justify-center overflow-hidden">
        <div className="relative h-full aspect-square max-w-full">
          <div
            className="absolute left-1/2 top-0 z-10 h-0 w-0 -translate-x-1/2 border-x-[11px] border-t-[24px] border-x-transparent border-t-rose-500 drop-shadow-md"
            aria-hidden="true"
          />
          <svg
            viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
            className="h-full w-full overflow-visible"
            role="img"
            aria-label={`Spin wheel with ${players.length} ${players.length === 1 ? "player" : "players"}`}
          >
            <g
              style={{
                transform: `rotate(${rotation}deg)`,
                transformBox: "view-box",
                transformOrigin: "center",
              }}
              className="transition-transform duration-[5600ms] [transition-timing-function:cubic-bezier(0.15,0.85,0.25,1)]"
            >
              {segments.length === 1 ? (
                <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={segments[0].color} />
              ) : (
                segments.map((segment) => (
                  <path
                    key={segment.index}
                    d={segmentPath(segment.index, segments.length)}
                    fill={segment.color}
                    stroke={styleProps.radiusLineColor}
                    strokeWidth={Math.max(1, (styleProps.radiusLineWidth || 2) * VIEW_SIZE / 900)}
                  />
                ))
              )}

              {segments.map((segment) => (
                <text
                  key={`label-${segment.index}`}
                  x={segment.position.x}
                  y={segment.position.y}
                  fill={segment.textColor}
                  fontFamily="Arial, sans-serif"
                  fontSize={segment.fontSize}
                  fontWeight={styleProps.fontWeight || 700}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${segment.textRotation} ${segment.position.x} ${segment.position.y})`}
                  textLength={segment.textLength}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {segment.label}
                </text>
              ))}

              <circle
                cx={CENTER}
                cy={CENTER}
                r={Math.max(8, innerRadius)}
                fill={styleProps.innerBorderColor}
                stroke={styleProps.innerBorderColor}
                strokeWidth={Math.max(1, (styleProps.innerBorderWidth || 2) * VIEW_SIZE / 900)}
              />
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                stroke={styleProps.outerBorderColor}
                strokeWidth={borderWidth}
              />
            </g>
          </svg>
        </div>
      </div>

      {isHost && (
        <button
          type="button"
          onClick={handleSpin}
          disabled={players.length < 2 || !isWaiting}
          className="rounded-2xl bg-violet-600 px-8 py-3 text-lg font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-violet-600"
        >
          {room.status === "spinning" ? "Spinning..." : "Spin the wheel"}
        </button>
      )}
    </div>
  );
}
