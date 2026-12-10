import { json } from "@/lib/api";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markPayment } from "@/lib/payments";

/** Razorpay webhook (Dashboard → Webhooks): https://www.saladstreet.in/api/payments/webhook
    Events: payment.captured, payment.failed, order.paid. Confirms payments even if the customer closed the browser. */
export async function POST(req: Request) {
  const raw = await req.text(); // the signature is over the exact raw body
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") || "")) return json({ error: "Invalid signature" }, 400);
  let ev: { event?: string; payload?: { payment?: { entity?: Record<string, unknown> } } };
  try {
    ev = JSON.parse(raw);
  } catch {
    return json({ error: "Bad JSON" }, 400);
  }
  const p = ev.payload?.payment?.entity || {};
  const rzpOrderId = typeof p.order_id === "string" ? p.order_id : "";
  const paymentId = typeof p.id === "string" ? p.id : undefined;
  const method = typeof p.method === "string" ? p.method : undefined;
  if (rzpOrderId) {
    if (ev.event === "payment.captured" || ev.event === "order.paid") await markPayment(rzpOrderId, { status: "paid", paymentId, method });
    else if (ev.event === "payment.failed") await markPayment(rzpOrderId, { status: "failed", paymentId, method, error: typeof p.error_description === "string" ? p.error_description : "Payment failed" });
  }
  return json({ ok: true }); // 200 so Razorpay does not retry events we have handled or do not need
}
