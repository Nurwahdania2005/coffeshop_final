"use client";

import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

export default function MenuItemCard({ item, onSelect }: { item: MenuItem; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="group text-left bg-white/60 hover:bg-white border border-espresso-950/10 rounded-xl2 overflow-hidden transition-colors focus-ring flex flex-col"
    >
      {item.image ? (
        <div className="aspect-[4/3] overflow-hidden bg-latte">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
      ) : null}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-lg leading-snug">{item.name}</h3>
          {item.isFeatured && (
            <span className="shrink-0 text-[11px] font-semibold bg-clay/10 text-clay px-2 py-1 rounded-full">
              Favorit
            </span>
          )}
        </div>
        <p className="text-sm text-espresso-950/60 leading-relaxed flex-1">{item.description}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="font-semibold text-clay">{formatRupiah(item.basePrice)}</span>
          <span className="text-sm font-medium text-espresso-950/70 group-hover:text-espresso-950">
            Kustomisasi →
          </span>
        </div>
      </div>
    </button>
  );
}
