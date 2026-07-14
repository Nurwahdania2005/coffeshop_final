# Borcelle Coffee Shop — Website Pemesanan Online

Website full-stack (frontend + backend) untuk coffee shop, dibangun dengan **Next.js 14 (App Router)**,
**Prisma ORM**, dan **PostgreSQL**. Siap di-deploy dari GitHub ke **Vercel**.

## Fitur

**Untuk pelanggan**
- Menu kopi & non-kopi dengan **varian kompleks** per item: ukuran, suhu (iced/hot), level gula, jenis susu, jumlah shot, dll — masing-masing bisa punya harga tambahan sendiri.
- **Add-ons** global (extra shot, boba, whipped cream, syrup, dll) yang bisa ditambahkan ke item apa pun.
- Keranjang belanja dengan **nama pelanggan wajib diisi**, nomor WhatsApp, metode ambil/antar, metode bayar, dan catatan.
- Checkout menghasilkan **kode pesanan unik**, lalu bisa dilacak statusnya di halaman "Lacak Pesanan".
- Desain responsif, terinspirasi identitas "Borcelle Coffee Shop".

**Untuk admin/kasir**
- Login admin (cookie + JWT, bukan client-side saja).
- Dashboard ringkasan pesanan & pendapatan harian.
- Kelola pesanan: lihat detail, ubah status (diproses → siap → selesai / batal).
- Kelola menu: tambah/hapus item, atur kategori baru, atur grup varian & opsi harga, toggle stok tersedia/habis.
- Kelola add-ons: tambah/hapus, aktif/nonaktif.
- Pengaturan toko: jam buka-tutup, status buka manual, WhatsApp, alamat, pajak.

## Struktur Proyek

```
prisma/
  schema.prisma      # Model database (Category, MenuItem, VariantGroup, AddOn, Order, dst)
  seed.ts             # Data awal: kategori, menu kopi lengkap dengan varian, add-ons, admin
src/
  app/
    page.tsx          # Beranda
    menu/             # Halaman menu publik
    tentang/          # Tentang kami
    lacak/            # Lacak pesanan
    admin/
      login/          # Login admin
      (protected)/    # Dashboard, Pesanan, Menu, Pengaturan (butuh login)
    api/               # Semua backend (route handlers)
      menu/            # GET publik
      orders/          # POST checkout, GET lacak per kode
      settings/        # GET publik
      auth/            # login/logout/me
      admin/           # CRUD menu, kategori, add-ons, pesanan, pengaturan (butuh login)
  components/          # Header, Footer, CartDrawer, MenuItemModal, AdminShell, dll
  lib/                 # Prisma client, auth (JWT), cart context, formatter
public/
  logo.svg             # Logo "Borcelle Coffee Shop"
```

## Menjalankan di Lokal

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Siapkan database.** Cara termudah: buat database Postgres gratis di
   [Neon](https://neon.tech) atau [Supabase](https://supabase.com), lalu salin connection string-nya.

   > Ingin coba cepat tanpa Postgres? Ganti `provider = "postgresql"` menjadi `provider = "sqlite"`
   > di `prisma/schema.prisma`, dan set `DATABASE_URL="file:./dev.db"` di `.env`. Cocok untuk development,
   > **tidak disarankan untuk deploy ke Vercel** karena filesystem Vercel bersifat sementara (data akan hilang).

3. **Buat file `.env`** (salin dari `.env.example`):
   ```bash
   cp .env.example .env
   ```
   Isi `DATABASE_URL` dengan connection string Anda, dan `JWT_SECRET` dengan string acak yang panjang.

4. **Sinkronkan skema & isi data awal**
   ```bash
   npm run db:push
   npm run db:seed
   ```

5. **Jalankan development server**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

   Login admin: buka `/admin/login` dengan akun default:
   - `admin` / `admin123` (role owner)
   - `kasir1` / `kasir123` (role kasir)

   **Segera ganti password ini setelah deploy** (lewat Prisma Studio: `npm run db:studio`, atau buat halaman ganti password sendiri).

## Deploy dari GitHub ke Vercel

1. **Push project ini ke repository GitHub baru.**
   ```bash
   git init
   git add .
   git commit -m "Borcelle Coffee Shop - initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```

2. **Siapkan database production** (jika belum): buat project Postgres di Neon/Supabase/Vercel Postgres,
   salin connection string-nya (pastikan menyertakan `?sslmode=require` untuk Neon/Supabase).

3. **Import project ke Vercel**
   - Buka [vercel.com/new](https://vercel.com/new), pilih repository GitHub Anda.
   - Framework Preset otomatis terdeteksi sebagai **Next.js**.
   - Di bagian **Environment Variables**, tambahkan:
     - `DATABASE_URL` → connection string Postgres Anda
     - `JWT_SECRET` → string acak yang panjang (misalnya hasil `openssl rand -base64 32`)
   - Klik **Deploy**.

   File `vercel.json` di project ini sudah mengatur build command agar otomatis menjalankan
   `prisma generate` dan `prisma db push` sebelum `next build`, jadi skema database akan otomatis
   tersinkronisasi setiap deploy.

4. **Isi data awal di database production.** Setelah deploy pertama berhasil, jalankan seed dari
   komputer Anda (dengan `DATABASE_URL` production di `.env` sementara), lalu jalankan:
   ```bash
   npm run db:seed
   ```
   Atau tambahkan data menu/admin manual lewat panel `/admin` setelah membuat akun admin pertama
   langsung di database (lewat Prisma Studio atau seed di atas).

5. Selesai — website Anda live di domain `*.vercel.app` yang diberikan Vercel (bisa dihubungkan ke domain sendiri di Settings → Domains).

### Catatan penting soal database di Vercel

Vercel menjalankan kode sebagai **serverless function** — filesystem-nya sementara dan tidak boleh
dipakai untuk menyimpan data permanen (jadi SQLite **tidak cocok** untuk production di Vercel).
Gunakan database Postgres terkelola (Neon, Supabase, atau Vercel Postgres) yang diakses lewat `DATABASE_URL`.

## Mengubah Branding

- Logo ada di `public/logo.svg` (diambil dari file POS yang Anda unggah — "Borcelle Coffee Shop").
  Ganti file ini untuk memakai logo lain.
- Nama toko, alamat, dan kontak default ada di `prisma/schema.prisma` (model `StoreSettings`) dan
  bisa diubah kapan saja lewat halaman `/admin/settings` setelah login.
- Warna & font diatur di `tailwind.config.ts` (palet warna `espresso`, `cream`, `copper`, `clay`)
  dan font `Fraunces` + `Work Sans` di `src/app/layout.tsx`.

## Menambah Menu & Varian Baru

Login ke `/admin/menu` → **Item Menu** → **+ Tambah Menu Baru**. Anda bisa:
1. Membuat kategori baru langsung dari form (mis. "Signature Series").
2. Menambahkan beberapa **grup varian** (mis. "Ukuran", "Level Gula"), masing-masing dengan beberapa
   opsi dan harga tambahan sendiri (mis. Large +Rp 5.000).
3. Menandai item sebagai favorit agar muncul di beranda.

Add-ons global (berlaku untuk semua menu) dikelola di tab **Add-ons** pada halaman yang sama.

## Keamanan

- Harga akhir pesanan **selalu dihitung ulang di server** dari data di database (bukan dari data yang
  dikirim browser), jadi tidak bisa dimanipulasi lewat DevTools.
- Sesi admin memakai cookie `httpOnly` bertanda tangan JWT, bukan disimpan di localStorage.
- Password admin di-hash dengan bcrypt.
