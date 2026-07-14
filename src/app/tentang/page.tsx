export const metadata = { title: "Tentang Kami — Borcelle Coffee Shop" };

export default function AboutPage() {
  return (
    <div>
      <div className="bg-latte/40 border-b border-espresso-950/10">
        <div className="container-wrap py-12">
          <h1 className="font-display text-3xl md:text-4xl font-semibold">Tentang Kami</h1>
        </div>
      </div>

      <div className="container-wrap py-14 grid md:grid-cols-[1fr_1.1fr] gap-12 items-start">
        <div className="aspect-square rounded-xl2 bg-espresso-950 flex items-center justify-center">
          <img src="/logo.svg" alt="Logo Borcelle Coffee Shop" className="h-48 w-48" />
        </div>
        <div className="space-y-5 text-espresso-950/75 leading-relaxed">
          <p>
            Borcelle Coffee Shop berdiri sejak tahun 2002 dengan satu tujuan sederhana: menyajikan kopi berkualitas
            yang bisa dinikmati siapa saja, sesuai selera masing-masing. Kami memilih biji kopi arabika dan robusta
            langsung dari petani lokal, lalu disangrai dalam batch kecil agar rasanya tetap segar.
          </p>
          <p>
            Setiap cangkir yang kami sajikan bisa disesuaikan — mulai dari ukuran, suhu, level gula, jenis susu,
            hingga tambahan seperti extra shot atau boba. Kami percaya kopi terbaik adalah kopi yang dibuat sesuai
            keinginanmu, bukan sebaliknya.
          </p>
          <p>
            Selain kopi, kami juga menyediakan pilihan non-kopi, makanan ringan, dan dessert untuk menemani waktu
            bersantaimu. Datang langsung ke toko, atau pesan online dan kami siapkan dengan detail sesuai catatanmu.
          </p>

          <div className="grid sm:grid-cols-2 gap-5 pt-4">
            <div className="border border-espresso-950/10 rounded-xl2 p-5 bg-white/50">
              <p className="font-display font-semibold mb-1">Jam Operasional</p>
              <p className="text-sm">Setiap hari, 07.00 – 22.00 WIB</p>
            </div>
            <div className="border border-espresso-950/10 rounded-xl2 p-5 bg-white/50">
              <p className="font-display font-semibold mb-1">Lokasi</p>
              <p className="text-sm">Jl. Malioboro No. 1, Yogyakarta</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
