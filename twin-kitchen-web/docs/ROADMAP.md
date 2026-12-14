# ROADMAP Twin Kitchen

Read only the module section you are working on. Tick a module in the Status list once every Definition of Done item is met. Working rules live in `docs/ai/`; SOP numbers below refer to `docs/ai/WORKFLOW_SKILLS.md`. Every module that changes the schema must include a regenerated `types/database.types.ts`.

> **Source of truth:** this file is the only source for technical module status, order, Definition of Done, and schedule. `docs/business/PRODUCT_ROADMAP.md` is a strategy reference (product versions); never use it to decide module status or order. If the two differ about modules, this file wins. For business figures (unit economics, market size), `docs/business/` wins.

## Status

# Phase 1: Fondasi, Database & Storefront Inti

Focus: Membangun fondasi Next.js App Router + Supabase (schema, RLS, generated types), sistem desain Minimalist Cartoonist, dan seluruh halaman publik storefront Twin Kitchen (Beranda 3D, Detail Produk, Tentang Kami, Kontak) lengkap dengan keranjang belanja.

Order of work: 1.1 -> 1.2 -> 1.3 -> 1.4. Database dan token desain dikunci lebih dulu agar seluruh komponen UI dan query halaman memakai kontrak data serta gaya visual yang sama sejak awal.

## 1.1 Project Bootstrap, Supabase Schema, RLS & Types
**SOPs:** 01, 08, 09, 18.

**Technical specification (database and backend)**
- Inisialisasi Next.js App Router (TypeScript strict, Tailwind CSS v4, ESLint, alias `@/*`) beserta `zod`, `lucide-react`, `@supabase/supabase-js`, `@supabase/ssr`.
- Buat helper `lib/supabase/client.ts`, `lib/supabase/server.ts` (hanya `getAll`/`setAll`, `await cookies()`), dan `proxy.ts` (Next.js 16) untuk refresh session cookie.
- Buat migrasi SQL di `supabase/migrations/` untuk 6 tabel (`store_settings`, `shipping_zones`, `products`, `product_variants`, `orders`, `order_items`), index performa, fungsi RPC atomik `deduct_order_stock(p_order_id uuid)`, seed data awal Twin Kitchen (Taraju & contoh menu), dan RLS penuh di semua tabel.
- Regenerasi `types/database.types.ts` dari schema terbaru.

**Definition of Done**
- `npm run dev` dan `npx tsc --noEmit` berjalan dengan 0 error.
- Seluruh 6 tabel aktif dengan RLS enabled; publik (`anon`) hanya bisa membaca katalog aktif, zona kirim aktif, dan pengaturan toko, serta tidak bisa membaca/mengubah `orders` milik orang lain.
- `types/database.types.ts` sinkron dengan migrasi terbaru dan dipakai oleh client Supabase.

## 1.2 Design Tokens (`DESIGN.md`), Fonts & Shared Layout Shell
**SOPs:** 01, 02, 03, 05, 06, 18.

**Technical specification & interface**
- Petakan seluruh token `DESIGN.md` (`#FAF7F2`, `#1E1E1E`, `#D93829`, `#E5A93C`, `#EDE5D9`, semantic colors, radius) ke `app/globals.css` dengan `@theme inline` dan muat `Fredoka`, `Spline_Sans`, `Space_Mono` via `next/font/google` di `app/layout.tsx`.
- Ekstrak primitif UI dari `design-reference/stitch/` ke `components/ui/`: `Button`, `Badge`, `Card`, `QuantityStepper`, `CartDrawer` (slide-over 250ms, hormati `prefers-reduced-motion`).
- Bangun `Navbar` floating pill (brand Twin Kitchen + ikon *twin dumpling* SVG + badge keranjang) dan `Footer` (info dapur Taraju), plus client store keranjang belanja (menyimpan `variantId`, `fulfillmentType: 'steamed' | 'frozen'`, `qty`, persist di `localStorage`).

