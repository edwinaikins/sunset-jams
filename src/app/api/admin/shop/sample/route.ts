import { NextRequest, NextResponse } from "next/server";
import { generateSampleOrders, resetSampleData } from "@/lib/shop/admin";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.action === "reset") {
    await resetSampleData();
    return NextResponse.json({ ok: true, message: "Sample catalog restored. All test orders, tickets and scans were cleared." });
  }
  if (body.action === "generate") {
    const n = Math.max(1, Math.min(100, Number(body.count) || 25));
    const made = await generateSampleOrders(n);
    return NextResponse.json({ ok: true, message: `Created ${made} sample orders.` });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
