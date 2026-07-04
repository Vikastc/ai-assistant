import "dotenv/config";
import cors from "cors";
import express from "express";
import { chat, resetChat } from "./controllers/chatController.js";

/**
 * Core Express app — API routes only.
 * Static file serving is added in index.ts (local dev) and NOT used on Vercel
 * (Vercel serves the Vite build separately via its CDN edge network).
 */
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post(["/api/chat", "/chat"], chat);
app.post("/api/chat/reset", resetChat);

export default app;
