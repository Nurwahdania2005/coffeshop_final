import Link from "next/link";
import FeaturedMenu from "@/components/FeaturedMenu";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-espresso-950 text-cream">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-copper/20 blur-3xl" aria-hidden />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-clay/10 blur-3xl" aria-hidden />
        <div className="container-wrap relative py-24 md:py-32 grid md:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
          <div>
            <p className="uppercase tracking-[0.2em] text-copper text-xs font-semibold mb-5">
              Sejak 2002 · Yogyakarta
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.08]">
              Kopi yang diracik
              <br />
              sesuai <span className="text-copper">seleramu.</span>
            </h1>
            <p className="mt-6 text-cream/70 max-w-md leading-relaxed">
              Pilih menu favoritmu, lengkapi dengan add-ons kesukaan seperti extra shot atau whipped cream.
              Cantumkan namamu, kami siapkan pesananmu dengan detail.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/menu" className="btn-primary">
                Pesan Sekarang
              </Link>
              <Link href="/lacak" className="btn-outline border-cream/40 text-cream hover:bg-cream/10">
                Lacak Pesanan
              </Link>
            </div>
          </div>
          <div className="justify-self-center">
            <img src="/logo.svg" alt="Logo Borcelle Coffee Shop" className="h-56 w-56 md:h-72 md:w-72 drop-shadow-2xl" />
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="container-wrap py-16 grid sm:grid-cols-3 gap-8">
        {[
          { title: "Kustomisasi Add-ons", desc: "Extra shot, whipped cream, oat milk, dan lainnya — tinggal pilih per pesanan." },
          { title: "Nama di Setiap Pesanan", desc: "Cukup isi namamu sekali, otomatis tersimpan di keranjang & struk." },
          { title: "Lacak Real-time", desc: "Pantau status pesananmu dari diproses sampai siap diambil." },
        ].map((v) => (
          <div key={v.title}>
            <div className="h-11 w-11 rounded-full bg-clay/10 text-clay flex items-center justify-center font-display font-semibold mb-4">
              ☕
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">{v.title}</h3>
            <p className="text-sm text-espresso-950/60 leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </section>

      <FeaturedMenu />

      {/* About teaser */}
      <section className="bg-latte/40 border-y border-espresso-950/10">
        <div className="container-wrap py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-clay font-semibold text-sm mb-2">Cerita Kami</p>
            <h2 className="font-display text-3xl font-semibold mb-4">Dari biji pilihan, untuk setiap cerita</h2>
            <p className="text-espresso-950/70 leading-relaxed mb-6">
              Borcelle Coffee Shop berdiri sejak 2002, menyeduh biji arabika dan robusta pilihan dari petani lokal.
              Kami percaya secangkir kopi terbaik adalah yang diracik sesuai selera peminumnya.
            </p>
            <Link href="/tentang" className="btn-outline">
              Selengkapnya Tentang Kami
            </Link>
          </div>
          <div className="aspect-[4/3] rounded-xl2 bg-espresso-900 flex items-center justify-center">
            <img src="/logo.svg" alt="" className="h-40 w-40 opacity-90" aria-hidden />
          </div>
        </div>
      </section>
    </div>
  );
}
