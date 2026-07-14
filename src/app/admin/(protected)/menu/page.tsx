"use client";

import { useEffect, useState } from "react";
import { formatRupiah } from "@/lib/format";

type Category = { id: string; name: string; slug: string };
type VariantOption = { name: string; priceDelta: number };
type VariantGroupDraft = { name: string; required: boolean; options: VariantOption[] };
type MenuItem = {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  stock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  categoryId: string;
  category: Category;
};
type AddOn = { id: string; name: string; price: number; isAvailable: boolean };

export default function AdminMenuPage() {
  const [tab, setTab] = useState<"items" | "addons">("items");
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  function loadAll() {
    Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()),
      fetch("/api/admin/menu").then((r) => r.json()),
      fetch("/api/admin/addons").then((r) => r.json()),
    ])
      .then(([c, i, a]) => {
        setCategories(c);
        setItems(i);
        setAddOns(a);
      })
      .finally(() => setLoading(false));
  }

  useEffect(loadAll, []);

  async function toggleAvailable(item: MenuItem) {
    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, isAvailable: !x.isAvailable } : x)));
    await fetch(`/api/admin/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
  }

  async function deleteItem(id: string) {
    if (!confirm("Hapus menu ini?")) return;
    setItems((prev) => prev.filter((x) => x.id !== id));
    await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });
  }

  async function toggleAddOn(a: AddOn) {
    setAddOns((prev) => prev.map((x) => (x.id === a.id ? { ...x, isAvailable: !x.isAvailable } : x)));
    await fetch(`/api/admin/addons/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !a.isAvailable }),
    });
  }

  async function deleteAddOn(id: string) {
    if (!confirm("Hapus add-on ini?")) return;
    setAddOns((prev) => prev.filter((x) => x.id !== id));
    await fetch(`/api/admin/addons/${id}`, { method: "DELETE" });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="font-display text-2xl font-semibold">Menu</h1>
        <div className="flex gap-2">
          <TabButton active={tab === "items"} onClick={() => setTab("items")}>
            Item Menu
          </TabButton>
          <TabButton active={tab === "addons"} onClick={() => setTab("addons")}>
            Add-ons
          </TabButton>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-espresso-950/50">Memuat...</p>
      ) : tab === "items" ? (
        <>
          <button onClick={() => setShowForm((v) => !v)} className="btn-primary mb-6">
            {showForm ? "Tutup Form" : "+ Tambah Menu Baru"}
          </button>

          {showForm && (
            <NewItemForm
              categories={categories}
              onCreated={(item) => {
                setItems((prev) => [...prev, item]);
                setShowForm(false);
              }}
              onCategoryCreated={(c) => setCategories((prev) => [...prev, c])}
            />
          )}

          <div className="bg-white rounded-xl2 border border-espresso-950/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-left text-espresso-950/50 border-b border-espresso-950/10">
                <tr>
                  <th className="px-5 py-3 font-medium">Nama</th>
                  <th className="px-5 py-3 font-medium">Kategori</th>
                  <th className="px-5 py-3 font-medium">Harga</th>
                  <th className="px-5 py-3 font-medium">Stok</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-b border-espresso-950/5 last:border-0">
                    <td className="px-5 py-3 font-medium">{it.name}</td>
                    <td className="px-5 py-3 text-espresso-950/60">{it.category?.name}</td>
                    <td className="px-5 py-3">{formatRupiah(it.basePrice)}</td>
                    <td className="px-5 py-3">{it.stock}</td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => toggleAvailable(it)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          it.isAvailable ? "bg-sage/15 text-sage" : "bg-espresso-950/10 text-espresso-950/50"
                        }`}
                      >
                        {it.isAvailable ? "Tersedia" : "Habis"}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => deleteItem(it.id)} className="text-xs text-red-600 hover:underline">
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <AddOnsTab addOns={addOns} onToggle={toggleAddOn} onDelete={deleteAddOn} onCreated={(a) => setAddOns((p) => [...p, a])} />
      )}
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm font-semibold border ${
        active ? "bg-espresso-950 text-cream border-espresso-950" : "border-espresso-950/20"
      }`}
    >
      {children}
    </button>
  );
}

