"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONFIG } from "@/lib/data";
import { Decor, Icon } from "./ui";

/** Farm video. With a YouTube id: YouTube's thumbnail first, then the video autoplays (muted, looping) once the section
    is on screen (or on a tap of the play button; never automatically for visitors who prefer reduced motion).
    Without one: the farm photo with a play button for the mp4. */
export function FarmPhotoVideo({ poster, video, alt, youtube }: { poster: string; video: string; alt: string; youtube?: string }) {
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false); // player loaded: fade it in over the thumbnail
  const [thumb, setThumb] = useState(youtube ? `https://i.ytimg.com/vi/${youtube}/maxresdefault.jpg` : poster);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!youtube || !el || !("IntersectionObserver" in window)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPlaying(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [youtube]);

  if (youtube) {
    const src = `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${youtube}&rel=0&modestbranding=1`;
    return (
      <div className="farm-media yt" ref={box}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          srcSet={thumb.includes("maxresdefault") ? `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg 480w, ${thumb} 1280w` : undefined}
          sizes="(max-width: 820px) 92vw, 640px"
          alt={alt}
          loading="lazy"
          decoding="async"
          width={1280}
          height={720}
          // maxresdefault does not exist for every video: fall back to hqdefault, which always does
          onError={() => setThumb(`https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`)}
        />
        {playing ? (
          <iframe
            src={src}
            title="Inside a Modern Hydroponic Polyhouse Farm in India - Salad Street Farms Tour"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className={ready ? "on" : ""}
            onLoad={() => setTimeout(() => setReady(true), 400)}
          />
        ) : (
          <button className="play" type="button" onClick={() => setPlaying(true)} aria-label="Play farm video">
            <Icon k="play" size={30} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="farm-media">
      {playing ? (
        <video src={video} poster={poster} controls autoPlay playsInline muted preload="none" aria-label="Video of the farm (no speech)" />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt={alt} loading="lazy" decoding="async" width={1100} height={720} />
          <button className="play" type="button" onClick={() => setPlaying(true)} aria-label="Play farm video">
            <Icon k="play" size={30} />
          </button>
        </>
      )}
    </div>
  );
}

/** Newsletter sign-up. Posts to CONFIG.formEndpoint when one is configured; otherwise says so honestly. */
export function Newsletter({ cls = "" }: { cls?: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("nl-email") as HTMLInputElement).value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setMsg({ ok: false, t: "Enter a valid email address, like name@example.com." });
      return;
    }
    if (!CONFIG.formEndpoint) {
      setMsg({ ok: false, t: "Newsletter sign-up opens soon. For now, send us a message from the Contact page." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ type: "Newsletter", email, source: location.href }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setMsg({ ok: true, t: "Thanks! You're on the list." });
    } catch {
      setMsg({ ok: false, t: "That didn't go through. Please try again in a moment." });
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className={`newsletter-wrap ${cls}`} aria-labelledby="nl-t">
      <div className="wrap">
        <div className="newsletter">
          <Decor k="carrot" cls="nl-carrot" />
          <Decor k="tomato" cls="nl-tomato" />
          <h2 id="nl-t">Stay Fresh with Salad Street</h2>
          <p>Get healthy recipes, new arrivals and offers straight to your inbox.</p>
          <form className="nl-form" onSubmit={onSubmit} noValidate>
            <label className="sr" htmlFor="nl-email">
              Email address
            </label>
            <input id="nl-email" name="nl-email" type="email" placeholder="Enter your email address" autoComplete="email" />
            <button type="submit" aria-label="Subscribe" disabled={busy}>
              <Icon k="send" size={20} />
            </button>
          </form>
          <p className={`nl-msg${msg ? (msg.ok ? " ok" : " bad") : ""}`} role="status" aria-live="polite">
            {msg?.t}
          </p>
        </div>
      </div>
    </section>
  );
}