**Definition of Done**
- Tidak ada warna hex mentah di luar token `DESIGN.md` dan seluruh tombol/input memenuhi target sentuh minimal `44x44px`.
- Zero horizontal overflow pada viewport `360px`–`414px` maupun desktop `1200px+`.
- Buka/tutup `CartDrawer` dan ubah jumlah item berfungsi mulus tanpa error hidrasi.

## 1.3 Beranda (`/`) — 3-Layer Editorial Hero + 3D + Katalog Interaktif
**SOPs:** 01, 03, 04, 05, 06, 14, 16, 18.

**Technical specification & interface**
- Server Component `app/page.tsx` mengambil data `products`, `product_variants`, dan `store_settings` dari Supabase.
- Hero 3-Layer Editorial: teks horizontal solid `"TWIN KITCHEN"` (`z-0`), `Dimsum3DLoader` (`variant="hero"`, `ssr: false` di leaf client component, `z-10`), dan teks hollow stroke (`pointer-events-none select-none aria-hidden="true"`, `z-20`), dilengkapi badge halal Taraju, subheadline, dan CTA `Lihat Menu` + `Pesan Sekarang`.
- Katalog menu interaktif dengan filter kategori (`Semua`, `Dimsum Kukus`, `Dimsum Frozen`, `Paket Hemat`, `Pelengkap`), *quick-add variant picker*, format harga Rupiah `tabular-nums` (`Rp18.000`), dan penanda status stok (`Tersedia`, `Habis Terjual`, `Pre-Order`).

**Definition of Done**
- Drag rotasi 360° pada model 3D Hero tidak terhalang teks hollow dan tidak mengganggu scroll vertikal di mobile.
- Saat `prefers-reduced-motion: reduce` aktif, auto-rotate, float, dan uap 3D otomatis berhenti.
- Data katalog 100% bersumber dari Supabase (nol teks dummy "Dapur BiteBite" atau "Bintaro") dan `npx tsc --noEmit` lulus 0 error.

## 1.4 Detail Produk (`/menu/[slug]`), Tentang Kami (`/tentang-kami`) & Kontak (`/kontak`)
**SOPs:** 01, 03, 04, 05, 13, 15, 18.

**Technical specification & interface**
- `/menu/[slug]`: Tampilkan detail produk, saran penyajian, pemilih varian Kukus/Frozen dengan info aturan kirim Taraju vs luar kota, rekomendasi menu pendamping, dan tombol tambah ke keranjang.
- `/tentang-kami`: Cerita keluarga Twin Kitchen di dataran tinggi Taraju, prinsip 100% bahan halal & tanpa pengawet, plus `Dimsum3DLoader` (`variant="about"` untuk klakat bambu).
- `/kontak`: 3 kartu info dapur Taraju (WhatsApp, Alamat Pick-up Taraju 46474, Jam Buka & Jadwal Batch Frozen Rabu/Sabtu), form pesanan acara yang terformat rapi ke `wa.me`, dan FAQ akordeon.

**Definition of Done**
- Seluruh 3 rute terhubung dari Navbar/Footer/Katalog, responsif di `360px`–`414px`, dan punya metadata SEO dinamis.
- `npx tsc --noEmit` dan `npm run build` lulus tanpa error.
**Phase 2: Checkout Taraju & Integrasi Midtrans Snap (Minggu 2)**
- [ ] 2.1 Halaman Checkout (`/checkout`) & Aturan Logistik Taraju
- [ ] 2.2 API Checkout (`POST /api/checkout`) & Midtrans Snap Token
- [ ] 2.3 Webhook Midtrans (`POST /api/webhooks/midtrans`), RPC Potong Stok & Pelacakan Pesanan (`/order/[order_code]`)

**Phase 3: Panel Admin Dapur & Uji Coba Produksi (Minggu 3)**
- [ ] 3.1 Panel Admin Dapur (`/admin`) & Autentikasi Supabase Auth
- [ ] 3.2 Aset Foto Asli, Maskot SVG, Audit WCAG 2.2 AA, E2E Midtrans Sandbox & Go-Live Vercel

