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
        className="w-full min-w-0 rounded-2xl border-2 border-purple-200 bg-purple-50 px-4 py-3 text-center text-lg font-black tracking-[0.3em] text-purple-900 uppercase outline-none transition placeholder:tracking-[0.3em] placeholder:text-purple-300 focus:border-fuchsia-400 focus:bg-white"
      />
      <button
        type="submit"
        disabled={disabled}
        className="shrink-0 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 text-lg font-black text-white shadow-lg transition hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
      >
        Join
      </button>
    </form>
  );
}
