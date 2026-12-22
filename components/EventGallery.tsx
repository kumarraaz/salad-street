"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./ui";

/** Photo grid for one event album; a tap opens the photo full screen (arrows, swipe-free keys, Esc to close). */
export default function EventGallery({ photos, title }: { photos: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  return (
    <>
      <ul className="ev-grid">
        {photos.map((u, i) => (
          <li key={u}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt={`${title}, photo ${i + 1}`} loading={i < 6 ? "eager" : "lazy"} decoding="async" width={600} height={450} />
            </button>
          </li>
        ))}
      </ul>
      {open != null
        ? createPortal(
            <div className="ev-lb" role="dialog" aria-modal="true" aria-label={`${title}, photo ${open + 1} of ${photos.length}`} onClick={close}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photos[open]} alt={`${title}, photo ${open + 1}`} onClick={(e) => e.stopPropagation()} />
              <button className="ev-lb-x" type="button" onClick={close} aria-label="Close">
                <Icon k="close" size={24} />
              </button>
              {photos.length > 1 ? (
                <>
                  <button className="ev-lb-prev" type="button" onClick={(e) => (e.stopPropagation(), step(-1))} aria-label="Previous photo">
                    <Icon k="chevL" size={26} />
                  </button>
                  <button className="ev-lb-next" type="button" onClick={(e) => (e.stopPropagation(), step(1))} aria-label="Next photo">
                    <Icon k="chevR" size={26} />
                  </button>
                  <span className="ev-lb-n">
                    {open + 1} / {photos.length}
                  </span>
                </>
              ) : null}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
