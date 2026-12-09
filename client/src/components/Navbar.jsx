import { useContext } from "react";
import { Link, useNavigate } from "react-router";
import { themeContext } from "../contexts/initialContext";


export default function Navbar({ username, onLogout }) {
  const { currentTheme, setCurrentTheme } = useContext(themeContext);
  const navigate = useNavigate();
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  function handleLogout() {
    onLogout?.();
    localStorage.clear();
    navigate("/");
  }

  return (
    <nav className="flex items-center justify-between px-4 py-3 sm:px-6">
      <Link
        to={username ? "/lobby" : "/"}
        className="text-3xl font-black tracking-tight text-slate-50 drop-shadow-sm transition hover:-rotate-3 hover:scale-105"
      >
        Dizzy<span className="text-violet-400">🌀</span>
      </Link>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCurrentTheme(nextTheme)}
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
          className="rounded-full border border-slate-700 bg-slate-800 p-2 text-slate-50 shadow-sm transition hover:border-violet-500"
        >
          {currentTheme === "dark" ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <circle cx="12" cy="12" r="4" />
              <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.3 15.4A8.5 8.5 0 0 1 8.6 3.7 8.5 8.5 0 1 0 20.3 15.4Z" />
            </svg>
          )}
        </button>
        {username && (
          <>
            <span className="max-w-[35vw] truncate rounded-full border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-bold text-slate-300 shadow-sm">
              {username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-rose-600 px-3 py-2 text-sm font-black text-white transition hover:bg-rose-500 active:scale-95"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}



