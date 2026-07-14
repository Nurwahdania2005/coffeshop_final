import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-espresso-950 text-cream mt-24">
      <div className="container-wrap py-14 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img src="/logo.svg" alt="Logo Borcelle Coffee Shop" className="h-10 w-10" />
            <span className="font-display font-semibold text-lg">Borcelle Coffee Shop</span>
          </div>
          <p className="text-cream/70 text-sm leading-relaxed max-w-xs">
            Kopi diseduh dari biji pilihan, disajikan hangat untuk setiap cerita yang sedang kamu tulis.
          </p>
        </div>

        <div>
          <p className="font-display font-semibold mb-3">Jelajahi</p>
          <ul className="space-y-2 text-sm text-cream/70">
            <li><Link href="/menu" className="hover:text-cream">Menu</Link></li>
            <li><Link href="/tentang" className="hover:text-cream">Tentang Kami</Link></li>
            <li><Link href="/lacak" className="hover:text-cream">Lacak Pesanan</Link></li>
            <li><Link href="/admin/login" className="hover:text-cream">Login Admin</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display font-semibold mb-3">Kontak</p>
          <ul className="space-y-2 text-sm text-cream/70">
            <li>Jl. Malioboro No. 1, Yogyakarta</li>
            <li>WhatsApp: 0877-1581-1122</li>
            <li>Buka setiap hari, 07.00 – 22.00</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/50">
        &copy; {new Date().getFullYear()} Borcelle Coffee Shop. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
