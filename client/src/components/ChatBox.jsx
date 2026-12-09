import { useEffect, useRef, useState } from "react";
import ChatMessage from "./ChatMessage";

const MAX_MESSAGE_LENGTH = 200;

export default function ChatBox({ messages, username, roomCode, onSend, onCopyRoomCode, onLeave }) {
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  }

  return (
    <section className="flex h-96 flex-col rounded-3xl border border-slate-800 bg-slate-900 p-3 shadow-xl shadow-black/30 lg:h-[clamp(30rem,calc(100dvh_-_7rem),40rem)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-black text-slate-50">Chat</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyRoomCode}
            title="Copy room code"
            className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-black tracking-widest text-slate-50 transition hover:border-violet-500 active:scale-95"
          >
            {roomCode}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-black text-white transition hover:bg-rose-500 active:scale-95"
          >
            Leave
          </button>
        </div>
      </div>

      <ul ref={listRef} className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <li className="m-auto text-center text-sm font-semibold text-slate-500">
            No messages yet. Say hi! 👋
          </li>
        )}
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} isMine={message.from === username} />
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Type a message..."
          className="w-full min-w-0 rounded-2xl border-2 border-slate-700 bg-slate-800 px-4 py-2 font-semibold text-slate-50 outline-none transition placeholder:text-slate-500 focus:border-violet-500"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="shrink-0 rounded-2xl bg-violet-600 px-4 py-2 font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
        >
          Send
        </button>
      </form>
    </section>
  );
}

