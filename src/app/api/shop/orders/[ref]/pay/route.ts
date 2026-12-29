import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { confirmPayment, failPayment, getOrderForBuyer, OrderError } from "@/lib/shop/orders";
import { orderUrl, PAYMENT_PROVIDER } from "@/lib/shop/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// MOCK payment endpoint: the test payment page calls this to approve or decline.
// With a real provider this route is replaced by the provider's webhook.
export async function POST(req: NextRequest, { params }: { params: { ref: string } }) {
  if (PAYMENT_PROVIDER !== "mock") return NextResponse.json({ error: "Not available." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const key = String(body?.key || "");
  const order = await getOrderForBuyer(params.ref, key);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const method = ["momo", "card"].includes(body?.method) ? body.method : "momo";
  if (body?.outcome === "fail") {
    await failPayment(order.ref);
    return NextResponse.json({ ok: false, error: "Payment declined (test). Nothing was charged." });
  }
  try {
    await confirmPayment(order.ref, {
      provider: "mock",
      method,
      reference: `TEST-${randomBytes(4).toString("hex").toUpperCase()}`,
    });
    return NextResponse.json({ ok: true, orderUrl: orderUrl({ ref: order.ref, key }) });
  } catch (err) {
    if (err instanceof OrderError) return NextResponse.json({ ok: false, error: err.message }, { status: 409 });
    console.error("confirmPayment failed", err);
    return NextResponse.json({ ok: false, error: "Payment could not be confirmed." }, { status: 500 });
  }
}
