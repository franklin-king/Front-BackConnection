import express from "express";

export function createTodosRouter({ pool }) {
  const router = express.Router();

  router.get("/", async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT id, title, completed, created_at FROM todos ORDER BY id DESC"
      );
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "DB_ERROR" });
    }
  });

  router.post("/", async (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    if (!title) {
      res.status(400).json({ error: "TITLE_REQUIRED" });
      return;
    }

    try {
      const result = await pool.query(
        "INSERT INTO todos (title) VALUES ($1) RETURNING id, title, completed, created_at",
        [title]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: "DB_ERROR" });
    }
  });

  router.patch("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "INVALID_ID" });
      return;
    }

    const completed = req.body?.completed;
    if (typeof completed !== "boolean") {
      res.status(400).json({ error: "COMPLETED_BOOLEAN_REQUIRED" });
      return;
    }

    try {
      const result = await pool.query(
        "UPDATE todos SET completed = $1 WHERE id = $2 RETURNING id, title, completed, created_at",
        [completed, id]
      );
      const todo = result.rows[0];
      if (!todo) {
        res.status(404).json({ error: "NOT_FOUND" });
        return;
      }
      res.json(todo);
    } catch (err) {
      res.status(500).json({ error: "DB_ERROR" });
    }
  });

  router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "INVALID_ID" });
      return;
    }

    try {
      const result = await pool.query("DELETE FROM todos WHERE id = $1", [id]);
      if (result.rowCount === 0) {
        res.status(404).json({ error: "NOT_FOUND" });
        return;
      }
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ error: "DB_ERROR" });
    }
  });

  return router;
}

