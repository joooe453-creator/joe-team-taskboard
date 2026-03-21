import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const categories = db.prepare("SELECT * FROM categories").all();
  return NextResponse.json(categories);
}

export async function PUT(req: NextRequest) {
  const db = getDb();
  const body = await req.json();

  if (!body.id || !body.name) {
    return NextResponse.json({ error: "需要 id 和 name" }, { status: 400 });
  }

  db.prepare("UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ?")
    .run(body.name, body.color || "#6B7280", body.icon || "📋", body.id);

  const updated = db.prepare("SELECT * FROM categories WHERE id = ?").get(body.id);
  return NextResponse.json(updated);
}
