function formatTime(time) {
  return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatMessage({ message, isMine }) {
  return (
    <li className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
      <span className="mb-0.5 px-2 text-xs font-bold text-slate-500">
        {isMine ? "You" : message.from} · {formatTime(message.time)}
      </span>
      <p
        className={`max-w-[85%] rounded-2xl px-3 py-2 font-semibold break-words whitespace-pre-wrap ${
          isMine
            ? "rounded-br-sm bg-violet-600 text-white shadow-lg shadow-violet-600/30"
            : "rounded-bl-sm border border-slate-700 bg-slate-800 text-slate-300"
        }`}
      >
        {message.text}
      </p>
    </li>
  );
}
