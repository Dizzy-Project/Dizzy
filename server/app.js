if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const cors = require("cors");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const registerSocketHandlers = require("./sockets");

const PORT = process.env.PORT || 3000;

// CLIENT_URL can be a comma-separated list, e.g. "http://localhost:5173,https://dizzy.vercel.app"
const allowedOrigins = new Set([
    "http://localhost:5173",
    ...(process.env.CLIENT_URL || "")
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean),
]);

function allowClientOrigin(origin, callback) {
  const isLocalViteOrigin = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || "");
  callback(null, !origin || allowedOrigins.has(origin) || isLocalViteOrigin);
}

const corsOptions = { origin: allowClientOrigin };

const app = express();
app.use(cors(corsOptions));

app.get("/", (req, res) => {
  res.json({ message: "Dizzy server is running" });
});

const server = createServer(app);

const io = new Server(server, {
  cors: corsOptions,
});

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`Dizzy server listening on http://localhost:${PORT}`);
});
