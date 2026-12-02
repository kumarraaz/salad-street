"use client";

import { Icon } from "../ui";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Enquiry } from "@/lib/store";
import { waNumber } from "./OrdersAdmin";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Messages sent through the website enquiry form. Reply on WhatsApp, email or phone, then mark them done. */
export default function EnquiriesAdmin({ list }: { list: Enquiry[] }) {
  const router = useRouter();
  const [showDone, setShowDone] = useState(false);
  const rows = list.filter((n) => showDone || !n.done);

  const call = async (n: Enquiry, method: "PATCH" | "DELETE", body?: unknown) => {
    const r = await fetch(`/api/admin/enquiries/${encodeURIComponent(n.id)}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    if (r?.status === 401) window.location.href = "/admin/login";
    router.refresh();
  };

  return (
    <>
      <div className="adm-head">
        <h1 className="adm-h1">
          <Icon k="mail" size={24} /> Enquiries
        </h1>
        <label className="adm-check">
          <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Show completed
        </label>
      </div>
      <div className="adm-card">
        {rows.length ? (
          <table className="adm-table adm-stack">
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Enquiry</th>
                <th className="r">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((n) => (
                <tr key={n.id} className={n.done ? "is-out" : ""}>
                  <td>{fmt(n.createdAt)}</td>
                  <td data-l="Customer">
                    <b>{n.name}</b>
                    <small>
                      <a href={`tel:${n.phone}`}>{n.phone}</a>
                    </small>
                    <small>
                      <a href={`mailto:${n.email}`}>{n.email}</a>
                    </small>
                  </td>
                  <td data-l="Enquiry">
                    <b>{n.type}</b>
                    <small>{n.message}</small>
                  </td>
                  <td className="r adm-acts">
                    <a className="adm-btn primary" href={`https://wa.me/${waNumber(n.phone)}?text=${encodeURIComponent(`Hi ${n.name}, thank you for contacting Salad Street Farms.`)}`} target="_blank" rel="noopener">
                      WhatsApp customer
                    </a>{" "}
                    <button className="adm-btn ghost" type="button" onClick={() => call(n, "PATCH", { done: !n.done })}>
                      {n.done ? "Reopen" : "Mark done"}
                    </button>{" "}
                    <button className="adm-btn ghost danger-t" type="button" onClick={() => call(n, "DELETE")}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="adm-note">No open enquiries. When a customer submits the website enquiry form, it shows up here.</p>
        )}
      </div>
    </>
  );
}
