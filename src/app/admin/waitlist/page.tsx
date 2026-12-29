import { ensureSchema, getPool } from "@/lib/db";
import AdminTopbar from "@/components/admin/AdminTopbar";
import WaitlistTable, { WaitlistRow } from "@/components/admin/WaitlistTable";

export const dynamic = "force-dynamic";

async function getData() {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT id, name, phone, email, created_at FROM waitlist ORDER BY created_at DESC`
  );
  return rows.map((r: any) => ({ ...r, created_at: new Date(r.created_at).toISOString() })) as WaitlistRow[];
}

export default async function AdminWaitlistPage() {
  const rows = await getData();
  const now = Date.now();
  const last24 = rows.filter((r) => now - Date.parse(r.created_at) < 86400000).length;
  const last7 = rows.filter((r) => now - Date.parse(r.created_at) < 7 * 86400000).length;
  const withEmail = rows.filter((r) => r.email).length;

  return (
    <>
      <AdminTopbar />
      <div className="admin-main">
        <div className="admin-stats">
          <div className="stat-tile">
            <div className="num">{rows.length}</div>
            <div className="lbl">On the list</div>
          </div>
          <div className="stat-tile">
            <div className="num">{last24}</div>
            <div className="lbl">Last 24 hours</div>
          </div>
          <div className="stat-tile">
            <div className="num">{last7}</div>
            <div className="lbl">Last 7 days</div>
          </div>
          <div className="stat-tile">
            <div className="num">{withEmail}</div>
            <div className="lbl">Gave an email</div>
          </div>
        </div>
        <WaitlistTable initialRows={rows} />
      </div>
    </>
  );
}
