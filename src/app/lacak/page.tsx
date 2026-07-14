"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatRupiah, STATUS_LABEL } from "@/lib/format";

type OrderItem = {
  id: string;
  menuName: string;
  qty: number;
  selectedVariants: { group: string; option: string }[];
  selectedAddOns: { name: string; price: number }[];
  note: string;
  itemSubtotal: number;
};

type Order = {
  orderCode: string;
  customerName: string;
  status: string;
  pickupMethod: string;
  paymentMethod: string;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

const STEPS = ["diproses", "siap", "selesai"];

function TrackForm() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("code") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(c: string) {
    if (!c.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(c.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Pesanan tidak ditemukan");
      setOrder(data);
    } catch (e: any) {
      setError(e.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (params.get("code")) search(params.get("code")!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div>
      <div className="bg-latte/40 border-b border-espresso-950/10">
        <div className="container-wrap py-12">
          <h1 className="font-display text-3xl md:text-4xl font-semibold">Lacak Pesanan</h1>
          <p className="text-espresso-950/60 mt-2">Masukkan kode pesanan untuk melihat status terbaru.</p>
        </div>
      </div>

      <div className="container-wrap py-12 max-w-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search(code);
          }}
          className="flex gap-2"
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Contoh: BCS-260714-AB12"
            className="flex-1 rounded-lg border border-espresso-950/20 px-4 py-3 text-sm bg-white focus-ring uppercase"
          />
          <button className="btn-primary" disabled={loading}>
            {loading ? "Mencari..." : "Cari"}
          </button>
        </form>

        {error && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-4 py-3 mt-4">{error}</p>}

        {order && (
          <div className="mt-8 border border-espresso-950/10 rounded-xl2 p-6 bg-white/60">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs text-espresso-950/50">Kode Pesanan</p>
                <p className="font-display font-semibold text-lg">{order.orderCode}</p>
              </div>
              <span className="text-xs font-semibold bg-clay/10 text-clay px-3 py-1.5 rounded-full">
                {STATUS_LABEL[order.status] || order.status}
              </span>
            </div>

            {order.status !== "batal" && (
              <div className="flex items-center mb-8">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex items-center flex-1 last:flex-none">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        i <= stepIndex ? "bg-espresso-950 text-cream" : "bg-espresso-950/10 text-espresso-950/40"
                      }`}
                    >
                      {i + 1}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`h-0.5 flex-1 mx-1 ${i < stepIndex ? "bg-espresso-950" : "bg-espresso-950/10"}`} />
                    )}
                  </div>
                ))}
              </div>
            )}

            <p className="text-sm mb-1">
              Atas nama <span className="font-semibold">{order.customerName}</span>
            </p>
            <p className="text-xs text-espresso-950/50 mb-5">
              {order.pickupMethod === "diantar" ? "Diantar ke alamat" : "Ambil di toko"} ·{" "}
              {new Date(order.createdAt).toLocaleString("id-ID")}
            </p>

            <ul className="space-y-3 mb-5">
              {order.items.map((it) => (
                <li key={it.id} className="text-sm border-b border-espresso-950/5 pb-3 last:border-0">
                  <div className="flex justify-between">
                    <span className="font-medium">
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

            <div className="flex justify-between font-display font-semibold text-lg pt-3 border-t border-espresso-950/10">
              <span>Total</span>
              <span>{formatRupiah(order.total)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LacakPage() {
  return (
    <Suspense fallback={<div className="container-wrap py-24 text-center">Memuat...</div>}>
      <TrackForm />
    </Suspense>
  );
}
