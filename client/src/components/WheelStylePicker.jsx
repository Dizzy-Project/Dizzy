import { useContext } from "react";
import { wheelStyleContext } from "../contexts/initialContext";

// Dropdown for this player's own wheel look (React Context). Locked while the wheel spins.
export default function WheelStylePicker({ disabled }) {
  const { currentWheelStyle, setCurrentWheelStyle, wheelStyles } = useContext(wheelStyleContext);

  return (
    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
      <span className="sr-only sm:not-sr-only">Style</span>
      <select
        id="wheel-style"
        value={currentWheelStyle}
        onChange={(event) => setCurrentWheelStyle(event.target.value)}
        disabled={disabled}
        title={disabled ? "Wait for the spin to finish" : "Choose how your wheel looks"}
        className="max-w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-bold text-slate-50 outline-none transition focus:border-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {Object.entries(wheelStyles).map(([key, style]) => (
          <option key={key} value={key}>
            {style.label}
          </option>
        ))}
      </select>
    </label>
  );
}
