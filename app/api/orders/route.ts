import { clientIp, rateLimit, sameOrigin } from "@/lib/auth";
import { bad, json, phoneOk, str } from "@/lib/api";
import { MIN_ORDER, cartProduct, inStock } from "@/lib/data";
import { checkPin, deliveryNote } from "@/lib/delivery";
import { getDressings, getProducts, newId, writeStore, type OrderLine } from "@/lib/store";

/** Checkout saves the order here (for the admin), then the customer sends it on WhatsApp.
    Prices are taken from the server's product list, never from the browser. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  if (!rateLimit("order:" + clientIp(req), 15, 10 * 60_000)) return bad("Too many orders, please try again later.", 429);
  const b = await req.json().catch(() => ({}));
  const c = b.customer || {};
  const customer = { name: str(c.name, 80), phone: str(c.phone, 20), address: str(c.address, 400), pin: str(c.pin, 10), note: str(c.note, 300) };
  if (!customer.name || !phoneOk(customer.phone) || !customer.address) return bad("Please fill in your name, mobile number and address.");
  const pin = checkPin(customer.pin);
  if (pin.status !== "ok") return bad(pin.status === "no" ? "Sorry, we deliver only in Delhi NCR right now. This pin code is not deliverable." : "Please enter a valid 6-digit pin code.");
  const delivery = { date: str(b.delivery?.date, 10), slot: str(b.delivery?.slot, 20), area: pin.area, charge: "" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(delivery.date) || !delivery.slot) return bad("Please choose a delivery date and slot.");

  const [products, dressings] = await Promise.all([getProducts(), getDressings()]);
  const lines: OrderLine[] = [];
  for (const l of Array.isArray(b.lines) ? b.lines.slice(0, 50) : []) {
    const q = Math.min(99, Math.max(1, Math.floor(Number(l?.q) || 0)));
    const p = cartProduct(str(l?.id, 100), products);
    if (!p || !inStock(p) || p.price == null) continue;
    // Extra dressings: only for products that offer them, only ones that exist, prices from the server.
    const ids: string[] = Array.isArray(l?.extras) ? Array.from(new Set<string>(l.extras.map((x: unknown) => str(x, 40)))) : [];
    const extras = p.dressing ? ids.map((id) => dressings.find((d) => d.id === id)).filter((d): d is NonNullable<typeof d> => !!d).map((d) => ({ name: d.name, price: d.price })) : [];
    lines.push({ id: p.id, name: p.name, weight: p.weight, price: p.price, q, ...(extras.length ? { extras } : {}) });
  }
  if (!lines.length) return bad("Your cart is empty or the items are out of stock.");
  const total = lines.reduce((s, l) => s + (l.price + (l.extras || []).reduce((t, e) => t + e.price, 0)) * l.q, 0);
  if (total < MIN_ORDER) return bad(`Minimum order value is ₹${MIN_ORDER}. Add ₹${(MIN_ORDER - total).toFixed(2)} more to place your order.`);
  delivery.charge = deliveryNote(pin);

  const order = await writeStore((s) => {
    const o = {
      id: newId("SS"),
      createdAt: new Date().toISOString(),
      status: "new" as const,
      customer,
      delivery,
      payment: str(b.payment, 60) || "Pay after confirmation",
      lines,
      total,
    };
    s.orders.unshift(o);
    return o;
  });
  return json({ ok: true, id: order.id, total });
}
