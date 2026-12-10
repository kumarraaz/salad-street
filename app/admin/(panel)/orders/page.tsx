import { readStore } from "@/lib/store";
import OrdersAdmin from "@/components/admin/OrdersAdmin";
import { razorpayMode, webhookConfigured } from "@/lib/razorpay";

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [{ orders, waClicks }, sp] = await Promise.all([readStore(), searchParams]);
  return <OrdersAdmin orders={orders} waClicks={waClicks} initial={sp.status || "all"} rzp={{ mode: razorpayMode(), webhook: webhookConfigured() }} />;
}
