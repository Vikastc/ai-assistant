import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chat, resetChat } from "./controllers/chatController.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const uiPath = path.join(projectRoot, "ui");

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(uiPath));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post(["/api/chat", "/chat"], chat);
app.post("/api/chat/reset", resetChat);

app.use((_req, res) => {
  res.sendFile(path.join(uiPath, "index.html"));
});

const PORT = Number(process.env.PORT || 3333);
const server = app.listen(PORT, () => {
  console.log(`Persona chat running at http://localhost:${PORT}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Start with a different PORT value.`);
  } else {
    console.error("Server failed to start:", error.message);
  }
  process.exit(1);
});
