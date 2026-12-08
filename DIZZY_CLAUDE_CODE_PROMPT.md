# Project Dizzy: Build Prompt for Claude Code (Draft 3)

You are helping two students build **Dizzy**, a real-time multiplayer truth-or-dare web app. It is a group project for the Hacktiv8 FSJS Bootcamp (Phase 2). Read this whole prompt before writing any code. When something is unclear, ask before guessing.

---

## 0. Starting point (read first)

- **We already initialized both projects ourselves:** `/server` (Express + Socket.io) and `/client` (Vite + React).
- **Do not re-scaffold, re-create or reconfigure them.** First read both `package.json` files, `vite.config.js` and the existing folder structure, then build on top of them.
- If a package listed in section 3 is missing, **tell us the exact `npm install` command and wait.** Don't silently change versions or swap libraries.
- Work **one step at a time** (section 8) and stop after each step so we can review, test and commit.

---

## 1. What Dizzy is

1. A player opens the site and types a **username**. There is no login, no register and no password.
2. They **create a room** (and get a short room code to share) or **join a room** by entering a code.
3. Inside the room, everyone sees a **player list**, a **spinning wheel** with all players' names, and a **chat box**.
4. The host presses **Spin**. **The server picks the player**, and every player sees the wheel spin and stop on the **same** person.
5. The chosen player picks **Truth** or **Dare**.
6. The server asks **Gemini (Flash-Lite)** for a fresh truth question or dare. It appears for everyone in the room.
7. The chosen player finishes and presses **Done**. The host spins again.
8. Chat stays live the whole time.

### Keep it simple

This project is **much simpler than our previous projects (Napo)**, especially on the server:

- **No database.** No Sequelize, Postgres, migrations or seeders.
- **No authentication.** No bcrypt, JWT, or login and register pages.
- **No REST API and no API documentation.** All game communication goes through **Socket.io**. Only keep a basic `GET /` health check route.
- All room and player state lives **in server memory** (a plain object or `Map`). Losing it when the server restarts is fine.

---

## 2. Bootcamp requirements

| Requirement | How Dizzy meets it |
|---|---|
| Theme: multiplayer game or real-time app | Real-time truth-or-dare rooms |
| GitHub workflow (branch, commit, merge) | Section 9 |
| Real-time communication + state management | Socket.io + React state (React Context is added **later by us**, see 5.2) |
| Client–server architecture | React client + Express/Socket.io server |
| Client: Vite + React, SPA, real-time, components, router, state management & React Context | Section 5 |
| Server (optional): REST API + docs | **Skipped on purpose.** The server is socket-only. |
| Main feature, confirmed with the instructor | Synced spin wheel + truth/dare turn + live room chat |
| Deploy client (required), server (optional) | Section 7. Client on Vercel; server stays on localhost for now. |
| AI as a supporting feature | Gemini Flash-Lite generates the truth and dare prompts |

---

## 3. Tech stack

### Server (`/server`)
- Node.js, **CommonJS** (`require` / `module.exports`)
- `express`, `socket.io`, `cors`, `dotenv`, `@google/genai`
- Dev: **no nodemon**. Use Node's built-in watch mode: `"dev": "node --watch app.js"` in `package.json` scripts (and `"start": "node app.js"`)

### Client (`/client`)
- Vite + React, React Router (`BrowserRouter`, `Routes`, `Route` from `"react-router"`)
- `socket.io-client`
- **`react-custom-roulette`** for the spin wheel (see 5.4)
- Tailwind CSS (use whatever Tailwind setup we already installed; check `package.json` / `index.css`)
- `toastify-js` or `sweetalert2` for error popups (use whichever is installed)

