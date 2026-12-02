import { bad, guard, json, refreshSite } from "@/lib/api";
import { dressingFromBody } from "@/lib/dressingInput";
import { writeStore } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const denied = guard(req);
  if (denied) return denied;
  const { id } = await params;
  const d = dressingFromBody(await req.json().catch(() => ({})));
  if (typeof d === "string") return bad(d);
  const ok = await writeStore((s) => {
    const x = s.dressings.find((y) => y.id === id);
    if (x) Object.assign(x, d);
    return !!x;
  });
  if (!ok) return bad("Dressing not found.", 404);
  refreshSite();
  return json({ ok: true });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = guard(req);
  if (denied) return denied;
  const { id } = await params;
  await writeStore((s) => {
    s.dressings = s.dressings.filter((x) => x.id !== id);
  });
  refreshSite();
  return json({ ok: true });
}
