"use client";

import { useMemo, useState } from "react";

export type WaitlistRow = { id: number; name: string; phone: string; email: string | null; created_at: string };

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function WaitlistTable({ initialRows }: { initialRows: WaitlistRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => [r.name, r.phone, r.email || ""].some((v) => v.toLowerCase().includes(q)));
  }, [rows, query]);

  async function copy(kind: "phones" | "emails") {
    const list =
      kind === "phones"
        ? filtered.map((r) => r.phone)
        : filtered.map((r) => r.email).filter((e): e is string => Boolean(e));
    if (list.length === 0) return;
    try {
      await navigator.clipboard.writeText(list.join("\n"));
      setCopied(`${list.length} ${kind === "phones" ? "numbers" : "emails"} copied`);
    } catch {
      setCopied("Couldn’t copy — use Export CSV instead");
    }
    setTimeout(() => setCopied(""), 3000);
  }

  async function remove(r: WaitlistRow) {
    if (!confirm(`Remove ${r.name} (${r.phone}) from the list?`)) return;
    const res = await fetch(`/api/admin/waitlist/${r.id}`, { method: "DELETE" });
    if (res.ok) setRows((prev) => prev.filter((x) => x.id !== r.id));
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <h2>Ticket-drop list</h2>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <input
            className="admin-search"
            placeholder="Search name, phone, email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="mini-btn" onClick={() => copy("phones")}>
            Copy numbers
          </button>
          <button type="button" className="mini-btn" onClick={() => copy("emails")}>
            Copy emails
          </button>
          <a className="mini-btn" href="/api/admin/export?type=waitlist">
            Export CSV
          </a>
          {copied && <span className="muted" style={{ fontSize: ".8rem" }}>{copied}</span>}
        </div>
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">
          {rows.length === 0 ? "No sign-ups yet. Share the homepage and they’ll appear here." : "No matches."}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone / WhatsApp</th>
                <th>Email</th>
                <th>Signed up</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a>
                  </td>
                  <td className="muted">{r.email || "—"}</td>
                  <td className="muted">{formatDate(r.created_at)}</td>
                  <td>
                    <div className="row-actions">
                      <button className="mini-btn bad" onClick={() => remove(r)}>
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
