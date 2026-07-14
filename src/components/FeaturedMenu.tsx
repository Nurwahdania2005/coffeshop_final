"use client";

import { useEffect, useState } from "react";
import { MenuResponse, MenuItem } from "@/lib/types";
import MenuItemCard from "@/components/MenuItemCard";
import MenuItemModal from "@/components/MenuItemModal";

export default function FeaturedMenu() {
  const [data, setData] = useState<MenuResponse | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    fetch("/api/menu")
      .then((res) => res.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) return null;

  const featured = data.categories.flatMap((c) => c.menuItems).filter((m) => m.isFeatured).slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section className="container-wrap py-20">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-clay font-semibold text-sm mb-1">Paling Dicari</p>
          <h2 className="font-display text-3xl font-semibold">Menu Favorit</h2>
        </div>
        <a href="/menu" className="btn-outline hidden sm:inline-flex">
          Lihat Semua Menu
        </a>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {featured.map((item) => (
          <MenuItemCard key={item.id} item={item} onSelect={() => setSelectedItem(item)} />
        ))}
      </div>
      {selectedItem && (
        <MenuItemModal item={selectedItem} addOns={data.addOns} onClose={() => setSelectedItem(null)} />
      )}
    </section>
  );
}
