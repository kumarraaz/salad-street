/* =====================================================================
   SERVER-ONLY Razorpay helpers. Keys come ONLY from environment variables
   (set in Coolify → salad-street → Environment Variables), never from code:

     RAZORPAY_KEY_ID          rzp_test_… (test mode) or rzp_live_… (live mode)
     RAZORPAY_KEY_SECRET      secret shown once when the key is generated
     RAZORPAY_WEBHOOK_SECRET  secret typed when creating the webhook in the Razorpay dashboard

   Online payment appears at checkout only when KEY_ID and KEY_SECRET are both set.
   ===================================================================== */
import crypto from "node:crypto";

/* Tolerant of common paste mistakes in the hosting panel: spaces/new lines, surrounding quotes,
   or the whole "NAME=value" line pasted into the value box. */
const env = (k: string) => {
  let v = (process.env[k] || "").trim();
  if (v.startsWith(k + "=")) v = v.slice(k.length + 1).trim();
  if (/^(["'`]).*\1$/.test(v)) v = v.slice(1, -1).trim();
  return v;
};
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

/** Admin diagnostic: ask Razorpay whether these keys work (read-only: lists 1 order). */
export async function checkRazorpayKeys(): Promise<{ ok: boolean; message: string }> {
  if (!razorpayEnabled()) return { ok: false, message: "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set" };
  const id = keyId();
  if (!/^rzp_(test|live)_[A-Za-z0-9]+$/.test(id)) return { ok: false, message: `RAZORPAY_KEY_ID looks wrong (should start with rzp_test_ or rzp_live_, got "${id.slice(0, 12)}…")` };
  try {
    const res = await fetch(`${API()}/v1/orders?count=1`, {
      headers: { Authorization: "Basic " + Buffer.from(`${id}:${keySecret()}`).toString("base64") },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true, message: "Keys accepted by Razorpay" };
    const j = await res.json().catch(() => ({}));
    return { ok: false, message: `Razorpay rejected the keys (${res.status}${j?.error?.description ? `: ${j.error.description}` : ""}). Check the key id and secret are a matching pair from the same mode.` };
  } catch (e) {
    return { ok: false, message: `Could not reach Razorpay from the server (${(e as Error).message})` };
  }
}
