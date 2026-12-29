import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";

export const runtime = "nodejs";

// Protected by middleware (all /api/admin/* routes need a valid session).
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  await ensureSchema();
  await getPool().query(`DELETE FROM waitlist WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
