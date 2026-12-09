import WheelStylePicker from "./WheelStylePicker";

// The left game box. The header (title + wheel style picker) always stays in place;
// only the body changes between the wheel (SpinWheel) and the turn (TurnPanel).
export default function GameBox({ title, isSpinning, children }) {
  return (
    <section className="flex h-[clamp(30rem,calc(100dvh_-_7rem),40rem)] flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900 p-3 text-center shadow-xl shadow-black/30">
      {/* phone: title left, picker right | wider: title centered, picker top right */}
      <header className="flex items-center justify-between gap-2 sm:grid sm:grid-cols-[1fr_auto_1fr]">
        <span className="hidden sm:block" aria-hidden="true" />
        <h2 className="text-xl font-black text-slate-50">{title}</h2>
        <div className="justify-self-end">
          <WheelStylePicker disabled={isSpinning} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">{children}</div>
    </section>
  );
}