**Track B: Business Documents (parallel, non-code)**
- [ ] B.1 Market sizing, bottom-up, with sources
- [ ] B.2 Unit economics, sensitivity, working capital
- [ ] B.3 Competitor matrix with named competitors
- [ ] B.4 Multi-year financial projection

## Schedule

Assumes a start on Minggu 1 (Fase 1). Estimates for 1 full-stack developer working full-time (target 3 minggu menuju MVP Go-Live).

| Phase | Week | Dates | Focus |
|---|---|---|---|
| 0 | Pra-Minggu 1 | Sebelum mulai | Toolkit setup & env Supabase/Midtrans Sandbox |
| 1 | Minggu 1 | Hari 1–5 | Fondasi Next.js, skema DB + RLS, Beranda Hero 3-Layer, Katalog, Detail Produk, Tentang Kami, Kontak & Cart Drawer |
| 2 | Minggu 2 | Hari 6–10 | Checkout aturan Taraju, API `/api/checkout`, Midtrans Snap, Webhook SHA512 + RPC potong stok, & `/order/[order_code]` |
| 3 | Minggu 3 | Hari 11–15 | Panel Admin `/admin`, aset foto WebP/AVIF & SVG maskot, E2E Sandbox, audit WCAG 2.2 AA & Go-Live Vercel |

---

# Phase 1: Fondasi, Katalog & Hero Editorial

Focus: Membangun fondasi Next.js App Router, database Supabase beserta RLS, dan seluruh halaman storefront beserta keranjang belanja persisten.

Order of work: 1.1 -> 1.2 -> 1.3. Skema database dan token `DESIGN.md` harus siap terlebih dahulu (1.1) sebelum merender katalog dan keranjang (1.2) serta halaman detail & informasi brand (1.3).

## 1.1 Fondasi Proyek, Token Design System & Skema Supabase + RLS
**Estimate:** 2 hari. **Schedule:** Minggu 1, Hari 1–2.
**SOPs:** 01, 02, 08, 09, 17, 18.

**Technical specification (database and backend)**
- Setup proyek Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, font `next/font/google` (`Fredoka`, `Spline Sans`, `Space Mono`), serta CSS custom properties dari `DESIGN.md`.
- Buat SQL migration di `supabase/migrations/` untuk tabel `store_settings`, `shipping_zones`, `products`, `product_variants`, `orders`, `order_items`, serta RPC `deduct_order_stock(order_id)` untuk pemotongan stok atomik.
- Terapkan Row Level Security (RLS) pada seluruh tabel (publik hanya membaca katalog/pengaturan/zona; tulis hanya via Admin/Service Role).
- Siapkan helper `src/lib/supabase/{client,server,admin}.ts`, `src/lib/format.ts` (format Rupiah `tabular-nums` tanpa spasi/desimal seperti `Rp18.000` dan WA link builder), dan regenerate `src/types/database.types.ts`.
- Seed awal `store_settings` dan 4 `shipping_zones` Taraju (`Ambil di Dapur Taraju`, `Kurir Lokal Taraju`, `Batch Frozen Singaparna/Tasik`, `Ekspedisi Next-Day Luar Kota`).

**Interface specification (frontend)**
- Layout root (`src/app/layout.tsx`) memuat font, metadata Bahasa Indonesia, dan token warna `#FAF7F2` / `#1E1E1E` / `#D93829`.
- Komponen primitif awal di `src/components/ui/`: `Button` (border `1.5px #1E1E1E`, offset shadow `2px 3px 0 #1E1E1E`, tinggi minimal `44px`), `Badge`, `QuantityStepper`.

