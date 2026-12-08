export default function Loading({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-slate-50">
      <div className="text-6xl animate-spin">🌀</div>
      <p className="text-lg font-bold drop-shadow">{text}</p>
    </div>
  );
}
