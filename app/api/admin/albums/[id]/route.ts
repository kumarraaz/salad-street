import { bad, guard, json, refreshSite } from "@/lib/api";
import { albumFromBody } from "@/lib/albumInput";
import { writeStore } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

/** Edit an event album (title, caption, date, photos). */
export async function PUT(req: Request, { params }: Ctx) {
  const denied = guard(req);
  if (denied) return denied;
  const { id } = await params;
  const a = albumFromBody(await req.json().catch(() => ({})));
  if (typeof a === "string") return bad(a);
  const ok = await writeStore((s) => {
    const x = s.albums.find((y) => y.id === id);
    if (x) {
      x.title = a.title;
      x.caption = a.caption;
      x.photos = a.photos;
      if (a.date) x.date = a.date;
      else delete x.date;
    }
    return !!x;
  });
  if (!ok) return bad("Album not found.", 404);
  refreshSite();
  return json({ ok: true });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = guard(req);
  if (denied) return denied;
  const { id } = await params;
  await writeStore((s) => {
    s.albums = s.albums.filter((x) => x.id !== id);
  });
  refreshSite();
  return json({ ok: true });
}
