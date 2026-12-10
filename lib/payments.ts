/* SERVER-ONLY: record a Razorpay payment result on the saved order (used by verify + webhook; idempotent). */
import { writeStore } from "./store";

export async function markPayment(rzpOrderId: string, upd: { status: "paid" | "failed"; paymentId?: string; method?: string; error?: string }) {
  return writeStore((s) => {
    const o = s.orders.find((x) => x.pay?.rzpOrderId === rzpOrderId);
    if (!o || !o.pay) return null;
    if (o.pay.status === "paid" && upd.status !== "paid") return o.id; // a late "failed" never undoes a successful payment
    o.pay.status = upd.status;
    if (upd.paymentId) o.pay.paymentId = upd.paymentId;
    if (upd.method) o.pay.method = upd.method;
    if (upd.status === "paid") {
      o.pay.paidAt = o.pay.paidAt || new Date().toISOString();
      delete o.pay.error;
    } else if (upd.error) o.pay.error = upd.error.slice(0, 200);
    return o.id;
  });
}
