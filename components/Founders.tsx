"use client";

import Link from "next/link";
import { useState } from "react";
import { FOUNDERS, TEAM, type Founder } from "@/lib/data";
import { Decor, Icon } from "./ui";
import Media from "./Media";

function FounderCard({ f, full }: { f: Founder; full?: boolean }) {
  const [open, setOpen] = useState(!!full);
  return (
    <article className={`founder-card${open ? " open" : ""}${f.img ? "" : " no-photo"}`}>
      {/* Founder photo appears once the client supplies it (FOUNDERS[].img); hidden until then. */}
      {f.img ? <Media src={f.img} label="" alt={"Portrait of " + f.name} cls="founder-photo" /> : null}
      <div className="founder-body">
        <p className="script">A Message from Our Founder</p>
        <h3>{f.title}</h3>
        <p className="founder-by">
          <b>{f.name}</b> · {f.role}
        </p>
        <p>{f.bio}</p>
        {f.bioFull.length ? (
          <div className="founder-more" id={`fm-${f.id}`}>
            <div>
              {f.bioFull.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
              <p className="founder-closing">{f.closing}</p>
            </div>
          </div>
        ) : null}
        <p className="sign" aria-hidden="true">
          {f.name}
        </p>
        <small className="role">{f.role}</small>
        {f.tagline ? <p className="founder-tagline">{f.tagline}</p> : null}
        <div className="founder-actions">
          {f.bioFull.length && !full ? (
            <button className="link-arrow" type="button" aria-expanded={open} aria-controls={`fm-${f.id}`} onClick={() => setOpen((o) => !o)}>
              {open ? "Show less" : "Read the full message"} <Icon k={open ? "chevD" : "arrow"} size={16} />
            </button>
          ) : null}
          {full ? null : (
            <Link className="link-arrow" href="/about">
              Our story <Icon k="arrow" size={16} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

/** `full`: show the whole founder message open (About page); the home page shows the opening with "Read the full message". */
export default function Founders({ cls = "", full = false }: { cls?: string; full?: boolean }) {
  return (
    <section className={`sec founders-sec ${cls}`} aria-labelledby="fd-t">
      <Decor k="leaf" cls="fd-leaf" />
      <div className="wrap">
        <div className="sec-title">
          <p className="eyebrow-s">{FOUNDERS.length === 1 ? "The person behind our food" : "The people behind our food"}</p>
          <h2 id="fd-t">Meet the Founder</h2>
        </div>
        <div className={`founder-grid${FOUNDERS.length === 1 ? " one" : ""}`}>
          {FOUNDERS.map((f) => (
            <FounderCard key={f.id} f={f} full={full} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** "Meet the Team": a photo and name for each member. Appears once TEAM in lib/data.ts has entries. */
export function Team({ cls = "" }: { cls?: string }) {
  if (!TEAM.length) return null;
  return (
    <section className={`sec team-sec ${cls}`} aria-labelledby="tm-t">
      <div className="wrap">
        <div className="sec-title">
          <h2 id="tm-t">Meet the Team</h2>
        </div>
        <ul className="team-grid">
          {TEAM.map((m) => (
            <li className="team-card" key={m.id}>
              <Media src={m.img} label={m.name} alt={`${m.name}${m.role ? `, ${m.role}` : ""}`} cls="team-photo" />
              <b>{m.name}</b>
              {m.role ? <small>{m.role}</small> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
