// Payment provider switch. Today only "mock" exists: the buyer lands on a test
// payment page that can approve or decline. A real provider (e.g. Paystack, which
// covers MTN MoMo, Telecel Cash, AirtelTigo Money and cards in Ghana) slots in here:
// startPayment returns the provider's checkout URL, and its webhook/callback calls
// confirmPayment() from ./orders.

export const PAYMENT_PROVIDER = (process.env.PAYMENT_PROVIDER || "mock") as "mock";

export function startPayment(order: { ref: string; key: string }): string {
  // mock
  return `/v2/pay/${encodeURIComponent(order.ref)}?k=${encodeURIComponent(order.key)}`;
}

export function orderUrl(order: { ref: string; key: string }): string {
  return `/v2/order/${encodeURIComponent(order.ref)}?k=${encodeURIComponent(order.key)}`;
}
