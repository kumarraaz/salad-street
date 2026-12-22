import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAlbums } from "@/lib/store";
import { CtaRow, PageHero } from "@/components/ui";
import EventGallery from "@/components/EventGallery";

const fmtDate = (d?: string) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "");

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const a = (await getAlbums()).find((x) => x.id === id);
  return a
    ? { title: `${a.title} · Events`, description: a.caption.slice(0, 160) || `Photos from ${a.title} at Salad Street Farms.`, alternates: { canonical: `/events/${a.id}` } }
    : {};
}

export default async function AlbumPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = (await getAlbums()).find((x) => x.id === id);
  if (!a) notFound();
  return (
    <>
      <PageHero title={a.title} sub={a.date ? fmtDate(a.date) : ""} trail={[{ label: "Events", href: "/events" }, { label: a.title }]} />
      <section className="sec">
        <div className="wrap">
          {a.caption ? <p className="ev-caption">{a.caption}</p> : null}
          <EventGallery photos={a.photos} title={a.title} />
          <CtaRow label="All events" href="/events" />
        </div>
      </section>
    </>
  );
}
