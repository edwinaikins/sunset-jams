import { NextRequest, NextResponse } from "next/server";
import { closeOrder } from "@/lib/shop/admin";
import { getOrder, OrderError } from "@/lib/shop/orders";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { ref: string } }) {
  const o = await getOrder(params.ref);
  if (!o) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { accessKey, id, ...view } = o;
  return NextResponse.json({ order: view, buyerLink: `/v2/order/${o.ref}?k=${accessKey}` });
}

export async function PATCH(req: NextRequest, { params }: { params: { ref: string } }) {
  const body = await req.json().catch(() => ({}));
  const to = body.action === "refund" ? "refunded" : body.action === "cancel" ? "cancelled" : null;
  if (!to) return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  try {
    await closeOrder(params.ref, to);
    return NextResponse.json({ ok: true, status: to });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}
