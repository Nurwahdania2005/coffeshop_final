"use client";

import { useEffect, useState } from "react";
import { MenuResponse, MenuItem } from "@/lib/types";
import MenuItemCard from "@/components/MenuItemCard";
import MenuItemModal from "@/components/MenuItemModal";

export default function MenuBrowser() {
  const [data, setData] = useState<MenuResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("semua");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    fetch("/api/menu")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat menu");
        return res.json();
      })
      .then((d: MenuResponse) => setData(d))
      .catch((e) => setError(e.message || "Terjadi kesalahan"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container-wrap py-24 text-center text-espresso-950/50">
        Memuat menu...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container-wrap py-24 text-center text-espresso-950/60">
        {error || "Menu belum tersedia."}
      </div>
    );
  }

  const categories = data.categories.filter((c) => c.menuItems.length > 0);
  const visibleCategories =
    activeCategory === "semua" ? categories : categories.filter((c) => c.slug === activeCategory);

  return (
    <div className="container-wrap py-10">
      <div className="flex gap-2 overflow-x-auto pb-2 mb-10 -mx-1 px-1">
        <button
          onClick={() => setActiveCategory("semua")}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors focus-ring ${
            activeCategory === "semua"
              ? "bg-espresso-950 text-cream border-espresso-950"
              : "border-espresso-950/20 hover:border-espresso-950/50"
          }`}
        >
          Semua Menu
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.slug)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors focus-ring ${
              activeCategory === c.slug
                ? "bg-espresso-950 text-cream border-espresso-950"
                : "border-espresso-950/20 hover:border-espresso-950/50"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {visibleCategories.map((cat) => (
        <section key={cat.id} className="mb-14">
          <h2 className="font-display text-2xl font-semibold mb-5">{cat.name}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cat.menuItems.map((item) => (
              <MenuItemCard key={item.id} item={item} onSelect={() => setSelectedItem(item)} />
            ))}
          </div>
        </section>
      ))}

      {selectedItem && (
        <MenuItemModal item={selectedItem} addOns={data.addOns} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
