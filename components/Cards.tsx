import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { HIGHLIGHTS, type Blog } from "@/lib/data";
import { ILL } from "@/lib/svg";
import { Icon, RawSvg } from "./ui";
import Media from "./Media";

/** Real photo for a highlight once /public/images/highlights/<id>.webp exists (checked at build time); the artwork is shown until then. */
export function HlArt({ id, ill, alt }: { id: string; ill: string; alt: string }) {
  const photo = `/images/highlights/${id}.webp`;
  if (fs.existsSync(path.join(process.cwd(), "public", photo)))
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        className="hl-photo"
        src={photo}
        srcSet={`${photo.replace(/\.webp$/, "-600.webp")} 600w, ${photo} 1200w`}
        sizes="(max-width: 560px) 92vw, (max-width: 1080px) 46vw, 300px"
        alt={alt}
        width={1200}
        height={540}
        loading="lazy"
        decoding="async"
      />
    );
  return <RawSvg html={ILL[ill]} />;
}

export function HighlightCards() {
  return (
    <div className="hl-grid">
      {HIGHLIGHTS.map((h) => (
        <article className={`hl-card hl-${h.id}`} key={h.id}>
          <div className="hl-ill">
            <HlArt id={h.id} ill={h.ill} alt={h.title} />
          </div>
          <div className="hl-meta">
            <span className="ic-circle">
              <Icon k={h.icon} size={24} />
            </span>
            <div>
              <h3>{h.title}</h3>
              <p>{h.text}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function BlogCard({ b }: { b: Blog }) {
  return (
    <article className="bcard">
      <Link href={`/blog/${b.slug}`} tabIndex={-1} aria-hidden="true">
        <Media src={b.img} label={"Blog cover · " + b.title} alt="" />
      </Link>
      <div className="bbody">
        <h3>
          <Link href={`/blog/${b.slug}`}>{b.title}</Link>
        </h3>
        <p>{b.excerpt}</p>
        <Link className="link-arrow" href={`/blog/${b.slug}`} aria-label={`Read more: ${b.title}`}>
          Read More <Icon k="arrow" size={16} />
        </Link>
      </div>
    </article>
  );
}
