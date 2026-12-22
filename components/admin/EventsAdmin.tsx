"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Album } from "@/lib/data";
import { Icon } from "../ui";
import { api } from "./ProductsAdmin";

/* Event albums for the public Events page: a title, a caption, an optional date and photos
   (the first photo is the album cover). */

/* Phone photos are often 3–8 MB: shrink in the browser (longest side 1600 px, WebP) before uploading,
   so they pass the 5 MB limit and load fast on the website. Falls back to the original file if the browser can't. */
async function shrink(f: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    if (k === 1 && f.size < 1_500_000) return f;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.85));
    return out && out.type === "image/webp" ? out : f;
  } catch {
    return f;
  }
}

const fmtDate = (d?: string) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

function AlbumForm({ al, onDone }: { al: Album | null; onDone: () => void }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<string[]>(al?.photos || []);
  const [uploading, setUploading] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  /* Several photos at once: uploaded one after another, each added as soon as it is stored. */
  const upload = async (files: FileList) => {
    setErr("");
    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      setUploading(`Uploading ${i + 1} of ${list.length}…`);
      const small = await shrink(f);
      if (small.size > 5 * 1024 * 1024) {
        setErr(`${f.name} is larger than 5 MB and was skipped.`);
        continue;
      }
      const fd = new FormData();
      fd.append("file", small, f.name.replace(/\.[^.]+$/, "") + (small.type === "image/webp" ? ".webp" : ""));
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd }).catch(() => null);
      if (r?.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const j = await r?.json().catch(() => ({}));
      if (r?.ok && j?.url) setPhotos((cur) => [...cur, j.url]);
      else setErr(`${f.name}: ${j?.error || "upload failed"}`);
    }
    setUploading("");
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setErr("");
    try {
      await api(al ? `/api/admin/albums/${encodeURIComponent(al.id)}` : "/api/admin/albums", al ? "PUT" : "POST", { title: d.title, caption: d.caption, date: d.date, photos });
      router.refresh();
      onDone();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="adm-card adm-form" onSubmit={submit}>
      <h2>{al ? `Edit album: ${al.title}` : "New event album"}</h2>
      <div className="adm-cols">
        <label>
          Album title *
          <input name="title" required maxLength={100} defaultValue={al?.title} placeholder="e.g. Farm Day with Kids" />
        </label>
        <label>
          Event date (optional)
          <input name="date" type="date" defaultValue={al?.date} />
        </label>
      </div>
      <label>
        Caption
        <textarea name="caption" rows={3} maxLength={800} defaultValue={al?.caption} placeholder="A few lines about the event, shown with the album" />
      </label>
      <div className="adm-photo">
        <span className="adm-lbl">Photos * (the first one is the album cover)</span>
        {photos.length ? (
          <ul className="adm-album-photos">
            {photos.map((u, i) => (
              <li key={u}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" width={140} height={105} />
                {i === 0 ? <span className="adm-cover">Cover</span> : null}
                <div>
                  {i > 0 ? (
                    <button type="button" className="adm-btn ghost" onClick={() => setPhotos((cur) => [u, ...cur.filter((x) => x !== u)])}>
                      Make cover
                    </button>
                  ) : null}
                  <button type="button" className="adm-btn ghost danger-t" onClick={() => setPhotos((cur) => cur.filter((x) => x !== u))} aria-label="Remove photo">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="adm-note">No photos yet.</p>
        )}
        <label className="adm-btn ghost adm-upload">
          {uploading || "Add photos"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            disabled={!!uploading}
            onChange={(e) => {
              const fl = e.target.files;
              if (fl?.length) upload(fl).finally(() => (e.target.value = ""));
            }}
          />
        </label>
        <small className="adm-note">JPG, PNG or WebP. Select many photos at once; large phone photos are made smaller automatically.</small>
      </div>
      {err ? (
        <p className="adm-err" role="alert">
          {err}
        </p>
      ) : null}
      <div className="adm-actions">
        <button className="adm-btn primary" type="submit" disabled={busy || !!uploading}>
          {busy ? "Saving…" : al ? "Save album" : "Publish album"}
        </button>
        <button className="adm-btn ghost" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function EventsAdmin({ albums }: { albums: Album[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Album | null | "new">(null);

  const remove = async (a: Album) => {
    if (!confirm(`Delete the album "${a.title}"? Its photos will no longer be shown on the website.`)) return;
    await api(`/api/admin/albums/${encodeURIComponent(a.id)}`, "DELETE").catch(() => null);
    router.refresh();
  };

  return (
    <>
      <div className="adm-head">
        <h1 className="adm-h1">
          <Icon k="sparkle" size={24} /> Events
        </h1>
        {edit === null ? (
          <button className="adm-btn primary" type="button" onClick={() => setEdit("new")}>
            <Icon k="plus" size={16} /> New album
          </button>
        ) : null}
      </div>
      <p className="adm-note">Albums appear on the website&apos;s Events page, newest event first. Each album shows its caption and photos.</p>
      {edit !== null ? <AlbumForm key={edit === "new" ? "new" : edit.id} al={edit === "new" ? null : edit} onDone={() => setEdit(null)} /> : null}
      <div className="adm-card">
        {albums.length ? (
          <div className="adm-soon-grid">
            {albums.map((a) => (
              <figure className="adm-soon" key={a.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.photos[0]} alt="" width={300} height={225} />
                <b>{a.title}</b>
                <small>
                  {[fmtDate(a.date), `${a.photos.length} photo${a.photos.length === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}
                </small>
                {a.caption ? <small className="adm-cap">{a.caption}</small> : null}
                <div className="adm-actions">
                  <button className="adm-btn ghost" type="button" onClick={() => setEdit(a)}>
                    Edit
                  </button>
                  <button className="adm-btn ghost danger-t" type="button" onClick={() => remove(a)}>
                    Delete
                  </button>
                </div>
              </figure>
            ))}
          </div>
        ) : (
          <p className="adm-note">No albums yet. Press “New album” to add photos from an event.</p>
        )}
      </div>
    </>
  );
}
