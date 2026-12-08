import { MAX_USERNAME_LENGTH } from "../helpers/player";

export default function UsernameForm({ username, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-slate-300">Your name</span>
      <input
        type="text"
        value={username}
        onChange={(e) => onChange(e.target.value)}
        maxLength={MAX_USERNAME_LENGTH}
        placeholder="e.g. dimas"
        autoComplete="off"
        className="w-full rounded-2xl border-2 border-slate-700 bg-slate-800 px-4 py-2.5 text-base font-bold text-slate-50 outline-none transition placeholder:text-slate-500 focus:border-violet-500"
      />
    </label>
  );
}
