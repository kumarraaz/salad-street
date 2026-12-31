"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { inr } from "@/lib/data";
import type { Order, OrderStatus, WaClick } from "@/lib/store";
import { Icon } from "../ui";

const STATUSES: OrderStatus[] = ["new", "confirmed", "delivered", "cancelled"];
const LABEL: Record<OrderStatus, string> = { new: "New", confirmed: "Confirmed", delivered: "Delivered", cancelled: "Cancelled" };
const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
/** wa.me needs digits with country code; Indian 10-digit numbers get 91. */
export const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d;
};

const PAY_LABEL = { paid: "Paid online", pending: "Payment pending", failed: "Payment failed" } as const;

export default function OrdersAdmin({ orders, waClicks, initial, rzp }: { orders: Order[]; waClicks: WaClick[]; initial: string; rzp?: { mode: "test" | "live" | "off"; webhook: boolean; keys?: { ok: boolean; message: string } } }) {
  const router = useRouter();
  const [filter, setFilter] = useState(initial);
  const [msg, setMsg] = useState("");
  const list = filter === "all" ? orders : filter === "whatsapp" ? [] : orders.filter((o) => o.status === filter);

  const setStatus = async (o: Order, status: OrderStatus) => {
    const r = await fetch(`/api/admin/orders/${encodeURIComponent(o.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }).catch(() => null);
    if (r?.status === 401) window.location.href = "/admin/login";
    setMsg(r?.ok ? `Order ${o.id} marked ${LABEL[status]}.` : "Could not update the order.");
    router.refresh();
  };

  return (
    <>
      <h1 className="adm-h1">
        <Icon k="cart" size={24} /> Orders
      </h1>
      {rzp ? (
        <p className={`adm-rzp ${rzp.mode}`}>
          Online payments (Razorpay):{" "}
          <b>{rzp.mode === "live" ? "Live" : rzp.mode === "test" ? "Test mode (no real money)" : "Not set up"}</b>
          {rzp.mode !== "off" && !rzp.webhook ? " · webhook secret not set" : ""}
          {rzp.keys ? <span className={`adm-rzp-k ${rzp.keys.ok ? "ok" : "bad"}`}>{rzp.keys.ok ? "✓ " : "✗ "}{rzp.keys.message}</span> : null}
        </p>
      ) : null}
      <div className="adm-tabs" role="tablist" aria-label="Filter orders">
        {["all", ...STATUSES].map((s) => (
          <button key={s} type="button" role="tab" aria-selected={filter === s} onClick={() => setFilter(s)}>
            {s === "all" ? "All" : LABEL[s as OrderStatus]} ({s === "all" ? orders.length : orders.filter((o) => o.status === s).length})
          </button>
        ))}
        <button type="button" role="tab" aria-selected={filter === "whatsapp"} onClick={() => setFilter("whatsapp")}>
          WhatsApp taps ({waClicks.length})
        </button>
      </div>
      {msg ? (
        <p className="adm-msg" role="status">
          {msg}
        </p>
      ) : null}
      {filter === "whatsapp" ? (
        <div className="adm-card">
          <p className="adm-sub">
            Customers who tapped a “WhatsApp” order button on the website. The order itself is chatted on your WhatsApp, so only the product and time are recorded here.
          </p>
          {waClicks.length ? (
            <table className="adm-table adm-stack">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Product</th>
                  <th>From</th>
                </tr>
              </thead>
              <tbody>
                {waClicks.map((w) => (
                  <tr key={w.id}>
                    <td>{fmt(w.createdAt)}</td>
                    <td data-l="Product">{w.productName || "General order (no product chosen)"}</td>
                    <td data-l="From">{w.source === "bar" ? "Mobile “Order on WhatsApp” bar" : "Product card"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="adm-note">No WhatsApp taps yet.</p>
          )}
        </div>
      ) : list.length ? (
        <div className="adm-orders">
          {list.map((o) => (
            <article className="adm-card adm-order" key={o.id}>
              <header>
                <div>
                  <b>{o.id}</b> <span className={`adm-status s-${o.status}`}>{LABEL[o.status]}</span>
                  <small>Placed {fmt(o.createdAt)}</small>
                </div>
                <label className="adm-inline">
                  Status
                  <select value={o.status} onChange={(e) => setStatus(o, e.target.value as OrderStatus)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {LABEL[s]}
                      </option>
                    ))}
                  </select>
                </label>
              </header>
              <div className="adm-ocols">
                <div>
                  <span className="adm-lbl">Customer</span>
                  <p>
                    <b>{o.customer.name}</b>
                    <br />
                    <a href={`tel:${o.customer.phone}`}>{o.customer.phone}</a> ·{" "}
                    <a href={`https://wa.me/${waNumber(o.customer.phone)}`} target="_blank" rel="noopener">
                      WhatsApp
                    </a>
                    <br />
                    {o.customer.address}
                    {o.customer.pin ? ` - ${o.customer.pin}` : ""}
                    {o.customer.note ? (
                      <>
                        <br />
                        <i>Note: {o.customer.note}</i>
                      </>
                    ) : null}
                  </p>
                </div>
                <div>
                  <span className="adm-lbl">Delivery</span>
                  <p>
                    {o.delivery.date} · {o.delivery.slot}
                    {o.delivery.charge ? (
                      <>
                        <br />
                        <b>{o.delivery.charge}</b>
                      </>
                    ) : null}
                    <br />
                    <small>{o.payment}</small>
                    {o.pay ? (
                      <>
                        <br />
                        <span className={`adm-pay ${o.pay.status}`}>{PAY_LABEL[o.pay.status]}</span>
                        {o.pay.paymentId ? <small> {o.pay.paymentId}{o.pay.method ? ` · ${o.pay.method}` : ""}</small> : null}
                        {o.pay.status === "failed" && o.pay.error ? <small> {o.pay.error}</small> : null}
                      </>
                    ) : null}
                  </p>
                </div>
                <div>
                  <span className="adm-lbl">Items</span>
                  <ul className="adm-lines">
                    {o.lines.map((l, i) => (
                      <li key={i}>
                        <span>
                          {l.name} {l.weight ? `(${l.weight})` : ""} × {l.q}
                          {l.extras?.length ? <small> + Extra dressing: {l.extras.map((e) => `${e.name} (₹${e.price})`).join(", ")}</small> : null}
                        </span>
                        <span>{inr((l.price + (l.extras || []).reduce((t, e) => t + e.price, 0)) * l.q)}</span>
                      </li>
                    ))}
                    {o.deliveryFee ? (
                      <li>
                        <span>Delivery charge</span>
                        <span>{inr(o.deliveryFee)}</span>
                      </li>
                    ) : null}
                    {o.handlingFee ? (
                      <li>
                        <span>Handling charge</span>
                        <span>{inr(o.handlingFee)}</span>
                      </li>
                    ) : null}
                    <li className="t">
                      <span>Total</span>
                      <span>{inr(o.total)}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="adm-card adm-note">No orders here yet. Orders placed through the website checkout appear in this list.</p>
      )}
    </>
  );
}
