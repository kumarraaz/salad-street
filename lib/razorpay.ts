/* =====================================================================
   SERVER-ONLY Razorpay helpers. Keys come ONLY from environment variables
   (set in Coolify → salad-street → Environment Variables), never from code:

     RAZORPAY_KEY_ID          rzp_test_… (test mode) or rzp_live_… (live mode)
     RAZORPAY_KEY_SECRET      secret shown once when the key is generated
     RAZORPAY_WEBHOOK_SECRET  secret typed when creating the webhook in the Razorpay dashboard

   Online payment appears at checkout only when KEY_ID and KEY_SECRET are both set.
   ===================================================================== */
import crypto from "node:crypto";

const env = (k: string) => (process.env[k] || "").trim();
const keyId = () => env("RAZORPAY_KEY_ID");
const keySecret = () => env("RAZORPAY_KEY_SECRET");
const API = () => env("RAZORPAY_API_BASE") || "https://api.razorpay.com"; // override only for local tests

export const razorpayEnabled = () => !!keyId() && !!keySecret();
/** "test" for rzp_test_ keys, "live" for rzp_live_ keys, "off" when not configured. */
export const razorpayMode = (): "test" | "live" | "off" => (!razorpayEnabled() ? "off" : keyId().startsWith("rzp_live_") ? "live" : "test");
export const razorpayKeyId = () => keyId(); // the key id is public (it is sent to the browser for Checkout)
export const webhookConfigured = () => !!env("RAZORPAY_WEBHOOK_SECRET");

export type RzpOrder = { id: string; amount: number; currency: string; status: string };
/** Razorpay error with its HTTP status (401 = wrong / revoked API keys). */
export class RazorpayError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}
export const MIN_AMOUNT_PAISE = 100; // Razorpay minimum order amount (₹1)

/** Create a Razorpay order. amount is in rupees; Razorpay wants paise. */
export async function createRazorpayOrder(amountRupees: number, receipt: string, notes: Record<string, string>): Promise<RzpOrder> {
  const paise = Math.round(amountRupees * 100);
  if (!Number.isFinite(paise) || paise < MIN_AMOUNT_PAISE) throw new RazorpayError(`Amount must be at least ${MIN_AMOUNT_PAISE} paise.`, 400);
  const res = await fetch(`${API()}/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${keyId()}:${keySecret()}`).toString("base64"),
    },
    body: JSON.stringify({ amount: paise, currency: "INR", receipt: receipt.slice(0, 40), notes }),
    cache: "no-store",
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.id) throw new RazorpayError(j?.error?.description || `Razorpay responded ${res.status}`, res.status);
  return j as RzpOrder;
}

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** Checkout handler signature: HMAC-SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  if (!keySecret() || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac("sha256", keySecret()).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC-SHA256(raw request body, webhook secret), sent in X-Razorpay-Signature. */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = env("RAZORPAY_WEBHOOK_SECRET");
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
