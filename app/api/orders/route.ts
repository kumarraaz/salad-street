import { clientIp, rateLimit, sameOrigin } from "@/lib/auth";
import { bad, json, phoneOk, str } from "@/lib/api";
import { cartProduct, inStock, orderCharges } from "@/lib/data";
import { checkPin, deliveryNote, minOrderFor } from "@/lib/delivery";
import { getDressings, getProducts, newId, writeStore, type OnlinePay, type OrderLine } from "@/lib/store";
import { RazorpayError, createRazorpayOrder, razorpayEnabled, razorpayKeyId } from "@/lib/razorpay";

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
  const subtotal = lines.reduce((s, l) => s + (l.price + (l.extras || []).reduce((t, e) => t + e.price, 0)) * l.q, 0);
  const minOrd = minOrderFor(pin); // ₹299 in Noida, Greater Noida, Ghaziabad; otherwise MIN_ORDER
  if (subtotal < minOrd) return bad(`Minimum order value for ${pin.area} is ₹${minOrd}. Add ₹${(minOrd - subtotal).toFixed(2)} more to place your order.`);
  delivery.charge = deliveryNote(pin);
  // Fixed delivery charge + handling fee, added to every order (minimum order is checked on items only).
  const bill = orderCharges(subtotal);
  const deliveryFee = bill.delivery;
  const handlingFee = bill.handling;
  const total = bill.grand;

  const id = newId("SS");
  /* Online payment: create the Razorpay order on the server, for the server-computed total (never a browser amount). */
  let pay: OnlinePay | undefined;
  const online = b.payment === "razorpay";
  if (online) {
    if (!razorpayEnabled()) return bad("Online payment is not available right now. Please choose Cash on Delivery.", 503);
    try {
      const r = await createRazorpayOrder(total, id, { order: id, customer: customer.name, phone: customer.phone });
      pay = { provider: "razorpay", rzpOrderId: r.id, amount: total, status: "pending" };
    } catch (e) {
      const st = e instanceof RazorpayError ? e.status : 0;
      console.error("[razorpay] order create failed:", st, (e as Error).message);
      if (st === 400 && /paise/.test((e as Error).message)) return bad((e as Error).message, 400);
      // 401 = the server's Razorpay keys are wrong or revoked; anything else is a Razorpay / network error.
      return bad("Could not start the online payment. Please try again, or choose Cash on Delivery.", st === 401 ? 401 : 500);
    }
  }

  const order = await writeStore((s) => {
    const o = {
      id,
      createdAt: new Date().toISOString(),
      status: "new" as const,
      customer,
      delivery,
      payment: online ? "Online (Razorpay)" : str(b.payment, 60) || "Cash on Delivery",
      lines,
      subtotal,
      deliveryFee,
      handlingFee,
      total,
      ...(pay ? { pay } : {}),
    };
    s.orders.unshift(o);
    return o;
  });
  return json({
    ok: true,
    id: order.id,
    total,
    ...(pay ? { razorpay: { keyId: razorpayKeyId(), orderId: pay.rzpOrderId, amount: Math.round(total * 100), currency: "INR" } } : {}),
  });
}
