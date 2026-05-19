const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "tasks.db");

const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    completed   INTEGER NOT NULL DEFAULT 0,   -- SQLite has no boolean; 0=false 1=true
    priority    TEXT    NOT NULL DEFAULT 'medium',
    due_date    TEXT,                          -- ISO-8601 string or NULL
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

module.exports = db;