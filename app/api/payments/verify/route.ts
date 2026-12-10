import { clientIp, rateLimit, sameOrigin } from "@/lib/auth";
import { bad, json, str } from "@/lib/api";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { markPayment } from "@/lib/payments";
import { readStore } from "@/lib/store";

/** Called by the browser after Razorpay Checkout succeeds. The signature proves the payment is genuine. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  if (!rateLimit("payverify:" + clientIp(req), 30, 10 * 60_000)) return bad("Too many requests.", 429);
  const b = await req.json().catch(() => ({}));
  const orderId = str(b.orderId, 40);
  const rzpOrderId = str(b.razorpay_order_id, 60);
  const paymentId = str(b.razorpay_payment_id, 60);
  const signature = str(b.razorpay_signature, 200);
  if (!orderId || !rzpOrderId || !paymentId || !signature) return bad("Missing payment details.", 400);
  const o = (await readStore()).orders.find((x) => x.id === orderId);
  if (!o?.pay || o.pay.rzpOrderId !== rzpOrderId) return bad("Order not found.", 404);
  if (!verifyPaymentSignature(rzpOrderId, paymentId, signature)) return bad("Payment could not be verified.", 400);
  await markPayment(rzpOrderId, { status: "paid", paymentId });
  return json({ ok: true, paid: true });
}
