import { bad, guard, json, refreshSite } from "@/lib/api";
import { dressingFromBody } from "@/lib/dressingInput";
import { newId, writeStore } from "@/lib/store";

/** Add a dressing (extra offered with products that have "Offer Add Extra Dressing" switched on). */
export async function POST(req: Request) {
  const denied = guard(req);
  if (denied) return denied;
  const d = dressingFromBody(await req.json().catch(() => ({})));
  if (typeof d === "string") return bad(d);
  const item = await writeStore((s) => {
    const it = { ...d, id: newId("D") };
    s.dressings.push(it);
    return it;
  });
  refreshSite();
  return json({ ok: true, item });
}