**Definition of Done**
- `npx tsc --noEmit` lulus tanpa error.
- Seluruh 6 tabel dan RPC `deduct_order_stock` terpasang via SQL migration dengan RLS aktif dan teruji.
- `types/database.types.ts` ter-generate dari skema terbaru dan digunakan pada query Supabase.
- Token warna dan tipografi `DESIGN.md` aktif tanpa warna hex hardcoded di komponen UI.

## 1.2 Beranda (Hero 3-Layer Editorial), Katalog Menu & Cart Drawer
**Estimate:** 2 hari. **Schedule:** Minggu 1, Hari 3–4.
**SOPs:** 03, 04, 05, 06, 13, 14, 15, 20.

**Technical specification**
- Route `/` (`src/app/(storefront)/page.tsx`) sebagai Server Component yang mengambil `products`, `product_variants`, dan status `store_settings.is_open` dari Supabase.
- Leaf Client Components: `CategoryFilter` (`Semua`, `Dimsum Kukus`, `Dimsum Frozen`, `Paket Hemat`, `Pelengkap`), tombol quick-add pada `ProductCard`, dan `CartDrawer` dengan state persisten (`localStorage`).
- Hero `HeroTwinKitchen` memuat gambar *cutout* transparan dimsum + cipratan *chili oil* dengan prioritas LCP (`preload` / `fetchPriority="high"`).

**Interface specification**
- **Hero 3-Layer Editorial Sandwich:**
  - Layer Belakang (`z-0`): Teks horizontal `"TWIN KITCHEN"` solid (`#1E1E1E/90`), font `Fredoka`, `clamp(3rem, 11.5vw, 9.25rem)`, `leading-none`, `tracking-[-0.03em]`.
  - Layer Tengah (`z-10`): Foto *cutout* dimsum dengan `filter: drop-shadow(...)` tanpa kotak persegi.
  - Layer Depan (`z-20`): Duplikat `"TWIN KITCHEN"` stroke (`-webkit-text-fill-color: transparent`, `-webkit-text-stroke: 2px #1E1E1E`, `aria-hidden="true"`, `pointer-events-none`).
- Katalog menampilkan harga format `Rp18.000` (`tabular-nums`), status stok real-time (`available`, `sold_out`, `preorder`), ringkasan cerita brand Taraju, dan informasi 100% bahan halal.
- `CartDrawer` berupa Slide-over Side Drawer (animasi `250ms` masuk / `180ms` keluar, hormati `prefers-reduced-motion`) untuk ubah jumlah porsi, hapus item, hitung subtotal otomatis, dan tandai tipe produk (`steamed` vs `frozen`).

**Definition of Done**
- Pengunjung memahami produk Twin Kitchen dalam < 5 detik dan dapat menambah menu ke keranjang.
- Zero horizontal overflow pada viewport `360px` dan `414px`; seluruh tombol minimal `44x44px`.
- State keranjang bertahan saat refresh halaman; `prefers-reduced-motion` menonaktifkan transisi bergerak.
- Zero console warnings; CLS < 0.1; LCP < 2.5 detik.

## 1.3 Detail Produk (`/menu/[slug]`), Tentang Kami (`/tentang-kami`) & Kontak (`/kontak`)
**Estimate:** 1 hari. **Schedule:** Minggu 1, Hari 5.
**SOPs:** 03, 04, 05, 13, 15, 18.

**Technical specification**
- Route `/menu/[slug]` mengambil data produk & seluruh varian dari Supabase (`notFound()` jika slug tidak ditemukan).
- Route `/tentang-kami` dan `/kontak` sebagai Server Component yang membaca info toko, nomor WA, dan jadwal *batch frozen* (Rabu & Sabtu) dari `store_settings`.
- Form pesanan acara/arisan di `/kontak` memvalidasi input lalu membuka tautan `wa.me` terformat otomatis.

