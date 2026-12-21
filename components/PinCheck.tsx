"use client";

import { useState } from "react";
import { checkPin, minOrderFor, type PinResult } from "@/lib/delivery";
import { Icon } from "./ui";

/** Message for a pin code result. */
export function PinMsg({ r }: { r: PinResult }) {
  if (r.status === "empty") return null;
  if (r.status === "invalid") return <p className="pin-msg">Enter a 6-digit pin code.</p>;
  if (r.status === "no")
    return (
      <p className="pin-msg no" role="alert">
        <Icon k="x" size={15} /> Not deliverable to this pin code. We deliver only in Delhi NCR right now.
      </p>
    );
  return (
    <p className="pin-msg ok" role="status">
      <Icon k="check" size={15} /> Yes, we deliver to {r.area} with a minimum order amount of Rs.{minOrderFor(r)}
    </p>
  );
}

/** Stand-alone "Check delivery" box for product pages. */
export default function PinCheck() {
  const [pin, setPin] = useState("");
  return (
    <div className="pin-check">
      <label>
        <span>
          <Icon k="pin" size={15} /> Check delivery
        </span>
        <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="Enter pin code" aria-label="Pin code" maxLength={6} />
      </label>
      <PinMsg r={checkPin(pin)} />
    </div>
  );
}
