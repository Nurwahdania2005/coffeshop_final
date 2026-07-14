"use client";

import { useMemo, useState } from "react";
import { MenuItem, AddOn } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/lib/cart-context";

export default function MenuItemModal({
  item,
  addOns,
  onClose,
}: {
  item: MenuItem;
  addOns: AddOn[];
  onClose: () => void;
}) {
  const cart = useCart();
  const [selections, setSelections] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const g of item.variantGroups) {
      const def = g.options.find((o) => o.isDefault) || g.options[0];
      if (def) initial[g.id] = def.id;
    }
    return initial;
  });
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);

  const chosenVariants = useMemo(
    () =>
      item.variantGroups.map((g) => {
        const optId = selections[g.id];
        const opt = g.options.find((o) => o.id === optId);
        return { group: g.name, option: opt?.name || "", priceDelta: opt?.priceDelta || 0 };
      }),
    [selections, item.variantGroups]
  );

  const chosenAddOns = useMemo(
    () => addOns.filter((a) => selectedAddOnIds.includes(a.id)).map((a) => ({ name: a.name, price: a.price })),
    [selectedAddOnIds, addOns]
  );

  const unitPrice = item.basePrice + chosenVariants.reduce((s, v) => s + v.priceDelta, 0);
  const addOnsTotal = chosenAddOns.reduce((s, a) => s + a.price, 0);
  const lineTotal = (unitPrice + addOnsTotal) * qty;

  function toggleAddOn(id: string) {
    setSelectedAddOnIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleAdd() {
    cart.addLine({
      menuItemId: item.id,
      name: item.name,
      qty,
      unitPrice,
      selectedVariants: chosenVariants,
      selectedAddOns: chosenAddOns,
      note,
    });
    setAdded(true);
    setTimeout(() => {
      onClose();
      cart.openDrawer();
    }, 500);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-espresso-950/50" onClick={onClose} />
      <div className="relative bg-cream w-full sm:max-w-lg sm:rounded-xl2 rounded-t-xl2 max-h-[90vh] overflow-y-auto shadow-soft">
        {item.image && (
          <div className="aspect-[16/9] w-full overflow-hidden sm:rounded-t-xl2">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="sticky top-0 bg-cream flex items-start justify-between px-6 pt-6 pb-3 border-b border-espresso-950/10">
          <div>
            <h3 className="font-display text-xl font-semibold">{item.name}</h3>
            <p className="text-sm text-espresso-950/60 mt-1">{item.description}</p>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="h-9 w-9 rounded-full hover:bg-espresso-950/5 shrink-0 focus-ring">
            ✕
          </button>
        </div>

        <div className="px-6 py-4 space-y-6">
          {item.variantGroups.map((g) => (
            <div key={g.id}>
              <p className="font-semibold text-sm mb-2">
                {g.name} {g.required && <span className="text-clay">*</span>}
              </p>
              <div className="flex flex-wrap gap-2">
                {g.options.map((o) => {
                  const active = selections[g.id] === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => setSelections((s) => ({ ...s, [g.id]: o.id }))}
                      className={`px-4 py-2 rounded-full text-sm border transition-colors focus-ring ${
                        active
                          ? "bg-espresso-950 text-cream border-espresso-950"
                          : "border-espresso-950/20 hover:border-espresso-950/50"
                      }`}
                    >
                      {o.name}
                      {o.priceDelta > 0 && (
                        <span className={active ? "text-cream/70" : "text-espresso-950/50"}> (+{formatRupiah(o.priceDelta)})</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {addOns.length > 0 && (
            <div>
              <p className="font-semibold text-sm mb-2">Add-ons (opsional)</p>
              <div className="grid grid-cols-2 gap-2">
                {addOns.map((a) => {
                  const active = selectedAddOnIds.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      onClick={() => toggleAddOn(a.id)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-sm text-left transition-colors focus-ring ${
                        active ? "bg-latte border-clay" : "border-espresso-950/15 hover:border-espresso-950/40"
                      }`}
                    >
                      <span>{a.name}</span>
                      <span className="text-espresso-950/60">+{formatRupiah(a.price)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="font-semibold text-sm mb-2 block">Catatan untuk item ini (opsional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Contoh: es sedikit, gula terpisah"
              className="w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm bg-white focus-ring"
            />
          </div>
        </div>

        <div className="sticky bottom-0 bg-cream border-t border-espresso-950/10 px-6 py-4 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <button
              className="h-9 w-9 rounded-full border border-espresso-950/20"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
            >
              −
            </button>
            <span className="w-5 text-center font-semibold">{qty}</span>
            <button
              className="h-9 w-9 rounded-full border border-espresso-950/20"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Tambah jumlah"
            >
              +
            </button>
          </div>
          <button onClick={handleAdd} className="btn-primary flex-1">
            {added ? "Ditambahkan ✓" : `Tambah ke Keranjang · ${formatRupiah(lineTotal)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