### Follow our Socket.io template's patterns (`education-react-socket`)
- **Server:** `createServer(app)` from `node:http`, then `new Server(server, { cors: { origin: [...] } })`, then `server.listen(PORT)`. Don't use `app.listen`.
- **Server:** read the username from `socket.handshake.auth.username`.
- **Server:** use `io.emit` / `socket.broadcast.emit`, plus **`socket.join(code)` and `io.to(code).emit(...)` for rooms**. Rooms aren't in the template, but Dizzy needs them.
- **Event names:** `entity:action` style (e.g. `message:new` / `message:update`).
- **Client:** one socket instance in `src/socket/socket.js`, created with `io(SERVER_URL, { autoConnect: false })`.
- **Client:** before connecting, set `socket.auth = { username }`, then call `socket.connect()`.
- **Client:** register listeners in `useEffect`, and **always** remove them in the cleanup (`socket.off("event")`).
- **Client:** the username is stored in `localStorage`, the same as the template's LoginPage.

---

## 4. Server design

### 4.1 Folder structure

```
server/
  app.js              # express + http server + socket.io (template style)
  sockets/index.js    # registers all socket event handlers
  store/rooms.js      # in-memory room store + helpers
  helpers/gemini.js   # Gemini client + prompt builder + fallback list
  .env.example
```

Read `dotenv` only when `NODE_ENV !== 'production'`. Allowed CORS origins come from `process.env.CLIENT_URL` (plus `http://localhost:5173`).

### 4.2 In-memory store (`store/rooms.js`)

```js
// rooms: Map<code, Room>
Room = {
  code: "ABCD",           // 4–5 char uppercase, unique
  hostId: "<socket.id>",
  players: [{ id: "<socket.id>", username: "dimas" }],
  status: "waiting" | "spinning" | "choosing" | "prompting",
  currentPlayerId: null,
  currentChoice: null,    // "truth" | "dare"
  currentPrompt: null,
  recentPrompts: [],      // last ~10, sent to the AI to avoid repeats
  messages: []            // last ~50 chat messages
}
```

