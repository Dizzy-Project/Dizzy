function formatTime(time) {
  return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatMessage({ message, isMine }) {
  return (
    <li className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
      <span className="mb-0.5 px-2 text-xs font-bold text-purple-400">
        {isMine ? "You" : message.from} · {formatTime(message.time)}
      </span>
      <p
        className={`max-w-[85%] rounded-2xl px-3 py-2 font-semibold break-words whitespace-pre-wrap ${
          isMine
            ? "rounded-br-sm bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white"
            : "rounded-bl-sm bg-purple-100 text-purple-900"
        }`}
      >
        {message.text}
      </p>
    </li>
  );
}
