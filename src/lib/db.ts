import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "taskboard.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    initDb(db);
  }
  return db;
}

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#6B7280',
      icon TEXT NOT NULL DEFAULT '📋'
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category_id TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'medium',
      status TEXT NOT NULL DEFAULT 'todo',
      due_date TEXT,
      reminder_time TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Seed default categories if empty
  const count = db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number };
  if (count.c === 0) {
    const insert = db.prepare("INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)");
    insert.run("job1", "工作 1", "#3B82F6", "💼");
    insert.run("job2", "工作 2", "#8B5CF6", "🏢");
    insert.run("job3", "工作 3", "#F59E0B", "🛠");
    insert.run("school", "學校功課", "#10B981", "📚");
  }

  // Seed API key if not exists
  const apiKey = db.prepare("SELECT value FROM settings WHERE key = 'api_key'").get();
  if (!apiKey) {
    const key = generateApiKey();
    db.prepare("INSERT INTO settings (key, value) VALUES ('api_key', ?)").run(key);
  }
}

function generateApiKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "tb_";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function getApiKey(): string {
  const db = getDb();
  const row = db.prepare("SELECT value FROM settings WHERE key = 'api_key'").get() as { value: string };
  return row.value;
}

export function validateApiKey(key: string): boolean {
  const db = getDb();
  const row = db.prepare("SELECT value FROM settings WHERE key = 'api_key'").get() as { value: string } | undefined;
  return row?.value === key;
}
