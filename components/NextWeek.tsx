import { waLink, type SoonItem } from "@/lib/data";
import { CARD_SIZES, srcSetFor } from "@/lib/img";
import { Icon, SecTitle } from "./ui";

/* "Coming Soon Products": same card style as the products, a small badge and a
   "Notify me on WhatsApp" button (to the official number), no Add to Cart. */

function SoonGrid({ id, eyebrow, title, badge, items, cls }: { id: string; eyebrow: string; title: string; badge: string; items: SoonItem[]; cls: string }) {
  if (!items.length) return null;
  return (
    <section className={`sec pk-sec ${cls}`} aria-labelledby={id}>
      <div className="wrap">
        <SecTitle id={id} eyebrow={eyebrow} title={title} />
        <div className="pk-grid">
          {items.map((p) => (
            <article className="pk-card nw-card" key={p.name}>
              <div className="pk-img" style={p.tint ? ({ "--tint": p.tint } as React.CSSProperties) : undefined}>
                {p.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="pk-photo" src={p.img} srcSet={srcSetFor(p.img)} sizes={CARD_SIZES} alt={`${p.name}${p.weight ? ` ${p.weight}` : ""} from Salad Street Farms`} width={900} height={720} loading="lazy" decoding="async" />
                ) : (
                  <span className="pk-ph" aria-hidden="true">
                    <Icon k="leaf" size={56} />
                  </span>
                )}
                <span className="pbadge">{badge}</span>
              </div>
              <div className="pk-body">
                <h3 className="pk-name">{p.name}</h3>
                {p.weight ? <p className="p100">{p.weight}</p> : null}
              </div>
              <a
                className="btn-wa nw-notify"
                href={waLink(`Notify me when ${p.name} is available`)}
                target="_blank"
                rel="noopener"
                aria-label={`Notify me on WhatsApp when ${p.name} is available`}
              >
                <Icon k="wa" size={17} /> <span className="lbl-lg">Notify me on WhatsApp</span>
                <span className="lbl-sm">Notify me</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Coming Soon products are managed in the admin (Coming Soon page). */
export function ComingSoon({ cls = "", items }: { cls?: string; items: SoonItem[] }) {
  const COMING_SOON = items;
  // No new products named yet: show the section with a WhatsApp sign-up instead of product cards.
  if (!COMING_SOON.length)
    return (
      <section className={`sec pk-sec ${cls}`} aria-labelledby="cs-t">
        <div className="wrap cs-empty">
          <SecTitle id="cs-t" eyebrow="New on the Farm" title="Coming Soon Products" />
          <p>New farm-fresh products are on their way. Be the first to know when they arrive.</p>
          <a className="btn btn-solid" href={waLink("Notify me about new Salad Street products")} target="_blank" rel="noopener">
            <Icon k="wa" size={18} /> Notify me on WhatsApp
          </a>
        </div>
      </section>
    );
  return <SoonGrid id="cs-t" eyebrow="New on the Farm" title="Coming Soon Products" badge="Coming Soon" items={COMING_SOON} cls={cls} />;
}
