import { notFound, redirect } from "next/navigation";
import MockPay from "@/components/v2/MockPay";
import { getOrderForBuyer } from "@/lib/shop/orders";
import { orderUrl } from "@/lib/shop/payments";

export const dynamic = "force-dynamic";

export default async function PayPage({ params, searchParams }: { params: { ref: string }; searchParams: { k?: string } }) {
  const key = searchParams.k || "";
  const order = await getOrderForBuyer(params.ref, key);
  if (!order) notFound();
  if (order.status === "paid") redirect(orderUrl({ ref: order.ref, key }));
  return (
    <MockPay
      refCode={order.ref}
      accessKey={key}
      total={order.total}
      status={order.status}
      expiresAt={order.expiresAt}
      phone={order.phone}
      items={order.items.map((i) => ({ name: i.name, detail: i.detail, qty: i.qty }))}
    />
  );
}
