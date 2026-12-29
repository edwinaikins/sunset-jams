import Link from "next/link";
import AdminTopbar from "@/components/admin/AdminTopbar";
import V2Nav from "@/components/admin/v2/V2Nav";
import SampleControls from "@/components/admin/v2/SampleControls";
import { getDashboard } from "@/lib/shop/admin";
import { ghs } from "@/lib/shop/money";

export const dynamic = "force-dynamic";

const KIND: Record<string, string> = { ticket: "Tickets", bundle: "Ticket + merch bundles", table: "Tables" };
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function V2Dashboard() {
  const d = await getDashboard();
  const sold = d.types.reduce((s: number, t: any) => s + t.sold, 0);
  const merchSold = d.variants.reduce((s: number, v: any) => s + v.sold, 0);
  const merchCollected = d.variants.reduce((s: number, v: any) => s + v.collected, 0);
  const products = Array.from(new Set(d.variants.map((v: any) => v.product))) as string[];

  return (
    <>
      <AdminTopbar />
      <div className="admin-main">
        <V2Nav />
        <div className="admin-stats v2a-stats">
          <div className="stat-tile">
            <div className="num">{ghs(d.money.revenue)}</div>
            <div className="lbl">Revenue · {ghs(d.money.revenue_24h)} last 24h</div>
          </div>
          <div className="stat-tile">
            <div className="num">{d.money.paid}</div>
            <div className="lbl">Paid orders{d.money.holding ? ` · ${d.money.holding} checking out` : ""}</div>
          </div>
          <div className="stat-tile">
            <div className="num">{d.checkins.people}</div>
            <div className="lbl">People ticketed · {sold} passes</div>
          </div>
          <div className="stat-tile">
            <div className="num">
              {d.checkins.people_in}
              <small> / {d.checkins.people}</small>
            </div>
            <div className="lbl">Checked in at the gate</div>
          </div>
        </div>

        <div className="v2a-grid">
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>Sales by ticket type</h2>
              <Link className="mini-btn" href="/admin/v2/catalog">Edit prices & capacity</Link>
            </div>
            <div className="v2a-bars">
              {(["ticket", "bundle", "table"] as const).map((k) => (
                <div key={k}>
                  <h3>{KIND[k]}</h3>
                  {d.types
                    .filter((t: any) => t.kind === k)
                    .map((t: any) => {
                      const pct = t.capacity ? Math.min(100, (t.sold / t.capacity) * 100) : 0;
                      const heldPct = t.capacity ? Math.min(100 - pct, (t.held / t.capacity) * 100) : 0;
                      return (
                        <div className={`v2a-bar${t.active ? "" : " off"}`} key={t.id}>
                          <div className="v2a-bar-top">
                            <span>
                              {t.name}
                              {!t.active && <em> · off sale</em>}
                            </span>
                            <span>
                              <strong>{t.sold}</strong> / {t.capacity} · {ghs(t.revenue)}
                            </span>
                          </div>
                          <div className="v2a-track" aria-hidden="true">
                            <i style={{ width: `${pct}%` }} />
                            <b style={{ width: `${heldPct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                </div>
              ))}
              <p className="muted v2a-legend">
                <i /> sold <b /> held in someone’s checkout (15 min)
              </p>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>Merch</h2>
              <span className="muted">
                {merchSold} sold · {merchCollected} collected
              </span>
            </div>
            <div className="table-scroll">
              <table className="admin-table v2a-merch">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Size</th>
                    <th>Sold</th>
                    <th>Left</th>
                    <th>Collected</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) =>
                    d.variants
                      .filter((v: any) => v.product === p)
                      .map((v: any, i: number) => {
                        const left = v.stock - v.sold - v.held;
                        return (
                          <tr key={v.id}>
                            <td>{i === 0 ? p : ""}</td>
                            <td>{v.label}</td>
                            <td>{v.sold}</td>
                            <td className={left <= 5 ? "v2a-low" : "muted"}>{left}</td>
                            <td className="muted">{v.collected}</td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="admin-panel" style={{ marginTop: 18 }}>
          <div className="admin-panel-head">
            <h2>Latest orders</h2>
            <div className="v2a-head-actions">
              <SampleControls />
              <Link className="mini-btn" href="/admin/v2/orders">All orders →</Link>
            </div>
          </div>
          {d.recent.length === 0 ? (
            <div className="empty-state">No orders yet. Buy something on the preview store, or add sample orders.</div>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Buyer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {d.recent.map((o) => (
                    <tr key={o.ref}>
                      <td>
                        <Link href={`/admin/v2/orders?ref=${o.ref}`}>{o.ref}</Link>
                        {o.isSample && <span className="badge no v2a-sample-tag">sample</span>}
                      </td>
                      <td>
                        {o.buyerName}
                        <div className="muted">{o.phone}</div>
                      </td>
                      <td>{ghs(o.total)}</td>
                      <td>
                        <span className={`badge v2s-${o.status}`}>{o.status}</span>
                      </td>
                      <td className="muted">{when(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
