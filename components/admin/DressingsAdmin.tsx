"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Dressing } from "@/lib/data";
import { Icon } from "../ui";

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Please log in again");
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Could not save.");
}

/** Dressings offered as "Add Extra Dressing" in the cart, for products with that option switched on (Products page). */
export default function DressingsAdmin({ items }: { items: Dressing[] }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr("");
    try {
      await fn();
      router.refresh();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
    run(async () => {
      await call("/api/admin/dressings", "POST", { name: d.name, price: d.price });
      f.reset();
    });
  };
  const save = (it: Dressing, e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    run(() => call(`/api/admin/dressings/${encodeURIComponent(it.id)}`, "PUT", { name: d.name, price: d.price }));
  };

  return (
    <>
      <div className="adm-head">
        <h1 className="adm-h1">
          <Icon k="drop" size={24} /> Dressings
        </h1>
      </div>
      <p className="adm-note">
        These appear as optional “Add Extra Dressing” choices in the cart, for products that have the option switched on (Products → edit → “Offer Add Extra Dressing”). Until you add a dressing here, the option stays hidden.
      </p>
      {err ? (
        <p className="adm-err" role="alert">
          {err}
        </p>
      ) : null}
      <div className="adm-card">
        {items.length ? (
          <div className="adm-dress">
            {items.map((it) => (
              <form key={it.id + it.name + it.price} className="adm-dress-row" onSubmit={(e) => save(it, e)}>
                <input name="name" defaultValue={it.name} required maxLength={60} aria-label="Dressing name" />
                <input name="price" defaultValue={it.price} required type="number" min={0} step="0.01" inputMode="decimal" aria-label="Price in rupees" />
                <button className="adm-btn primary" type="submit" disabled={busy}>
                  Save
                </button>
                <button className="adm-btn ghost danger-t" type="button" disabled={busy} onClick={() => run(() => call(`/api/admin/dressings/${encodeURIComponent(it.id)}`, "DELETE"))}>
                  Remove
                </button>
              </form>
            ))}
          </div>
        ) : (
          <p className="adm-note">No dressings yet.</p>
        )}
        <form className="adm-dress-row add" onSubmit={add}>
          <input name="name" required maxLength={60} placeholder="Dressing name, e.g. Honey Mustard" aria-label="New dressing name" />
          <input name="price" required type="number" min={0} step="0.01" inputMode="decimal" placeholder="Price ₹" aria-label="New dressing price in rupees" />
          <button className="adm-btn primary" type="submit" disabled={busy}>
            Add dressing
          </button>
        </form>
      </div>
    </>
  );
}