**Interface specification**
- `/menu/[slug]`: Foto produk rasio tetap (`next/image`), komposisi, `VariantPicker` (`steamed` / `frozen`), saran penyajian, indikator sisa stok real-time, dan tombol tambah ke keranjang.
- `/tentang-kami`: Narasi dapur keluarga Taraju, inspirasi adik kembar, serta transparansi 100% bahan halal (tanpa babi, tanpa mirin, tanpa pengawet).
- `/kontak`: Titik *pick-up* Kecamatan Taraju, jam operasional, jadwal *batch frozen*, form acara/arisan ke WA, dan FAQ (menggunakan elemen native `<details>`/`<summary>` bila sesuai SOP-20).

**Definition of Done**
- Seluruh 3 route dapat diakses tanpa error, bebas overflow di `360px–414px`, dan tombol tambah dari `VariantPicker` tersinkronisasi dengan `CartDrawer`.
- Form acara/arisan menghasilkan pesan WhatsApp terformat rapi ke nomor admin dari `store_settings`.
- Metadata SEO & Open Graph per halaman terisi dalam Bahasa Indonesia.

---

# Phase 2: Checkout Taraju & Integrasi Midtrans Snap

Focus: Menghubungkan keranjang belanja ke transaksi nyata dengan validasi logistik Taraju di server, pembayaran Midtrans Snap + COD lokal, webhook terverifikasi, dan halaman pelacakan pesanan.

Order of work: 2.1 -> 2.2 -> 2.3. UI Checkout (2.1) memanggil API Checkout (2.2), lalu pembayaran diselesaikan dan diverifikasi oleh Webhook Midtrans serta ditampilkan di halaman pelacakan (2.3).

## 2.1 Halaman Checkout (`/checkout`) & Aturan Logistik Taraju
**Estimate:** 1.5 hari. **Schedule:** Minggu 2, Hari 6–7.
**SOPs:** 03, 04, 05, 13, 20.

**Technical specification**
- Route `/checkout` memuat daftar `shipping_zones` dan status `store_settings.is_open` dari Supabase.
- Validasi sisi client (sebagai UX helper; validasi otoritatif tetap di server): jika keranjang memuat item `fulfillment_type === 'steamed'`, zona dengan `supports_steamed === false` otomatis terkunci dengan penjelasan ramah.
- Opsi metode pembayaran: `midtrans` (QRIS, Virtual Account, e-Wallet) untuk semua zona; `cod` khusus zona Pick-up / Kurir Lokal Taraju.

**Interface specification**
- Form penerima: Nama, nomor WhatsApp, alamat lengkap, catatan dapur; semua input tinggi minimal `44px` dengan label terlihat dan pesan error jelas.
- Ringkasan pesanan menampilkan item, subtotal, ongkir flat zona terpilih, dan total dalam format `Rp18.000` (`tabular-nums`).
- Tombol submit dinonaktifkan saat mutasi berjalan; jika toko sedang tutup (`is_open === false`), tampilkan banner informasi ramah dan blokir checkout.

**Definition of Done**
- Saat keranjang berisi varian `steamed`, opsi zona luar kecamatan terkunci dan menampilkan penjelasan yang jelas.
- Opsi `cod` hanya muncul/aktif pada zona Pick-up dan Kurir Lokal Taraju.
- Pembeli dapat melengkapi formulir hingga klik bayar di bawah 2 menit pada layar mobile `360px–414px`.

## 2.2 API Checkout (`POST /api/checkout`) & Midtrans Snap Token
**Estimate:** 1.5 hari. **Schedule:** Minggu 2, Hari 7–8.
**SOPs:** 08, 09, 10, 11.

**Technical specification**
- Route Handler `src/app/api/checkout/route.ts` memvalidasi payload (`{ items: [{ variant_id, qty }], customer, shipping_zone_id, payment_method }`) menggunakan Zod.
- Cek `store_settings.is_open`; tolak jika toko tutup.
- Ambil harga & stok asli dari `product_variants` dan tarif dari `shipping_zones` langsung di server (abaikan harga dari client).
- Tolak request jika ada item `fulfillment_type === 'steamed'` sementara `shipping_zones.supports_steamed === false`, atau jika `payment_method === 'cod'` pada zona non-lokal, atau stok tidak mencukupi.
- Simpan baris ke `orders` (`order_code` format `TK-YYYY-NNNN`, `payment_status = 'pending'`) dan `order_items` (dengan *snapshot* harga) menggunakan Supabase Service Role (`src/lib/supabase/admin.ts`).
- Jika `payment_method === 'midtrans'`, panggil Midtrans Snap API (`src/lib/midtrans.ts`) dengan tema `#D93829` & `#FAF7F2` dan kembalikan `snap_token` + `order_code`.

