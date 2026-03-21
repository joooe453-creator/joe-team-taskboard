import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const status = searchParams.get("status");

  let query = "SELECT * FROM tasks";
  const conditions: string[] = [];
  const params: string[] = [];

  if (category) {
    conditions.push("category_id = ?");
    params.push(category);
  }
  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += " ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END, due_date ASC NULLS LAST, created_at DESC";

  const tasks = db.prepare(query).all(...params);
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();

  const id = uuidv4();
  const now = new Date().toISOString();

  const task = {
    id,
    title: body.title || "未命名任務",
    description: body.description || "",
    category_id: body.category_id || body.category || "job1",
    priority: body.priority || "medium",
    status: body.status || "todo",
    due_date: body.due_date || null,
    reminder_time: body.reminder_time || null,
    created_at: now,
    updated_at: now,
  };

  db.prepare(`
    INSERT INTO tasks (id, title, description, category_id, priority, status, due_date, reminder_time, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(task.id, task.title, task.description, task.category_id, task.priority, task.status, task.due_date, task.reminder_time, task.created_at, task.updated_at);

  return NextResponse.json(task, { status: 201 });
}
