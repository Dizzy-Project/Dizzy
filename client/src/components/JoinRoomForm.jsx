export default function JoinRoomForm({ code, onChange, onSubmit, disabled }) {
  function handleSubmit(e) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={code}
        onChange={(e) => onChange(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
        maxLength={5}
        placeholder="CODE"
        autoComplete="off"
        className="w-full min-w-0 rounded-2xl border-2 border-slate-700 bg-slate-800 px-4 py-3 text-center text-lg font-black tracking-[0.3em] text-slate-50 uppercase outline-none transition placeholder:tracking-[0.3em] placeholder:text-slate-500 focus:border-violet-500"
      />
      <button
        type="submit"
        disabled={disabled}
        className="shrink-0 rounded-2xl bg-violet-600 px-5 py-3 text-lg font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95 disabled:opacity-50"
      >
        Join
      </button>
    </form>
  );
}
