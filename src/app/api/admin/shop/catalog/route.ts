import { NextRequest, NextResponse } from "next/server";
import { updateCatalogItem } from "@/lib/shop/admin";
import { OrderError } from "@/lib/shop/orders";

export async function PATCH(req: NextRequest) {
  try {
    await updateCatalogItem(await req.json().catch(() => ({})));
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
