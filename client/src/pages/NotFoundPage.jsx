import { Link } from "react-router";
import Navbar from "../components/Navbar";

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 pt-16 text-center text-slate-50">
        <div className="text-8xl animate-spin [animation-duration:3s]">😵‍💫</div>
        <h1 className="text-5xl font-black drop-shadow-lg">404</h1>
        <p className="text-lg font-semibold">This page got too dizzy and fell over.</p>
        <Link
          to="/"
          className="rounded-2xl bg-violet-600 px-6 py-3 text-lg font-black text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 active:scale-95"
        >
          Take me home
        </Link>
      </main>
    </>
  );
}
