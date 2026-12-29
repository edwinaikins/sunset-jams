import AdminTopbar from "@/components/admin/AdminTopbar";
import V2Nav from "@/components/admin/v2/V2Nav";
import OrdersTable from "@/components/admin/v2/OrdersTable";
import { listOrders } from "@/lib/shop/admin";

export const dynamic = "force-dynamic";

export default async function V2OrdersPage({ searchParams }: { searchParams: { ref?: string } }) {
  const rows = await listOrders();
  return (
    <>
      <AdminTopbar />
      <div className="admin-main">
        <V2Nav />
        <OrdersTable initialRows={rows} openRef={searchParams.ref || null} />
      </div>
    </>
  );
}