**Interface specification**
- Di `/checkout`, saat menerima `snap_token`, buka popup/embed Midtrans Snap; saat selesai/pending, arahkan ke `/order/[order_code]`. Untuk `cod`, langsung arahkan ke `/order/[order_code]`.

**Definition of Done**
- Harga dan ongkir 100% dihitung ulang di server; manipulasi harga dari client tidak memengaruhi `gross_amount`.
- Aturan Taraju (`steamed` vs zona non-steamed) ditolak dengan HTTP 400 di server meski dicoba via API langsung.
- Pesanan tercatat di `orders` dan `order_items` sebelum pembayaran dimulai; `MIDTRANS_SERVER_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` tidak bocor ke client bundle.

## 2.3 Webhook Midtrans (`POST /api/webhooks/midtrans`), RPC Potong Stok & Pelacakan Pesanan (`/order/[order_code]`)
**Estimate:** 2 hari. **Schedule:** Minggu 2, Hari 9–10.
**SOPs:** 03, 08, 09, 10, 11, 18.

**Technical specification**
- Route Handler `src/app/api/webhooks/midtrans/route.ts`:
  - Verifikasi `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)` secara *constant-time*; tolak request tidak valid dengan HTTP 403.
  - Idempotent: jangan memotong stok dua kali jika webhook `settlement`/`capture` diterima ulang.
  - Jika `settlement` atau `capture`: update `payment_status = 'paid'`, `order_status = 'new'`, dan eksekusi RPC `deduct_order_stock(order_id)`.
  - Jika `expire`, `cancel`, atau `deny`: update `payment_status = 'expired' | 'failed'` dan `order_status = 'cancelled'`.
- Route `/order/[order_code]` (`src/app/(storefront)/order/[order_code]/page.tsx`): tampilkan detail order berdasarkan `order_code` unik tanpa mengekspos pesanan pengguna lain.

**Interface specification**
- Halaman `/order/[order_code]` menampilkan kode order berfont `Space Mono` (`TK-2026-0001`), badge status pembayaran, stepper progres dapur (`Menunggu Bayar` -> `Pesanan Baru` -> `Sedang Dikukus` -> `Diantar / Siap Ambil` -> `Selesai`), rincian item, dan tombol konfirmasi cepat ke WhatsApp terformat otomatis.

**Definition of Done**
- Webhook dengan signature tidak valid ditolak (HTTP 403); webhook valid berstatus `settlement` mengubah status bayar menjadi `paid` dan memotong stok secara atomik via RPC.
- Pengiriman webhook ganda tidak mengurangi stok lebih dari sekali.
- Halaman `/order/[order_code]` menampilkan stepper progres dan tombol WhatsApp berfungsi dengan benar di mobile dan desktop.

---

# Phase 3: Panel Admin Dapur & Uji Coba Produksi

Focus: Menyediakan panel admin dapur mobile-first yang aman dengan Supabase Auth, melengkapi aset visual asli Twin Kitchen, menguji alur E2E di Midtrans Sandbox, dan merilis ke produksi di Vercel.

Order of work: 3.1 -> 3.2. Panel Admin (3.1) diselesaikan dulu sebelum penggantian aset final, uji E2E, dan Go-Live (3.2).

## 3.1 Panel Admin Dapur (`/admin`) & Autentikasi Supabase Auth
**Estimate:** 2.5 hari. **Schedule:** Minggu 3, Hari 11–13.
**SOPs:** 03, 04, 05, 08, 10, 18.

