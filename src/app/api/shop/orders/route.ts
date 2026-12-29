import { NextRequest, NextResponse } from "next/server";
import { createOrder, OrderError } from "@/lib/shop/orders";
import { startPayment } from "@/lib/shop/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (String(body?.website || "").trim()) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  try {
    const order = await createOrder(body?.lines, body?.buyer);
    return NextResponse.json({ ok: true, ref: order.ref, payUrl: startPayment(order) });
  } catch (err) {
    if (err instanceof OrderError) return NextResponse.json({ error: err.message }, { status: 409 });
    console.error("createOrder failed", err);
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 500 });
  }
}
