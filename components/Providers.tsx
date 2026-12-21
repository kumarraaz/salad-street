"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { cartProduct, inStock, unitPrice, type Dressing, type Product } from "@/lib/data";
import { checkPin } from "@/lib/delivery";
import PinGate from "./PinGate";

type ToastAction = { label: string; run: () => void };
type ToastState = { text: string; action?: ToastAction; show: boolean };
/** extras = the dressings chosen for this line; lineTotal includes them. */
type CartLine = { p: Product; q: number; extras: Dressing[]; lineTotal: number | null };

type Ctx = {
  /** Live product list (from the admin-managed store). */
  products: Product[];
  items: Record<string, number>;
  /** Razorpay online payment is configured (server env keys set). */
  payOnline: boolean;
  /** Dressings offered by the shop (admin-managed). */
  dressings: Dressing[];
  /** Choose / un-choose a dressing for a cart line. */
  toggleExtra: (lineId: string, dressingId: string) => void;
  lines: CartLine[];
  count: number;
  total: number;
  /** Adds to the cart and returns true, or (no deliverable pin code saved yet) opens the delivery check popup and returns false. */
  add: (id: string, q?: number) => boolean;
  /** The customer's checked Delhi NCR pin code ("" until checked). */
  savedPin: string;
  /** Save a deliverable pin code (from the cart's pin code box). */
  savePin: (pin: string) => void;
  set: (id: string, q: number) => void;
  wish: string[];
  toggleWish: (id: string) => boolean;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toast: (text: string, action?: ToastAction) => void;
  toastState: ToastState;
  hideToast: () => void;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp must be used inside <Providers>");
  return c;
};

