import { NextResponse } from "next/server";
import { getApiKey } from "@/lib/db";

export async function GET() {
  const apiKey = getApiKey();
  return NextResponse.json({ apiKey });
}