**Technical specification**
- Route `/admin/login` untuk login admin menggunakan Supabase Auth (`@supabase/ssr`); hanya akun admin terdaftar yang diizinkan mengakses `/admin`.
- Proteksi server-side pada layout/page `/admin` dan setiap Server Action mutasi admin (verifikasi sesi + role admin + RLS).
- Server Actions untuk:
  - Toggle `store_settings.is_open` (*Toko Buka* / *Tutup Sementara*).
  - Update `product_variants` (status `available`, `sold_out`, `preorder`, dan jumlah stok).
  - Update `orders.order_status` (`new` -> `steaming` -> `delivering` -> `completed`).
  - Update `shipping_zones` (tarif flat) dan `store_settings` (nomor WA & jadwal *batch frozen*).

**Interface specification**
- Antarmuka `/admin` mode **Operate** (prioritas keterbacaan & kecepatan ketukan di HP):
  - Saklar buka-tutup toko besar di bagian atas.
  - `StockToggleRow` untuk ubah status & jumlah stok per varian dalam 1–2 ketukan.
  - `AdminOrderCard` untuk daftar pesanan masuk, tombol ubah status progres dapur, dan tautan cepat WhatsApp ke pembeli.
  - Tab/section pengaturan zona pengiriman & info toko.

**Definition of Done**
- Pengguna tidak terautentikasi atau non-admin yang mengakses `/admin` atau memanggil Server Action admin ditolak/diarahkan ke `/admin/login`.
- Admin dapat membuka/menutup toko, mengubah stok/status varian, dan memperbarui status pesanan dalam 1–2 ketukan di layar mobile `360px–414px`.
- Perubahan di `/admin` langsung tercermin di storefront dan `/order/[order_code]`.

## 3.2 Aset Foto Asli, Maskot SVG, Audit WCAG 2.2 AA, E2E Midtrans Sandbox & Go-Live Vercel
**Estimate:** 2.5 hari. **Schedule:** Minggu 3, Hari 13–15.
**SOPs:** 04, 05, 10, 15, 16, 17, 18.

**Technical specification and interface**
- Ganti seluruh foto sementara dengan foto asli dimsum Twin Kitchen berformat WebP/AVIF melalui `next/image` (rasio tetap agar bebas CLS) dan aset garis SVG maskot *Twin Dumplings* (`stroke-width: 1.5px–2px`).
- Uji *end-to-end* alur lengkap di Midtrans Sandbox (QRIS/VA/e-Wallet + COD lokal): tambah keranjang -> validasi zona Taraju -> checkout -> bayar Sandbox -> webhook update status & potong stok -> update progres di `/admin` -> cek `/order/[order_code]`.
- Jalankan audit keamanan (SOP-10: cek RLS, verifikasi SHA512 webhook, cek env server-only), audit aksesibilitas WCAG 2.2 AA (kontras warna, keyboard focus, `prefers-reduced-motion`), dan uji performa mobile.
- Deploy ke Vercel dengan seluruh environment variables produksi dan aktifkan Midtrans Production (`NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=true`).

**Definition of Done**
- Seluruh alur E2E di Midtrans Sandbox lulus 100% tanpa error dan stok terpotong akurat.
- Audit aksesibilitas memenuhi WCAG 2.2 AA; LCP < 2.5 detik, CLS < 0.1, zero horizontal overflow di `360px–414px`.
- `npx tsc --noEmit` dan `npm run build` lulus tanpa error.
- Aplikasi live di Vercel dengan Midtrans Production aktif dan siap menerima pesanan nyata.

---

# Track B: Business Documents (Parallel, Non-Code)

Focus: Memastikan setiap angka dan klaim bisnis di `docs/business/` dapat dipertanggungjawabkan. Dikerjakan paralel oleh pemilik bisnis/tim tanpa mengganggu jadwal developer. Single source untuk angka bisnis: `docs/business/BLUEPRINT.md` Section 4.

