"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SampleControls() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function run(action: "generate" | "reset") {
    if (action === "reset" && !confirm("Restore the sample catalog and delete ALL Vol. 2 test orders, tickets and scans?")) return;
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/admin/shop/sample", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, count: 25 }) });
    const body = await res.json().catch(() => ({}));
    setMsg(body.message || body.error || "Done");
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="v2a-sample">
      <button className="mini-btn" disabled={busy} onClick={() => run("generate")}>
        {busy ? "Working…" : "+ 25 sample orders"}
      </button>
      <button className="mini-btn bad" disabled={busy} onClick={() => run("reset")}>
        Reset sample data
      </button>
      {msg && <span className="muted">{msg}</span>}
    </div>
  );
}
