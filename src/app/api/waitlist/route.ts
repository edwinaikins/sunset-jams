import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";

export const runtime = "nodejs";

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

// One entry per phone number: "024 123 4567", "+233241234567" and "233 24 123 4567" are the same person.
function phoneKey(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("233")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d;
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (String(body?.website || "").trim()) return NextResponse.json({ ok: true });

  const name = String(body?.name || "").trim().slice(0, 120);
  const phone = String(body?.phone || "").trim().slice(0, 40);
  const email = String(body?.email || "").trim().slice(0, 160);
  const key = phoneKey(phone);

  if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (key.length < 7 || key.length > 15) {
    return NextResponse.json({ error: "Please enter a valid phone or WhatsApp number." }, { status: 400 });
  }
  if (email && !isValidEmail(email)) {
    return NextResponse.json({ error: "That email address doesn’t look right." }, { status: 400 });
  }

  try {
    await ensureSchema();
    const { rows } = await getPool().query(
      `INSERT INTO waitlist (name, phone, phone_key, email, source)
       VALUES ($1, $2, $3, $4, 'motherland-teaser')
       ON CONFLICT (phone_key) DO UPDATE
         SET name = EXCLUDED.name,
             email = COALESCE(EXCLUDED.email, waitlist.email),
             updated_at = now()
       RETURNING (xmax = 0) AS inserted`,
      [name, phone, key, email || null]
    );
    return NextResponse.json({ ok: true, already: !rows[0]?.inserted });
  } catch (err) {
    console.error("Waitlist insert failed", err);
    return NextResponse.json({ error: "Could not save that just now. Please try again." }, { status: 500 });
  }
}
