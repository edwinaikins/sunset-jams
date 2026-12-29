import AdminTopbar from "@/components/admin/AdminTopbar";
import V2Nav from "@/components/admin/v2/V2Nav";
import CatalogEditor from "@/components/admin/v2/CatalogEditor";
import { getCatalog } from "@/lib/shop/admin";

export const dynamic = "force-dynamic";

export default async function V2CatalogPage() {
  const catalog = await getCatalog();
  return (
    <>
      <AdminTopbar />
      <div className="admin-main">
        <V2Nav />
        <CatalogEditor catalog={catalog} />
      </div>
    </>
  );
}
