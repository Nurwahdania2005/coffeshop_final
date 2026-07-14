"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatRupiah, STATUS_LABEL } from "@/lib/format";

type Order = {
  id: string;
  orderCode: string;
  customerName: string;
  status: string;
  total: number;
  createdAt: string;
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((res) => res.json())
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toDateString();
  const todaysOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const revenueToday = todaysOrders
    .filter((o) => o.status !== "batal")
    .reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "diproses").length;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-6">Dashboard</h1>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Pesanan Hari Ini" value={todaysOrders.length.toString()} />
        <StatCard label="Pendapatan Hari Ini" value={formatRupiah(revenueToday)} />
        <StatCard label="Menunggu Diproses" value={pending.toString()} />
      </div>

      <div className="bg-white rounded-xl2 border border-espresso-950/10 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-espresso-950/10">
          <h2 className="font-display font-semibold">Pesanan Terbaru</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-clay hover:underline">
            Lihat Semua
          </Link>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-espresso-950/50">Memuat...</p>
        ) : orders.length === 0 ? (
          <p className="p-6 text-sm text-espresso-950/50">Belum ada pesanan.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-espresso-950/50 border-b border-espresso-950/10">
              <tr>
                <th className="px-5 py-3 font-medium">Kode</th>
                <th className="px-5 py-3 font-medium">Pelanggan</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id} className="border-b border-espresso-950/5 last:border-0">
                  <td className="px-5 py-3 font-medium">{o.orderCode}</td>
                  <td className="px-5 py-3">{o.customerName}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-semibold bg-clay/10 text-clay px-2.5 py-1 rounded-full">
                      {STATUS_LABEL[o.status] || o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">{formatRupiah(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl2 border border-espresso-950/10 p-5">
      <p className="text-xs text-espresso-950/50 mb-1">{label}</p>
      <p className="font-display text-2xl font-semibold">{value}</p>
    </div>
  );
}