export default function Providers({ children, products, dressings, payOnline = false }: { children: ReactNode; products: Product[]; dressings: Dressing[]; payOnline?: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<Record<string, number>>({});
  const [extras, setExtras] = useState<Record<string, string[]>>({});
  const [wish, setWish] = useState<string[]>([]);
  const [savedPin, setSavedPin] = useState("");
  const [gate, setGate] = useState<{ id: string; q: number } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastState, setToastState] = useState<ToastState>({ text: "", show: false });
  const lastFocus = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Load the saved cart after mount (keeps server and client markup identical on first paint).
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("ss-cart") || "{}"));
      setExtras(JSON.parse(localStorage.getItem("ss-extras") || "{}"));
      const sp = localStorage.getItem("ss-pin") || "";
      if (checkPin(sp).status === "ok") setSavedPin(sp);
      setWish(JSON.parse(localStorage.getItem("ss-wish") || "[]"));
    } catch {
      /* ignore */
    }
  }, []);

  const persist = (next: Record<string, number>) => {
    try {
      localStorage.setItem("ss-cart", JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const addNow = useCallback((id: string, q = 1) => {
    setItems((cur) => {
      const next = { ...cur, [id]: (cur[id] || 0) + q };
      persist(next);
      return next;
    });
  }, []);

  const savePin = useCallback((pin: string) => {
    if (checkPin(pin).status !== "ok") return;
    try {
      localStorage.setItem("ss-pin", pin);
    } catch {
      /* ignore */
    }
    setSavedPin(pin);
  }, []);

  /** Add to cart, once we know the customer is in our delivery area (asked once, then remembered in this browser). */
  const add = useCallback(
    (id: string, q = 1) => {
      if (savedPin) {
        addNow(id, q);
        return true;
      }
      setGate({ id, q });
      return false;
    },
    [savedPin, addNow],
  );

  const persistExtras = (next: Record<string, string[]>) => {
    try {
      localStorage.setItem("ss-extras", JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const set = useCallback((id: string, q: number) => {
    setItems((cur) => {
      const next = { ...cur };
      if (q <= 0) delete next[id];
      else next[id] = q;
      persist(next);
      return next;
    });
    // A removed line forgets its dressings.
    if (q <= 0)
      setExtras((cur) => {
        if (!(id in cur)) return cur;
        const next = { ...cur };
        delete next[id];
        persistExtras(next);
        return next;
      });
  }, []);

  const toggleExtra = useCallback((lineId: string, dressingId: string) => {
    setExtras((cur) => {
      const has = (cur[lineId] || []).includes(dressingId);
      const list = has ? (cur[lineId] || []).filter((x) => x !== dressingId) : [...(cur[lineId] || []), dressingId];
      const next = { ...cur, [lineId]: list };
      persistExtras(next);
      return next;
    });
  }, []);

  /** Wishlist (saved in this browser). Returns true when the product is now saved. */
  const toggleWish = useCallback(
    (id: string) => {
      const saved = !wish.includes(id);
      const next = saved ? [...wish, id] : wish.filter((x) => x !== id);
      setWish(next);
      try {
        localStorage.setItem("ss-wish", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return saved;
    },
    [wish],
  );

  const lines = useMemo<CartLine[]>(
    () =>
      Object.entries(items)
        .map(([id, q]) => ({ p: cartProduct(id, products) as Product, q }))
        // Products switched to "out of stock" in the admin drop out of the cart.
        .filter((l) => l.p && inStock(l.p))
        .map(({ p, q }) => {
          // Only dressings that still exist, and only for products that offer them.
          const ex = p.dressing ? (extras[p.id] || []).map((d) => dressings.find((x) => x.id === d)).filter((d): d is Dressing => !!d) : [];
          const u = unitPrice(p, ex);
          return { p, q, extras: ex, lineTotal: u == null ? null : u * q };
        }),
    [items, products, extras, dressings],
  );
  const count = useMemo(() => lines.reduce((s, l) => s + l.q, 0), [lines]);
  const total = useMemo(() => lines.reduce((s, l) => s + (l.lineTotal ?? 0), 0), [lines]);

  const openCart = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setCartOpen(true);
    document.body.classList.add("cart-open");
    document.body.style.overflow = "hidden";
    setTimeout(() => document.querySelector<HTMLElement>("#drawer [data-close-cart]")?.focus(), 50);
  }, []);

  const closeCart = useCallback(() => {
    if (!document.body.classList.contains("cart-open")) return;
    document.body.classList.remove("cart-open");
    document.body.style.overflow = "";
    setCartOpen(false);
    lastFocus.current?.focus?.();
  }, []);

  const hideToast = useCallback(() => setToastState((t) => ({ ...t, show: false })), []);
  const toast = useCallback((text: string, action?: ToastAction) => {
    setToastState({ text, action, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastState((t) => ({ ...t, show: false })), 3800);
  }, []);

  // Escape closes the cart; Tab is trapped inside the open cart drawer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
      if (e.key === "Tab" && document.body.classList.contains("cart-open")) {
        const drawer = document.getElementById("drawer");
        if (!drawer) return;
        const f = [...drawer.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeCart]);

  // Links whose real destination (social, phone, WhatsApp) has not been supplied yet.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const miss = (e.target as HTMLElement).closest<HTMLElement>("[data-missing]");
      if (!miss) return;
      e.preventDefault();
      const social = miss.dataset.missing === "social";
      toast(
        social ? "Social link not added yet." : "Contact details are being confirmed. Use the enquiry form for now.",
        social ? undefined : { label: "Open form", run: () => router.push("/contact") },
      );
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [toast, router]);

  const value: Ctx = {
    products,
    items,
    lines,
    count,
    total,
    savedPin,
    savePin,
    payOnline,
    dressings,
    toggleExtra,
    add,
    set,
    wish,
    toggleWish,
    cartOpen,
    openCart,
    closeCart,
    toast,
    toastState,
    hideToast,
  };
  const gateName = gate ? (cartProduct(gate.id, products)?.name ?? "this item") : "";
  const confirmPin = (pin: string) => {
    if (!gate) return;
    try {
      localStorage.setItem("ss-pin", pin);
    } catch {
      /* ignore */
    }
    setSavedPin(pin);
    addNow(gate.id, gate.q);
    setGate(null);
    toast(`${gate.q > 1 ? `${gate.q} × ` : ""}${gateName} added to cart`, { label: "View cart", run: openCart });
  };
  return (
    <AppCtx.Provider value={value}>
      {children}
      {gate ? <PinGate name={gateName} onClose={() => setGate(null)} onConfirm={confirmPin} /> : null}
    </AppCtx.Provider>
  );
}
