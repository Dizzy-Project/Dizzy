import { Link } from "react-router";

export default function Navbar({ username }) {
  return (
    <nav className="flex items-center justify-between px-4 py-3 sm:px-6">
      <Link
        to={username ? "/lobby" : "/"}
        className="text-3xl font-black tracking-tight text-slate-50 drop-shadow-sm transition hover:-rotate-3 hover:scale-105"
      >
        Dizzy<span className="text-violet-400">🌀</span>
      </Link>
      {username && (
        <span className="max-w-[50%] truncate rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-sm font-bold text-slate-300 shadow-sm">
          🙂 {username}
        </span>
      )}
    </nav>
  );
}
