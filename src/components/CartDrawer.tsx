"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { formatRupiah } from "@/lib/format";

export default function CartDrawer() {
  const cart = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successCode, setSuccessCode] = useState<string | null>(null);

  const tax = Math.round(cart.subtotal * 0.1);
  const total = cart.subtotal + tax;

  async function handleCheckout() {
    setError("");
    if (!cart.customerName.trim()) {
      setError("Nama pelanggan wajib diisi sebelum checkout.");
      return;
    }
    if (cart.lines.length === 0) {
      setError("Keranjang masih kosong.");
      return;
    }
    if (cart.pickupMethod === "diantar" && !cart.address.trim()) {
      setError("Alamat wajib diisi untuk pesanan yang diantar.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: cart.customerName,
          phone: cart.phone,
          pickupMethod: cart.pickupMethod,
          address: cart.address,
          paymentMethod: cart.paymentMethod,
          notes: cart.notes,
          items: cart.lines.map((l) => ({
            menuItemId: l.menuItemId,
            qty: l.qty,
            selectedVariants: l.selectedVariants,
            selectedAddOns: l.selectedAddOns,
            note: l.note,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat pesanan");

      setSuccessCode(data.orderCode);
      cart.clearCart();
    } catch (e: any) {
      setError(e.message || "Terjadi kesalahan, coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  function closeAndMaybeTrack() {
    const code = successCode;
    setSuccessCode(null);
    cart.closeDrawer();
    if (code) router.push(`/lacak?code=${code}`);
  }

  if (!cart.isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-espresso-950/40" onClick={cart.closeDrawer} />
      <aside className="relative w-full max-w-md h-full bg-cream shadow-soft flex flex-col animate-in slide-in-from-right">
        <div className="flex items-center justify-between px-6 py-5 border-b border-espresso-950/10">
          <div>
            <h2 className="font-display text-xl font-semibold">Pesanan Anda</h2>
            <p className="text-sm text-espresso-950/60">
              {cart.customerName ? `Atas nama ${cart.customerName}` : "Nama pelanggan belum diisi"}
            </p>
          </div>
          <button onClick={cart.closeDrawer} aria-label="Tutup keranjang" className="h-9 w-9 rounded-full hover:bg-espresso-950/5 focus-ring">
            ✕
          </button>
        </div>

        {successCode ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-3">
            <div className="text-4xl">☕</div>
            <h3 className="font-display text-xl font-semibold">Pesanan diterima!</h3>
            <p className="text-sm text-espresso-950/70">
              Kode pesananmu adalah:
            </p>
            <p className="font-display text-2xl font-bold text-clay">{successCode}</p>
            <p className="text-xs text-espresso-950/60">Simpan kode ini untuk melacak status pesananmu.</p>
            <button className="btn-primary mt-4" onClick={closeAndMaybeTrack}>
              Lacak Pesanan Ini
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.lines.length === 0 ? (
                <p className="text-sm text-espresso-950/60 py-10 text-center">
                  Belum ada pesanan. Yuk tambahkan menu favoritmu.
                </p>
              ) : (
                <ul className="space-y-4 mb-6">
                  {cart.lines.map((l) => (
                    <li key={l.lineId} className="border border-espresso-950/10 rounded-xl2 p-3">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm">{l.name}</p>
                          {l.selectedVariants.length > 0 && (
                            <p className="text-xs text-espresso-950/60">
                              {l.selectedVariants.map((v) => v.option).join(", ")}
                            </p>
                          )}
                          {l.selectedAddOns.length > 0 && (
                            <p className="text-xs text-espresso-950/60">
                              + {l.selectedAddOns.map((a) => a.name).join(", ")}
                            </p>
                          )}
                          {l.note && <p className="text-xs italic text-espresso-950/50">"{l.note}"</p>}
                        </div>
                        <button
                          onClick={() => cart.removeLine(l.lineId)}
                          className="text-espresso-950/40 hover:text-clay text-sm h-fit"
                          aria-label={`Hapus ${l.name}`}
                        >
                          Hapus
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2">
                          <button
                            className="h-7 w-7 rounded-full border border-espresso-950/20 text-sm"
                            onClick={() => cart.updateQty(l.lineId, l.qty - 1)}
                          >
                            −
                          </button>
                          <span className="text-sm w-5 text-center">{l.qty}</span>
                          <button
                            className="h-7 w-7 rounded-full border border-espresso-950/20 text-sm"
                            onClick={() => cart.updateQty(l.lineId, l.qty + 1)}
                          >
                            +
                          </button>
                        </div>
                        <span className="font-semibold text-sm">
                          {formatRupiah((l.unitPrice + l.selectedAddOns.reduce((s, a) => s + a.price, 0)) * l.qty)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="space-y-3 border-t border-espresso-950/10 pt-4">
                <div>
                  <label className="text-xs font-semibold text-espresso-950/70">Nama Pelanggan *</label>
                  <input
                    value={cart.customerName}
                    onChange={(e) => cart.setCustomerName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-950/70">No. WhatsApp</label>
                  <input
                    value={cart.phone}
                    onChange={(e) => cart.setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-espresso-950/70">Ambil / Antar</label>
                    <select
                      value={cart.pickupMethod}
                      onChange={(e) => cart.setPickupMethod(e.target.value as "ambil" | "diantar")}
                      className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
                    >
                      <option value="ambil">Ambil di Toko</option>
                      <option value="diantar">Diantar</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-espresso-950/70">Pembayaran</label>
                    <select
                      value={cart.paymentMethod}
                      onChange={(e) => cart.setPaymentMethod(e.target.value as "cod" | "transfer" | "qris")}
                      className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
                    >
                      <option value="cod">Bayar di Tempat</option>
                      <option value="transfer">Transfer Bank</option>
                      <option value="qris">QRIS</option>
                    </select>
                  </div>
                </div>
                {cart.pickupMethod === "diantar" && (
                  <div>
                    <label className="text-xs font-semibold text-espresso-950/70">Alamat Pengantaran *</label>
                    <textarea
                      value={cart.address}
                      onChange={(e) => cart.setAddress(e.target.value)}
                      rows={2}
                      className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-semibold text-espresso-950/70">Catatan (opsional)</label>
                  <textarea
                    value={cart.notes}
                    onChange={(e) => cart.setNotes(e.target.value)}
                    rows={2}
                    placeholder="Contoh: jangan pakai sedotan"
                    className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-espresso-950/10 px-6 py-5 space-y-2 bg-latte/30">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatRupiah(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-espresso-950/60">
                <span>Pajak (10%)</span>
                <span>{formatRupiah(tax)}</span>
              </div>
              <div className="flex justify-between font-display font-semibold text-lg">
                <span>Total</span>
                <span>{formatRupiah(total)}</span>
              </div>

              {error && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={cart.clearCart}
                  disabled={cart.lines.length === 0}
                  className="btn-outline flex-1 disabled:opacity-40"
                >
                  Kosongkan
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={submitting || cart.lines.length === 0}
                  className="btn-primary flex-1"
                >
                  {submitting ? "Memproses..." : "Checkout"}
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
