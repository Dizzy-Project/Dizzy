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
const allowedOrigins = [
  ...new Set([
    "http://localhost:5173",
    ...(process.env.CLIENT_URL || "")
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean),
  ]),
];

const app = express();
app.use(cors({ origin: allowedOrigins }));

app.get("/", (req, res) => {
  res.json({ message: "Dizzy server is running" });
});

const server = createServer(app);

const io = new Server(server, {
  cors: { origin: allowedOrigins },
});

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`Dizzy server listening on http://localhost:${PORT}`);
});
