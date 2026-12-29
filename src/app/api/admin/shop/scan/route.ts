import { NextRequest, NextResponse } from "next/server";
import { scanEntry, scanMerch } from "@/lib/shop/admin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || "").slice(0, 80);
  if (!code.trim()) return NextResponse.json({ error: "No code" }, { status: 400 });
  const result = body.mode === "merch" ? await scanMerch(code, Boolean(body.collect)) : await scanEntry(code);
  return NextResponse.json(result);
}
