"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login gagal");
      router.push("/admin/dashboard");
      router.refresh();
    } catch (e: any) {
      setError(e.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-espresso-950 px-4">
      <div className="w-full max-w-sm bg-cream rounded-xl2 p-8 shadow-soft">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.svg" alt="Logo Borcelle Coffee Shop" className="h-16 w-16 mb-3" />
          <h1 className="font-display text-xl font-semibold">Login Admin</h1>
          <p className="text-xs text-espresso-950/50 mt-1">Borcelle Coffee Shop</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-espresso-950/70">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2.5 text-sm bg-white focus-ring"
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-espresso-950/70">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-espresso-950/20 px-3 py-2.5 text-sm bg-white focus-ring"
            />
          </div>
          {error && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Masuk..." : "Masuk"}
          </button>
        </form>

        <p className="text-xs text-espresso-950/40 text-center mt-6">
          Default: admin / admin123 (ganti setelah deploy)
        </p>
      </div>
    </div>
  );
}
