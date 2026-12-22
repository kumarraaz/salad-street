import type { Metadata } from "next";
import Link from "next/link";
import { getAlbums } from "@/lib/store";
import { CtaRow, Icon, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Events",
  description: "Photos from Salad Street Farms events: farm days, workshops and more.",
  alternates: { canonical: "/events" },
};

const fmtDate = (d?: string) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "");

export default async function EventsPage() {
  const albums = await getAlbums();
  return (
    <>
      <PageHero title="Events" sub="Moments from our farm days, workshops and community events." trail={[{ label: "Events" }]} />
      <section className="sec">
        <div className="wrap">
          {albums.length ? (
            <ul className="ev-albums">
              {albums.map((a) => (
                <li key={a.id}>
                  <Link className="ev-card" href={`/events/${a.id}`}>
                    <span className="ev-cover">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.photos[0]} alt="" width={800} height={600} loading="lazy" decoding="async" />
                      <span className="ev-count">
                        <Icon k="grid" size={14} /> {a.photos.length} photo{a.photos.length === 1 ? "" : "s"}
                      </span>
                    </span>
                    <span className="ev-body">
                      {a.date ? <small>{fmtDate(a.date)}</small> : null}
                      <b>{a.title}</b>
                      {a.caption ? <span className="ev-cap">{a.caption}</span> : null}
                      <span className="link-arrow">
                        View album <Icon k="arrow" size={16} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ev-empty">Photos from our events are coming soon. Follow us for updates, or plan a farm visit with us.</p>
          )}
          <CtaRow label="Plan a farm visit" href="/contact" />
        </div>
      </section>
    </>
  );
}
