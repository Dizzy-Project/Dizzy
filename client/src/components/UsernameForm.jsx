import { MAX_USERNAME_LENGTH } from "../helpers/player";

export default function UsernameForm({ username, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-purple-900">Your name</span>
      <input
        type="text"
        value={username}
        onChange={(e) => onChange(e.target.value)}
        maxLength={MAX_USERNAME_LENGTH}
        placeholder="e.g. dimas"
        autoComplete="off"
        className="w-full rounded-2xl border-2 border-purple-200 bg-purple-50 px-4 py-3 text-lg font-bold text-purple-900 outline-none transition placeholder:text-purple-300 focus:border-fuchsia-400 focus:bg-white"
      />
    </label>
  );
}
