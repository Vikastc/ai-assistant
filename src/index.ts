import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

// Serve the Vite-built React app for local dev.
// Run `cd ui && npm run build` once, then `npm run dev` to serve it.
const uiDistPath = path.join(projectRoot, "ui", "dist");
app.use(express.static(uiDistPath));
app.use((_req, res) => {
  res.sendFile(path.join(uiDistPath, "index.html"));
});

const PORT = Number(process.env.PORT || 3333);
const server = app.listen(PORT, () => {
  console.log(`Persona chat running at http://localhost:${PORT}`);
  console.log(`  → UI: http://localhost:${PORT}`);
  console.log(`  → API: http://localhost:${PORT}/api/chat`);
  console.log(
    `  → For hot reload: run \`cd ui && npm run dev\` (port 5173, proxies API here)`
  );
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Start with a different PORT value.`
    );
  } else {
    console.error("Server failed to start:", error.message);
  }
  process.exit(1);
});
