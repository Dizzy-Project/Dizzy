import { useEffect, useRef, useState } from "react";
import ChatMessage from "./ChatMessage";

const MAX_MESSAGE_LENGTH = 200;

export default function ChatBox({ messages, username, onSend }) {
  const [text, setText] = useState("");
  const listRef = useRef(null);

  // Auto-scroll to the newest message
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  }

  return (
    <section className="flex h-96 flex-col rounded-3xl bg-white p-4 shadow-xl lg:h-[32rem]">
      <h2 className="mb-2 text-lg font-black text-purple-900">💬 Chat</h2>

      <ul ref={listRef} className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <li className="m-auto text-center text-sm font-semibold text-purple-300">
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
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Type a message..."
          className="w-full min-w-0 rounded-2xl border-2 border-purple-200 bg-purple-50 px-4 py-2 font-semibold text-purple-900 outline-none transition placeholder:text-purple-300 focus:border-fuchsia-400 focus:bg-white"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="shrink-0 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-orange-400 px-4 py-2 font-black text-white shadow transition hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
        >
          Send
        </button>
      </form>
    </section>
  );
}
