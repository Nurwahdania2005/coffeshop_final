"use client";

import { useEffect, useState } from "react";

type Settings = {
  storeName: string;
  openTime: string;
  closeTime: string;
  isOpenOverride: boolean;
  whatsapp: string;
  address: string;
  mapsLink: string;
  taxPercent: number;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (!settings) return <p className="text-sm text-espresso-950/50">Memuat...</p>;

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl font-semibold mb-6">Pengaturan Toko</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl2 border border-espresso-950/10 p-6 space-y-5">
        <Field label="Nama Toko">
          <input
            value={settings.storeName}
            onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
            className="input"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Jam Buka">
            <input
              value={settings.openTime}
              onChange={(e) => setSettings({ ...settings, openTime: e.target.value })}
              className="input"
            />
          </Field>
          <Field label="Jam Tutup">
            <input
              value={settings.closeTime}
              onChange={(e) => setSettings({ ...settings, closeTime: e.target.value })}
              className="input"
            />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.isOpenOverride}
            onChange={(e) => setSettings({ ...settings, isOpenOverride: e.target.checked })}
          />
          Toko sedang buka (matikan untuk menutup sementara)
        </label>

        <Field label="No. WhatsApp">
          <input
            value={settings.whatsapp}
            onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
            className="input"
          />
        </Field>

        <Field label="Alamat">
          <textarea
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            rows={2}
            className="input"
          />
        </Field>

        <Field label="Link Google Maps">
          <input
            value={settings.mapsLink}
            onChange={(e) => setSettings({ ...settings, mapsLink: e.target.value })}
            className="input"
          />
        </Field>

        <Field label="Pajak (%)">
          <input
            type="number"
            value={settings.taxPercent}
            onChange={(e) => setSettings({ ...settings, taxPercent: Number(e.target.value) })}
            className="input"
          />
        </Field>

        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
          {saved && <span className="text-sm text-sage font-semibold">Tersimpan ✓</span>}
        </div>
      </form>

      <style jsx global>{`
        .input {
          margin-top: 0.25rem;
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgba(28, 19, 15, 0.2);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-semibold text-espresso-950/70">{label}</label>
      {children}
    </div>
  );
}
