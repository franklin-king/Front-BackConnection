import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createPoolFromEnv } from "./db.js";
import { createTodosRouter } from "./routes/todos.js";

dotenv.config();

const port = Number(process.env.PORT) || 4000;

const app = express();
app.use(express.json());

const corsOrigin = process.env.CORS_ORIGIN;
if (corsOrigin) {
  app.use(cors({ origin: corsOrigin }));
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

let pool;
try {
  pool = createPoolFromEnv();
} catch (e) {
  pool = null;
}

app.use("/api/todos", (req, res, next) => {
  if (!pool) {
    res.status(500).json({ error: "DATABASE_NOT_CONFIGURED" });
    return;
  }
  next();
});
app.use("/api/todos", createTodosRouter({ pool }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webDir = path.resolve(__dirname, "..", "..", "web");

app.use(express.static(webDir));
app.get("*", (req, res) => {
  res.sendFile(path.join(webDir, "index.html"));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

