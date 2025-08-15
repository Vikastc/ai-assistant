import "dotenv/config.js";
import express from "express";
import cors from "cors";

import { chat } from "./controllers/chat_controller.js";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  return await chat(req, res);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});
