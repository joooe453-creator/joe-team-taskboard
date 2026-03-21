import { NextRequest, NextResponse } from "next/server";
import { getDb, validateApiKey } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// Simplified endpoint for iPhone Shortcuts
// POST /api/shortcuts?key=YOUR_API_KEY
// Body: { "title": "任務名稱", "category": "job1", "priority": "high", "due": "2024-12-31" }
export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const apiKey = searchParams.get("key") || req.headers.get("X-API-Key") || "";

  if (!validateApiKey(apiKey)) {
    return NextResponse.json({ error: "API Key 無效" }, { status: 401 });
  }

  const db = getDb();
  const body = await req.json();

  const id = uuidv4();
  const now = new Date().toISOString();

  const task = {
    id,
    title: body.title || "來自捷徑的任務",
    description: body.description || "",
    category_id: body.category || "job1",
    priority: body.priority || "medium",
    status: "todo",
    due_date: body.due || null,
    reminder_time: body.reminder || null,
    created_at: now,
    updated_at: now,
  };

  db.prepare(`
    INSERT INTO tasks (id, title, description, category_id, priority, status, due_date, reminder_time, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(task.id, task.title, task.description, task.category_id, task.priority, task.status, task.due_date, task.reminder_time, task.created_at, task.updated_at);

  return NextResponse.json({ success: true, message: `已新增任務: ${task.title}`, task });
}

// GET /api/shortcuts?key=YOUR_API_KEY - Get pending tasks summary
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const apiKey = searchParams.get("key") || req.headers.get("X-API-Key") || "";

  if (!validateApiKey(apiKey)) {
    return NextResponse.json({ error: "API Key 無效" }, { status: 401 });
  }

  const db = getDb();
  const tasks = db.prepare(
    "SELECT * FROM tasks WHERE status != 'done' ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END, due_date ASC"
  ).all() as Array<{ title: string; priority: string; due_date: string | null; category_id: string }>;

  const summary = tasks.map(t =>
    `${t.priority === 'urgent' ? '🔴' : t.priority === 'high' ? '🟠' : '⚪'} ${t.title}${t.due_date ? ` (截止: ${t.due_date})` : ''}`
  ).join("\n");

  return NextResponse.json({
    count: tasks.length,
    summary,
    tasks,
  });
}