function NewItemForm({
  categories,
  onCreated,
  onCategoryCreated,
}: {
  categories: Category[];
  onCreated: (item: MenuItem) => void;
  onCategoryCreated: (c: Category) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [groups, setGroups] = useState<VariantGroupDraft[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function addGroup() {
    setGroups((g) => [...g, { name: "", required: true, options: [{ name: "", priceDelta: 0 }] }]);
  }
  function updateGroup(i: number, patch: Partial<VariantGroupDraft>) {
    setGroups((g) => g.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  }
  function removeGroup(i: number) {
    setGroups((g) => g.filter((_, idx) => idx !== i));
  }
  function addOption(gi: number) {
    setGroups((g) =>
      g.map((x, idx) => (idx === gi ? { ...x, options: [...x.options, { name: "", priceDelta: 0 }] } : x))
    );
  }
  function updateOption(gi: number, oi: number, patch: Partial<VariantOption>) {
    setGroups((g) =>
      g.map((x, idx) =>
        idx === gi ? { ...x, options: x.options.map((o, oidx) => (oidx === oi ? { ...o, ...patch } : o)) } : x
      )
    );
  }
  function removeOption(gi: number, oi: number) {
    setGroups((g) =>
      g.map((x, idx) => (idx === gi ? { ...x, options: x.options.filter((_, oidx) => oidx !== oi) } : x))
    );
  }

  async function handleCreateCategory() {
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName }),
    });
    const data = await res.json();
    if (res.ok) {
      onCategoryCreated(data);
      setCategoryId(data.id);
      setNewCategoryName("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !categoryId || !basePrice) {
      setError("Nama, kategori, dan harga wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          basePrice: Number(basePrice),
          categoryId,
          isFeatured,
          variantGroups: groups
            .filter((g) => g.name.trim())
            .map((g) => ({ name: g.name, required: g.required, options: g.options.filter((o) => o.name.trim()) })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan menu");
      onCreated({ ...data, category: categories.find((c) => c.id === categoryId)! });
      setName("");
      setDescription("");
      setBasePrice("");
      setGroups([]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl2 border border-espresso-950/10 p-6 mb-6 space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-espresso-950/70">Nama Menu *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring" />
        </div>
        <div>
          <label className="text-xs font-semibold text-espresso-950/70">Harga Dasar (Rp) *</label>
          <input type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring" />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-espresso-950/70">Deskripsi</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring" />
      </div>

      <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
        <div>
          <label className="text-xs font-semibold text-espresso-950/70">Kategori *</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <input
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Kategori baru"
            className="rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring"
          />
          <button type="button" onClick={handleCreateCategory} className="btn-outline text-sm px-3 py-2">
            + Kategori
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
        Tampilkan sebagai menu favorit di beranda
      </label>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-espresso-950/70">Varian (opsional, mis. Ukuran / Level Gula)</label>
          <button type="button" onClick={addGroup} className="text-xs font-semibold text-clay">
            + Tambah Grup Varian
          </button>
        </div>
        <div className="space-y-3">
          {groups.map((g, gi) => (
            <div key={gi} className="border border-espresso-950/15 rounded-lg p-3">
              <div className="flex gap-2 mb-2">
                <input
                  value={g.name}
                  onChange={(e) => updateGroup(gi, { name: e.target.value })}
                  placeholder="Nama grup, mis. Ukuran"
                  className="flex-1 rounded-lg border border-espresso-950/20 px-3 py-1.5 text-sm focus-ring"
                />
                <button type="button" onClick={() => removeGroup(gi)} className="text-xs text-red-600">
                  Hapus Grup
                </button>
              </div>
              <div className="space-y-2">
                {g.options.map((o, oi) => (
                  <div key={oi} className="flex gap-2">
                    <input
                      value={o.name}
                      onChange={(e) => updateOption(gi, oi, { name: e.target.value })}
                      placeholder="Nama opsi, mis. Large"
                      className="flex-1 rounded-lg border border-espresso-950/20 px-3 py-1.5 text-sm focus-ring"
                    />
                    <input
                      type="number"
                      value={o.priceDelta}
                      onChange={(e) => updateOption(gi, oi, { priceDelta: Number(e.target.value) })}
                      placeholder="+harga"
                      className="w-28 rounded-lg border border-espresso-950/20 px-3 py-1.5 text-sm focus-ring"
                    />
                    <button type="button" onClick={() => removeOption(gi, oi)} className="text-xs text-red-600">
                      ✕
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => addOption(gi)} className="text-xs font-semibold text-clay">
                  + Tambah Opsi
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      <button className="btn-primary" disabled={saving}>
        {saving ? "Menyimpan..." : "Simpan Menu"}
      </button>
    </form>
  );
}

function AddOnsTab({
  addOns,
  onToggle,
  onDelete,
  onCreated,
}: {
  addOns: AddOn[];
  onToggle: (a: AddOn) => void;
  onDelete: (id: string) => void;
  onCreated: (a: AddOn) => void;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price) return;
    setSaving(true);
    const res = await fetch("/api/admin/addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price: Number(price) }),
    });
    const data = await res.json();
    if (res.ok) {
      onCreated(data);
      setName("");
      setPrice("");
    }
    setSaving(false);
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama add-on, mis. Extra Shot" className="flex-1 rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring" />
        <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Harga" className="w-32 rounded-lg border border-espresso-950/20 px-3 py-2 text-sm focus-ring" />
        <button className="btn-primary" disabled={saving}>
          Tambah
        </button>
      </form>

      <div className="bg-white rounded-xl2 border border-espresso-950/10 divide-y divide-espresso-950/5">
        {addOns.map((a) => (
          <div key={a.id} className="flex items-center justify-between px-5 py-3">
            <span className="text-sm font-medium">{a.name}</span>
            <div className="flex items-center gap-3">
              <span className="text-sm text-espresso-950/60">{formatRupiah(a.price)}</span>
              <button
                onClick={() => onToggle(a)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  a.isAvailable ? "bg-sage/15 text-sage" : "bg-espresso-950/10 text-espresso-950/50"
                }`}
              >
                {a.isAvailable ? "Aktif" : "Nonaktif"}
              </button>
              <button onClick={() => onDelete(a.id)} className="text-xs text-red-600 hover:underline">
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
