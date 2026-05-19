const express = require("express");
const router = express.Router();
const db = require("../db/database");
const { validateCreate, validateUpdate } = require("../middleware/validation");

function formatTask(row) {
  return {
    ...row,
    completed: row.completed === 1,
  };
}

router.get("/", (req, res) => {
  const { completed, priority, overdue, sort, order, page, limit } = req.query;

  const conditions = [];
  const params = [];

  if (completed !== undefined) {
    if (completed !== "true" && completed !== "false") {
      return res
        .status(400)
        .json({ error: "Validation error", message: "'completed' must be 'true' or 'false'" });
    }
    conditions.push("completed = ?");
    params.push(completed === "true" ? 1 : 0);
  }

  if (priority !== undefined) {
    const valid = ["low", "medium", "high"];
    if (!valid.includes(priority)) {
      return res.status(400).json({
        error: "Validation error",
        message: `'priority' must be one of: ${valid.join(", ")}`,
      });
    }
    conditions.push("priority = ?");
    params.push(priority);
  }

  if (overdue === "true") {
    conditions.push("due_date IS NOT NULL AND due_date < datetime('now')");
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const SORT_COLUMNS = {
    priority: `CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END`,
    due_date: "due_date",
    created_at: "created_at",
    title: "title",
  };
  const sortColumn = SORT_COLUMNS[sort] || "created_at";
  const sortOrder = order === "desc" ? "DESC" : "ASC";

  const pageNum = Math.max(1, parseInt(page) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const offset = (pageNum - 1) * pageSize;

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM tasks ${whereClause}`)
    .get(...params);

  const rows = db
    .prepare(
      `SELECT * FROM tasks
       ${whereClause}
       ORDER BY ${sortColumn} ${sortOrder}
       LIMIT ? OFFSET ?`
    )
    .all(...params, pageSize, offset);

  const total = countRow.total;
  const totalPages = Math.ceil(total / pageSize);

  res.json({
    data: rows.map(formatTask),
    pagination: {
      total,
      page: pageNum,
      limit: pageSize,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

router.get("/:id", (req, res) => {
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);

  if (!task) {
    return res.status(404).json({ error: "Not found", message: `Task ${req.params.id} does not exist` });
  }

  res.json(formatTask(task));
});

router.post("/", (req, res) => {
  const errors = validateCreate(req.body);
  if (errors) {
    return res.status(400).json({ error: "Validation error", messages: errors });
  }

  const {
    title,
    completed = false,
    priority = "medium",
    due_date = null,
  } = req.body;

  const result = db
    .prepare(
      `INSERT INTO tasks (title, completed, priority, due_date)
       VALUES (?, ?, ?, ?)`
    )
    .run(title.trim(), completed ? 1 : 0, priority, due_date);

  const newTask = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(formatTask(newTask));
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Not found", message: `Task ${req.params.id} does not exist` });
  }

  const errors = validateUpdate(req.body);
  if (errors) {
    return res.status(400).json({ error: "Validation error", messages: errors });
  }

  const title     = req.body.title     !== undefined ? req.body.title.trim()    : existing.title;
  const completed = req.body.completed !== undefined ? req.body.completed       : existing.completed === 1;
  const priority  = req.body.priority  !== undefined ? req.body.priority        : existing.priority;
  const due_date  = req.body.due_date  !== undefined ? req.body.due_date        : existing.due_date;

  db.prepare(
    `UPDATE tasks
     SET title = ?, completed = ?, priority = ?, due_date = ?,
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, completed ? 1 : 0, priority, due_date, req.params.id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  res.json(formatTask(updated));
});

router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Not found", message: `Task ${req.params.id} does not exist` });
  }

  db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  res.status(200).json({ message: `Task ${req.params.id} deleted successfully` });
});

module.exports = router;