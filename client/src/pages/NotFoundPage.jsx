import { Link } from "react-router";
import Navbar from "../components/Navbar";

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 pt-16 text-center text-white">
        <div className="text-8xl animate-spin [animation-duration:3s]">😵‍💫</div>
        <h1 className="text-5xl font-black drop-shadow-lg">404</h1>
        <p className="text-lg font-semibold">This page got too dizzy and fell over.</p>
        <Link
          to="/"
          className="rounded-2xl bg-white px-6 py-3 text-lg font-black text-purple-700 shadow-xl transition hover:scale-105 active:scale-95"
        >
          Take me home
        </Link>
      </main>
    </>
  );
}
