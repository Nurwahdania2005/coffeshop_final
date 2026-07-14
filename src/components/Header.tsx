"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/menu", label: "Menu" },
  { href: "/tentang", label: "Tentang Kami" },
  { href: "/lacak", label: "Lacak Pesanan" },
];

export default function Header() {
  const { itemCount, toggleDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-espresso-950/10">
      <div className="container-wrap flex items-center justify-between h-20 gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0 focus-ring rounded-md">
          <img src="/logo.svg" alt="Logo Borcelle Coffee Shop" className="h-11 w-11" />
          <span className="font-display font-semibold text-lg leading-tight hidden sm:block">
            Borcelle
            <br />
            Coffee Shop
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-medium text-sm">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-clay transition-colors focus-ring rounded-md">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleDrawer}
            aria-label="Lihat keranjang"
            className="relative h-11 w-11 rounded-full border border-espresso-950/15 flex items-center justify-center hover:bg-espresso-950/5 transition-colors focus-ring"
          >
            <span aria-hidden>🛍️</span>
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-clay text-cream text-[11px] font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
          <button
            className="md:hidden h-11 w-11 rounded-full border border-espresso-950/15 flex items-center justify-center focus-ring"
            aria-label="Buka menu navigasi"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-espresso-950/10 bg-cream">
          <div className="container-wrap flex flex-col py-3">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 font-medium border-b border-espresso-950/5 last:border-0"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
