"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { AdminSession } from "@/lib/auth";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/admin/orders", label: "Pesanan", icon: "🧾" },
  { href: "/admin/menu", label: "Menu", icon: "☕" },
  { href: "/admin/settings", label: "Pengaturan", icon: "⚙️" },
];

export default function AdminShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session: AdminSession;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex bg-latte/20">
      <aside className="w-60 shrink-0 bg-espresso-950 text-cream flex flex-col hidden md:flex">
        <div className="flex items-center gap-2 px-5 py-6 border-b border-cream/10">
          <img src="/logo.svg" alt="" className="h-9 w-9" />
          <span className="font-display font-semibold text-sm leading-tight">
            Borcelle
            <br />
            Admin
          </span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                pathname?.startsWith(l.href) ? "bg-cream/10 text-cream" : "text-cream/60 hover:bg-cream/5"
              }`}
            >
              <span>{l.icon}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-cream/10">
          <p className="text-xs text-cream/50 mb-2">
            Masuk sebagai <span className="text-cream/80 font-medium">{session.username}</span> ({session.role})
          </p>
          <button onClick={handleLogout} className="text-xs font-semibold text-copper hover:underline">
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="md:hidden flex items-center justify-between bg-espresso-950 text-cream px-4 py-3">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="" className="h-7 w-7" />
            <span className="font-display font-semibold text-sm">Borcelle Admin</span>
          </div>
          <button onClick={handleLogout} className="text-xs font-semibold text-copper">
            Keluar
          </button>
        </div>
        <div className="md:hidden flex overflow-x-auto bg-espresso-900 text-cream text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-2.5 shrink-0 ${pathname?.startsWith(l.href) ? "text-copper" : "text-cream/60"}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