## B.1 Market Sizing, Bottom-Up, With Sources
**SOPs:** 22. **Tools:** skill `sector-overview`, web search.

**Specification**
- Lengkapi tabel SAM di `docs/business/BLUEPRINT.md` Section 4.1b: populasi x frekuensi beli x nilai transaksi rata-rata untuk segmen lokal Taraju dan luar kecamatan/kota, dengan sumber data (misalnya BPS Kabupaten Tasikmalaya) untuk setiap angka populasi.

**Definition of Done**
- Tidak ada angka pasar tanpa sumber eksternal atau label Assumption.

## B.2 Unit Economics, Sensitivity, Working Capital
**SOPs:** 21. **Tools:** skills `unit-economics`, `audit-xls`.

**Specification**
- Buat spreadsheet dengan tab inputs, formula aktif, kolom status per input (HPP bahan dimsum, kemasan vakum/kukus, biaya Midtrans, ongkir, modal kerja, dan kapasitas produksi dapur).

**Definition of Done**
- Angka cocok dengan Reconciliation Anchors di `BLUEPRINT.md`, atau keduanya diperbarui bersamaan; `audit-xls` tidak melaporkan error tersisa.

## B.3 Competitor Matrix
**SOPs:** 22. **Tools:** skill `competitive-analysis`, web search.

**Specification**
- Petakan kompetitor nyata (langsung: penjual dimsum lokal/frozen Tasikmalaya; tidak langsung: jajanan rumahan/frozen food/platform pesan antar) dengan bukti dan tanggal akses.

**Definition of Done**
- Tidak ada klaim "tidak ada kompetitor" tanpa verifikasi.

## B.4 Multi-Year Financial Projection
**SOPs:** 21. **Tools:** skills `3-statement-model`, `audit-xls`.

**Specification**
- Susun proyeksi keuangan berlabel Baseline, diperbarui dengan data aktual setelah Go-Live.

**Definition of Done**
- Neraca seimbang, kas cocok, dan setiap tahun diberi label Baseline atau Measured.

---

# Decisions and Open Questions

**Decisions**
- Specs that mention centered modals are replaced by Bottom Sheet, Side Drawer (`CartDrawer`), or Anchored Popover per `CODING_STANDARDS.md` Section 9. Exceptions: media lightbox and permanent destructive confirmation.
- Atomic multi-table writes and stock deduction use Postgres RPC (`deduct_order_stock(order_id)`), and database types always come from Supabase generation (`types/database.types.ts`).
- `POST /api/checkout` menggunakan Route Handler (bukan Server Action) untuk orkestrasi eksternal Midtrans Snap, sedangkan mutasi Panel Admin menggunakan Server Actions.
- Content that moves automatically for more than 5 seconds gets a pause control (WCAG 2.2.2).
- `modern-web-guidance` is used through SOP-20 as native-platform guidance; overlay, token, and motion rules in `CODING_STANDARDS.md` win when they conflict.
- Business figures come only from `docs/business/`; figures without a source are labelled Assumption or `TBD`.

**Open questions (confirm before the related module)**
- Konfirmasi domain produksi (`PRODUCTION_DOMAIN`) dan URL repository Git sebelum Fase 3 (Go-Live Vercel & konfigurasi webhook Midtrans Production).
- Konfirmasi daftar menu awal, harga per varian (`steamed` vs `frozen`), dan tarif flat masing-masing dari 4 zona pengiriman Taraju sebelum seeding di Modul 1.1.
- Konfirmasi apakah `orders` dapat dibaca publik lewat `/order/[order_code]` menggunakan `order_code` saja atau memerlukan token/verifikasi 4 digit terakhir WhatsApp untuk privasi alamat pembeli.
- Konfirmasi kebijakan browser support di `CORE_CONTEXT.md` terhadap perangkat HP mayoritas pelanggan di Taraju & Tasikmalaya.
