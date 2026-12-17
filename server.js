const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use(express.static(__dirname));

io.on("connection", (socket) => {
  socket.on("chat-message", (rawPayload) => {
    let text = "";
    let mode = "stage";
    let x = null;
    let y = null;

    if (typeof rawPayload === "string") {
      text = rawPayload.trim().slice(0, 240);
    } else if (rawPayload && typeof rawPayload === "object") {
      text = typeof rawPayload.text === "string" ? rawPayload.text.trim().slice(0, 240) : "";
      mode = rawPayload.mode === "prologue" ? "prologue" : "stage";
      if (typeof rawPayload.x === "number") x = rawPayload.x;
      if (typeof rawPayload.y === "number") y = rawPayload.y;
    }

    if (!text) return;

    io.emit("chat-message", {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      senderId: socket.id.slice(0, 5),
      text,
      mode,
      x,
      y,
      timestamp: Date.now(),
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});