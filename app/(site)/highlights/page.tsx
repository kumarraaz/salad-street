import type { Metadata } from "next";
import { HIGHLIGHTS } from "@/lib/data";
import { HlArt } from "@/components/Cards";
import { Cta, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Day Highlights",
  description: "A day at Salad Street Farms: live salad bar, fun activities like pottery making, a guided farm tour and Sow & Grow for kids.",
  alternates: { canonical: "/highlights" },
};

export default function HighlightsPage() {
  return (
    <>
      <PageHero title="Day Highlights" sub="A day of fresh food, fun and learning for the whole family." trail={[{ label: "Day Highlights" }]} />
      <section className="sec">
        <div className="wrap hl-page">
          {HIGHLIGHTS.map((h) => (
            <article className="hl-row" id={h.id} key={h.id}>
              <div className="hl-ill">
                <HlArt id={h.id} ill={h.ill} alt={h.title} />
              </div>
              <div>
                <h2>{h.title}</h2>
                <p>{h.text}</p>
                <Cta label="Plan a farm visit" href="/contact" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
