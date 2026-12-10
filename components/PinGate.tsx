"use client";

import { useEffect, useRef, useState } from "react";
import { checkPin } from "@/lib/delivery";
import { PinMsg } from "./PinCheck";
import { Icon } from "./ui";

/** Popup shown when a customer taps Add to Cart before we know they are in our delivery area.
    Delhi NCR pin codes: "delivery available" and the item is added. Any other pin code: "not available". */
export default function PinGate({ name, onClose, onConfirm }: { name: string; onClose: () => void; onConfirm: (pin: string) => void }) {
  const [pin, setPin] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const res = checkPin(pin);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="rc-scrim pg-scrim" onClick={onClose}>
      <div className="rc-modal pg-modal" role="dialog" aria-modal="true" aria-labelledby="pg-title" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn rc-close" type="button" onClick={onClose} aria-label="Close">
          <Icon k="close" size={22} />
        </button>
        <h3 id="pg-title" className="story-sub">
          Check delivery
        </h3>
        <form
          className="pg-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (res.status === "ok") onConfirm(pin);
          }}
        >
          <p>
            Enter your pin code to see if we deliver to you before adding <b>{name}</b> to your cart.
          </p>
          <label>
            Pin code
            <input
              ref={input}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              placeholder="e.g. 110001"
              aria-describedby="pg-msg"
            />
          </label>
          <div id="pg-msg" aria-live="polite">
            <PinMsg r={res} />
          </div>
          {res.status === "ok" ? (
            <button className="btn btn-solid" type="submit">
              <Icon k="cart" size={18} /> Add to Cart
            </button>
          ) : res.status === "no" ? (
            <button className="btn btn-outline" type="button" onClick={onClose}>
              Close
            </button>
          ) : (
            <button className="btn btn-solid" type="submit" disabled>
              Enter a 6-digit pin code
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
