import { bad, guard, json, refreshSite } from "@/lib/api";
import { albumFromBody } from "@/lib/albumInput";
import { newId, writeStore } from "@/lib/store";

/** Create an event album. */
export async function POST(req: Request) {
  const denied = guard(req);
  if (denied) return denied;
  const a = albumFromBody(await req.json().catch(() => ({})));
  if (typeof a === "string") return bad(a);
  const item = await writeStore((s) => {
    const it = { ...a, id: newId("EV"), createdAt: new Date().toISOString() };
    s.albums.push(it);
    return it;
  });
  refreshSite();
  return json({ ok: true, item });
}