Helpers: `createRoom`, `getRoom`, `addPlayer`, `removePlayer`, `pickRandomIndex`, `addMessage`, `deleteRoomIfEmpty`, `toPublicRoom` (strips anything the client doesn't need).

### 4.3 Socket events

| Direction | Event | Payload | Server behaviour |
|---|---|---|---|
| C → S | `room:create` | — | create room, `socket.join(code)`, set host, emit `room:joined` to this socket |
| C → S | `room:join` | `{ code }` | validate the room exists and the username isn't taken in it, `socket.join`, emit `room:joined`, then `io.to(code).emit("room:update")` |
| C → S | `room:leave` | `{ code }` | `socket.leave`, remove player, reassign host if needed, emit `room:update` |
| C → S | `message:new` | `{ code, text }` | trim, limit to ~200 chars, store, `io.to(code).emit("message:update", { from, text, time })` |
| C → S | `wheel:spin` | `{ code }` | **host only**, needs ≥ 2 players and `status === "waiting"`. Server picks a random index, sets `status: "spinning"`, emits `wheel:result` |
| C → S | `wheel:stopped` | `{ code }` | sent by the host's client when its animation ends. Server sets `status: "choosing"`, emits `room:update` (ignore duplicates) |
| C → S | `turn:choose` | `{ code, choice }` | **chosen player only**. Status becomes `"prompting"`. Call Gemini, then `io.to(code).emit("turn:prompt", { username, choice, prompt })` |
| C → S | `turn:done` | `{ code }` | chosen player or host. Reset to `"waiting"`, emit `room:update` |
| S → C | `room:joined` | public room | client navigates or initializes the room page |
| S → C | `room:update` | public room | client replaces its room state |
| S → C | `message:update` | `{ from, text, time }` | append to chat |
| S → C | `wheel:result` | `{ prizeIndex, playerId, username }` | **every** client spins the wheel to `prizeIndex` |
| S → C | `turn:prompt` | `{ username, choice, prompt }` | show the prompt card |
| S → C | `error:message` | `{ message }` | client shows a toast |

Rules:
- **The server is the only source of truth** for who gets picked and what the room status is. The client never decides.
- Validate every event (does the room exist, is this socket in the room, is it the right player or host). Reply with `error:message` instead of crashing.
- On `disconnect`: remove the player from their room, reassign the host to the next player, delete empty rooms, emit `room:update`. If the chosen player leaves mid-turn, reset to `"waiting"`.
- Wrap handlers in `try/catch` so one bad event can't crash the server.

### 4.4 AI: Gemini Flash-Lite (`helpers/gemini.js`)

- SDK: `@google/genai` (`const { GoogleGenAI } = require("@google/genai")`).
- Model: **`gemini-3.5-flash-lite`**, read from `process.env.GEMINI_MODEL` so we can change it without code edits.
- Call `ai.models.generateContent({ model, contents })` and read `response.text`.
- **Do not set `temperature`, `top_p` or `top_k`.** These are deprecated on the newer Gemini models.
- The API key comes from `process.env.GEMINI_API_KEY` and **stays on the server only**.
- The prompt asks for **exactly one** short (max ~25 words), fun, **safe for a group of friends** truth question or dare that can be done on the spot or online. No dangerous, illegal, sexual, or humiliating content, and nothing involving money or personal data. The model returns plain text only, with no quotes or labels. Include the player's username for flavor and `recentPrompts` so it doesn't repeat itself.
- **Fallback:** if the call fails or takes longer than ~8 s, return a random prompt from a hard-coded list (about 15 truths and 15 dares) so the game never gets stuck.
- Optional, only if time allows: a room "vibe" setting (Chill / Spicy / Chaos) passed into the prompt.

---

## 5. Client design

### 5.1 Pages (React Router)

| Route | Page | Content |
|---|---|---|
| `/` | `HomePage` | Dizzy logo/title, username input, **Create Room** button, room-code input + **Join Room** button |
| `/room/:code` | `RoomPage` | player list (host marked 👑), the wheel, turn panel, prompt card, chat box, Leave button |
| `*` | `NotFoundPage` | simple 404 with a link home |

- Save the username to `localStorage` on Home, the same as the template.
- If someone opens `/room/:code` with no username in `localStorage`, redirect to `/` and keep the code prefilled so they can type a name and join.

### 5.2 State (no React Context yet)

- **Do not create React Context yet.** We will add it ourselves tomorrow.
- For now, use `useState` (or `useReducer`) inside `RoomPage` and pass data down with props, the same as the template's ChatPage.
- Make it easy for us to move later:
  - Keep the socket in `src/socket/socket.js` (single instance).
  - Put room socket logic in **one custom hook**, `src/hooks/useRoomSocket.js`, that returns `{ room, messages, wheelResult, prompt, actions }`. Components should not call `socket.on` directly.
  - Read and write the username through tiny helpers in `src/helpers/player.js` (`getUsername`, `setUsername`).

### 5.3 Components

`Navbar`, `UsernameForm`, `JoinRoomForm`, `PlayerList`, `SpinWheel`, `TurnPanel`, `PromptCard`, `ChatBox`, `ChatMessage`, `Loading`

- **`TurnPanel`**:
  - The host sees **Spin** (disabled if fewer than 2 players, or while spinning).
  - The chosen player sees **Truth** / **Dare**, then **Done**.
  - Everyone else sees "Waiting for *username*…".
- **`ChatBox`**: auto-scroll to the newest message, send on Enter, don't send empty messages, and label your own messages "You" (like the template).
- Show `error:message` events as toasts.

### 5.4 Spin wheel: `react-custom-roulette`

A free npm React component, not an external API. It fits Dizzy because **we tell it which slice to land on**, so the server can choose and every client shows the same result.

```jsx
import { Wheel } from "react-custom-roulette";

<Wheel
  mustStartSpinning={mustSpin}
  prizeNumber={prizeIndex}            // from wheel:result
  data={players.map(p => ({ option: p.username }))}
  onStopSpinning={handleStop}         // host emits wheel:stopped
/>
```

- On `wheel:result`: set `prizeIndex`, then `mustSpin = true`. In `onStopSpinning`: set `mustSpin = false`. **Only the host** emits `wheel:stopped`.
- The `data` array must have at least 1 item. Show a placeholder slice like "Waiting for players…" when the room is empty.
- **Freeze the player list used by the wheel while it spins**, so a player joining or leaving mid-spin doesn't change the slices.
- If `npm install` fails with a React 19 peer-dependency error, tell us. We'll install with `--legacy-peer-deps` or fall back to a simple CSS-rotation wheel.

### 5.5 Look and feel

Playful and colorful (the name is **Dizzy**): bright gradients, rounded cards, bold fonts, a little bounce. **Mobile-first**, because friends will join from their phones. Tailwind only.

---

## 6. Environment variables

`server/.env.example`
```
PORT=3000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

`client/.env.example`
```
VITE_SERVER_URL=http://localhost:3000
```

- `src/socket/socket.js` uses `import.meta.env.VITE_SERVER_URL`, not a hard-coded URL.
- **Never hard-code secrets** in any committed file. Make sure `.env` is in both `.gitignore` files.

---

## 7. Deployment (last step)

- **Client → Vercel (required).** Add `client/vercel.json` with the SPA rewrite so `/room/:code` works on refresh:
  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```
  Set `VITE_SERVER_URL` in the Vercel project's environment variables.
- **Server → stays on localhost for now.** Do **not** set up server deployment (no PM2, no EC2, no Docker). Run it locally with `node --watch app.js` (`npm run dev`) on `http://localhost:3000`.
- Keep the server **ready to deploy later** without code changes: the port comes from `process.env.PORT`, allowed CORS origins come from `process.env.CLIENT_URL` (comma-separated so we can list `http://localhost:5173` and the Vercel URL), and the client only knows the server through `VITE_SERVER_URL`.
- Note for us: while the server is on localhost, the deployed Vercel site can't reach it, so multiplayer only works when running locally. A deployed (https) client will also need an https server URL later.

---

## 8. Build order (stop after each step)

1. **Read the existing setup** in `/server` and `/client` and report what's installed and what's missing.
2. **Server base:** template-style `app.js` (http server + Socket.io + CORS + health route), `store/rooms.js`, `room:create` / `room:join` / `room:leave` / `disconnect`.
3. **Client base:** `socket.js`, routes, HomePage (username + create/join), RoomPage with the player list updating live.
4. **Chat:** `message:new` → `message:update`, plus the ChatBox.
5. **Spin wheel:** `wheel:spin` → `wheel:result` → synced animation → `wheel:stopped`.
6. **Truth or Dare + AI:** `turn:choose` → Gemini → `turn:prompt` → PromptCard → `turn:done`, with fallback prompts.
7. **Polish:** mobile layout, toasts, loading states, host reassignment, edge cases (joining mid-spin, the chosen player leaving, duplicate usernames).
8. **Deploy the client to Vercel** (section 7). The server stays local.

After each step, suggest a **branch name** and **commit message(s)**.

---

## 9. Git workflow (required by the bootcamp)

- The repo is in our **GitHub Organization**, with the Phase 2 instructors invited.
- **Never commit or push to `main`.** One branch per feature, e.g. `feat/server-socket-setup`, `feat/room-join`, `feat/chat`, `feat/spin-wheel`, `feat/ai-prompt`, `chore/deploy`.
- `main` only receives code through **pull requests**. Don't merge anything yourself.
- Small, clear commits (`feat: add wheel:spin event`). Both of us need regular commits, because the instructor checks contributions.

---

## 10. Out of scope (don't build these)

- Database, ORM, migrations, seeders
- Login, register, JWT, password hashing
- REST endpoints (beyond `GET /`) and API documentation
- React Context (we add it ourselves later)
- Image upload, CMS/admin pages, payments, or anything from Napo
