import { useContext } from "react";
import { Link } from "react-router";
import { themeContext } from "../contexts/initialContext";

export default function Navbar({ username }) {
  const { currentTheme, setCurrentTheme } = useContext(themeContext);

  return (
    <nav className="flex items-center justify-between px-4 py-3 sm:px-6">
      <Link
        to={username ? "/lobby" : "/"}
        className="text-3xl font-black tracking-tight text-slate-50 drop-shadow-sm transition hover:-rotate-3 hover:scale-105"
      >
        Dizzy<span className="text-violet-400">🌀</span>
      </Link>
      <div className="flex items-center gap-2">
        {username && (
          <span className="max-w-[50%] truncate rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-sm font-bold text-slate-300 shadow-sm">
            🙂 {username}
          </span>
        )}
        <button
          type="button"
          onClick={() => setCurrentTheme(currentTheme === "dark" ? "light" : "dark")}
          aria-label={`Switch to ${currentTheme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${currentTheme === "dark" ? "light" : "dark"} theme`}
          className="rounded-full border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-bold text-slate-50 shadow-sm transition hover:border-violet-500"
        >
          {currentTheme === "dark" ? "Light theme" : "Dark theme"}
        </button>
      </div>
    </nav>
  );
}
