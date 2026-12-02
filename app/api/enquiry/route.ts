import { clientIp, rateLimit, sameOrigin } from "@/lib/auth";
import { bad, json, phoneOk, str } from "@/lib/api";
import { newId, writeStore } from "@/lib/store";

/** Website enquiry ("Have Any Query?" / Contact form). Saved for the admin "Enquiries" list, so none is lost. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  if (!rateLimit("enquiry:" + clientIp(req), 8, 10 * 60_000)) return bad("Too many requests, please try again later.", 429);
  const b = await req.json().catch(() => ({}));
  const name = str(b.name, 80);
  const email = str(b.email, 120);
  const phone = str(b.phone, 20);
  const type = str(b.type, 60);
  const message = str(b.message, 1500);
  if (!name || !phoneOk(phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !type || message.length < 10) return bad("Please check your details and try again.");
  const item = await writeStore((s) => {
    const e = { id: newId("E"), createdAt: new Date().toISOString(), name, email, phone, type, message, done: false };
    s.enquiries.unshift(e);
    return e;
  });
  return json({ ok: true, id: item.id });
}
