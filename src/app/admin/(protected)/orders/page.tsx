"use client";

import { useEffect, useState } from "react";
import { formatRupiah, STATUS_LABEL } from "@/lib/format";

type OrderItem = {
  id: string;
  menuName: string;
  qty: number;
  selectedVariants: { group: string; option: string }[];
  selectedAddOns: { name: string; price: number }[];
  itemSubtotal: number;
};

type Order = {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  pickupMethod: string;
  paymentMethod: string;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

const STATUS_OPTIONS = ["diproses", "siap", "selesai", "batal"];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("semua");
  const [expanded, setExpanded] = useState<string | null>(null);

  function load() {
    fetch("/api/admin/orders")
      .then((res) => res.json())
      .then(setOrders)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function updateStatus(id: string, status: string) {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  const visible = filter === "semua" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="font-display text-2xl font-semibold">Pesanan</h1>
        <div className="flex gap-2 flex-wrap">
          {["semua", ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                filter === s ? "bg-espresso-950 text-cream border-espresso-950" : "border-espresso-950/20"
              }`}
            >
              {s === "semua" ? "Semua" : STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-espresso-950/50">Memuat...</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-espresso-950/50">Tidak ada pesanan.</p>
      ) : (
        <div className="space-y-3">
          {visible.map((o) => (
            <div key={o.id} className="bg-white rounded-xl2 border border-espresso-950/10 overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left"
                onClick={() => setExpanded(expanded === o.id ? null : o.id)}
              >
                <div>
                  <p className="font-semibold text-sm">
                    {o.orderCode} · {o.customerName}
                  </p>
                  <p className="text-xs text-espresso-950/50 mt-0.5">
                    {new Date(o.createdAt).toLocaleString("id-ID")} ·{" "}
                    {o.pickupMethod === "diantar" ? "Diantar" : "Ambil di toko"} · {formatRupiah(o.total)}
                  </p>
                </div>
                <select
                  value={o.status}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  className="text-xs font-semibold border border-espresso-950/20 rounded-full px-3 py-1.5 bg-white"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </button>

              {expanded === o.id && (
                <div className="border-t border-espresso-950/10 px-5 py-4 bg-latte/20">
                  <p className="text-xs text-espresso-950/50 mb-2">
                    Telp: {o.phone || "-"} · Bayar: {o.paymentMethod.toUpperCase()}
                  </p>
                  <ul className="space-y-2">
                    {o.items.map((it) => (
                      <li key={it.id} className="text-sm">
                        <div className="flex justify-between">
                          <span>
                            {it.qty}× {it.menuName}
                          </span>
                          <span>{formatRupiah(it.itemSubtotal)}</span>
                        </div>
                        {it.selectedVariants.length > 0 && (
                          <p className="text-xs text-espresso-950/50">
                            {it.selectedVariants.map((v) => v.option).join(", ")}
                          </p>
                        )}
                        {it.selectedAddOns.length > 0 && (
                          <p className="text-xs text-espresso-950/50">
                            + {it.selectedAddOns.map((a) => a.name).join(", ")}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
