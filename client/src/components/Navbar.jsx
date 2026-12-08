import { Link } from "react-router";

export default function Navbar({ username }) {
  return (
    <nav className="flex items-center justify-between px-4 py-3 sm:px-6">
      <Link
        to="/"
        className="text-3xl font-black tracking-tight text-white drop-shadow-md transition hover:-rotate-3 hover:scale-105"
      >
        Dizzy<span className="text-yellow-300">🌀</span>
      </Link>
      {username && (
        <span className="max-w-[50%] truncate rounded-full bg-white/20 px-3 py-1 text-sm font-bold text-white backdrop-blur">
          🙂 {username}
        </span>
      )}
    </nav>
  );
}
