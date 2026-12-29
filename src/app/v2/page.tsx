import StoreView from "@/components/v2/StoreView";
import { getStore } from "@/lib/shop/catalog";

export const dynamic = "force-dynamic";

export default async function V2StorePage() {
  const store = await getStore();
  return <StoreView store={store} />;
}
