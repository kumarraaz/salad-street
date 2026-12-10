import { readStore } from "@/lib/store";
import OrdersAdmin from "@/components/admin/OrdersAdmin";
import { checkRazorpayKeys, razorpayMode, webhookConfigured } from "@/lib/razorpay";

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [{ orders, waClicks }, sp, keys] = await Promise.all([readStore(), searchParams, razorpayMode() === "off" ? null : checkRazorpayKeys()]);
  return <OrdersAdmin orders={orders} waClicks={waClicks} initial={sp.status || "all"} rzp={{ mode: razorpayMode(), webhook: webhookConfigured(), keys: keys ?? undefined }} />;
}
