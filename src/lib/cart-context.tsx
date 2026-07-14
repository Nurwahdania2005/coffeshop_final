"use client";

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";

export type SelectedVariant = { group: string; option: string; priceDelta: number };
export type SelectedAddOn = { name: string; price: number };

export type CartLine = {
  lineId: string;
  menuItemId: string;
  name: string;
  qty: number;
  unitPrice: number; // basePrice + variant deltas
  selectedVariants: SelectedVariant[];
  selectedAddOns: SelectedAddOn[];
  note: string;
};

type CartState = {
  lines: CartLine[];
  customerName: string;
  phone: string;
  pickupMethod: "ambil" | "diantar";
  address: string;
  paymentMethod: "cod" | "transfer" | "qris";
  notes: string;
};

const STORAGE_KEY = "borcelle-cart-v1";

type CartContextValue = CartState & {
  addLine: (line: Omit<CartLine, "lineId">) => void;
  removeLine: (lineId: string) => void;
  updateQty: (lineId: string, qty: number) => void;
  clearCart: () => void;
  setCustomerName: (v: string) => void;
  setPhone: (v: string) => void;
  setPickupMethod: (v: "ambil" | "diantar") => void;
  setAddress: (v: string) => void;
  setPaymentMethod: (v: "cod" | "transfer" | "qris") => void;
  setNotes: (v: string) => void;
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const defaultState: CartState = {
  lines: [],
  customerName: "",
  phone: "",
  pickupMethod: "ambil",
  address: "",
  paymentMethod: "cod",
  notes: "",
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...defaultState, ...JSON.parse(raw) });
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const addLine: CartContextValue["addLine"] = (line) => {
    setState((s) => ({
      ...s,
      lines: [...s.lines, { ...line, lineId: crypto.randomUUID() }],
    }));
  };

  const removeLine = (lineId: string) =>
    setState((s) => ({ ...s, lines: s.lines.filter((l) => l.lineId !== lineId) }));

  const updateQty = (lineId: string, qty: number) =>
    setState((s) => ({
      ...s,
      lines: s.lines.map((l) => (l.lineId === lineId ? { ...l, qty: Math.max(1, qty) } : l)),
    }));

  const clearCart = () => setState((s) => ({ ...defaultState, customerName: s.customerName }));

  const itemCount = useMemo(() => state.lines.reduce((n, l) => n + l.qty, 0), [state.lines]);
  const subtotal = useMemo(
    () =>
      state.lines.reduce((sum, l) => {
        const addOnsTotal = l.selectedAddOns.reduce((a, ao) => a + ao.price, 0);
        return sum + (l.unitPrice + addOnsTotal) * l.qty;
      }, 0),
    [state.lines]
  );

  const value: CartContextValue = {
    ...state,
    addLine,
    removeLine,
    updateQty,
    clearCart,
    setCustomerName: (v) => setState((s) => ({ ...s, customerName: v })),
    setPhone: (v) => setState((s) => ({ ...s, phone: v })),
    setPickupMethod: (v) => setState((s) => ({ ...s, pickupMethod: v })),
    setAddress: (v) => setState((s) => ({ ...s, address: v })),
    setPaymentMethod: (v) => setState((s) => ({ ...s, paymentMethod: v })),
    setNotes: (v) => setState((s) => ({ ...s, notes: v })),
    itemCount,
    subtotal,
    isDrawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    toggleDrawer: () => setDrawerOpen((v) => !v),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
