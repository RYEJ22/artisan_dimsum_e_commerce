# Twin Kitchen: Product Specification (PRD)

> Live app: `[TBD]` (target deployment: Vercel) | Source: `[TBD]` | Last audited: 2026-12-14
> Describe what exists today separately from what is planned. Mark every route with how it was verified.

## 1. Product Summary
Twin Kitchen adalah website e-commerce Direct-to-Consumer (D2C) dan panel manajemen dapur untuk usaha dimsum rumahan keluarga di Kecamatan Taraju, Kabupaten Tasikmalaya. Aplikasi ini melayani pembeli lokal (dimsum kukus siap santap & frozen) dan pembeli luar kota (frozen vakum via batch Rabu/Sabtu & ekspedisi next-day) dengan alur checkout di bawah 2 menit di HP, pencatatan stok otomatis, pembayaran Midtrans Snap, serta pengelolaan dapur 1–2 ketukan dari HP.

## 2. Module Inventory

### 2.1 Live Modules
Belum ada modul produksi yang live (status proyek: tahap perencanaan dan siap implementasi Fase 1 sesuai `docs/ROADMAP.md`).

| Module | Route | What it does | Owner | Verified |
|---|---|---|---|---|
| Belum ada (Pre-Launch) | — | Implementasi dimulai dari Modul 1.1 di `docs/ROADMAP.md` | Tim Keluarga Twin Kitchen | Belum dideploy |

### 2.2 Planned Modules
| Module | Target version | Depends on | Notes |
|---|---|---|---|
| 1.1 Fondasi Proyek, Token Design System & Skema Supabase + RLS | v1.0 (MVP — Fase 1) | Setup env Supabase & Midtrans Sandbox | 6 tabel utama + RPC `deduct_order_stock` + RLS |
| 1.2 Beranda (Hero 3-Layer Editorial), Katalog Menu & Cart Drawer | v1.0 (MVP — Fase 1) | Modul 1.1 | Filter 5 kategori, quick-add, keranjang persisten |
| 1.3 Detail Produk, Tentang Kami & Kontak | v1.0 (MVP — Fase 1) | Modul 1.1, 1.2 | Variant picker `steamed`/`frozen`, form acara WA, FAQ |
| 2.1 Halaman Checkout & Aturan Logistik Taraju | v1.0 (MVP — Fase 2) | Modul 1.2 | Validasi `steamed` vs zona, opsi Midtrans & COD lokal |
| 2.2 API Checkout (`POST /api/checkout`) & Midtrans Snap Token | v1.0 (MVP — Fase 2) | Modul 1.1, 2.1 | Validasi & hitung ulang harga/ongkir di server |
| 2.3 Webhook Midtrans, RPC Potong Stok & Pelacakan Pesanan | v1.0 (MVP — Fase 2) | Modul 2.2 | Verifikasi SHA512, potong stok atomik, `/order/[order_code]` |
| 3.1 Panel Admin Dapur (`/admin`) & Supabase Auth | v1.0 (MVP — Fase 3) | Modul 1.1, 2.3 | Saklar toko, stok varian, antrean order, tarif zona |
| 3.2 Aset Foto Asli, Maskot SVG, E2E Sandbox, Audit & Go-Live | v1.0 (MVP — Fase 3) | Modul 3.1 | WebP/AVIF, WCAG 2.2 AA, Vercel + Midtrans Production |
| Notifikasi WA Admin otomatis, Voucher/Hampers, Laporan Penjualan | v1.1 (Fase 4 — Pasca-Rilis) | v1.0 Go-Live | Opsional / iterasi berikutnya |

### 2.3 Route Map
| Route | Purpose | Access | Status |
|---|---|---|---|
| `/` | Beranda: Hero *3-Layer Editorial*, katalog menu dengan filter kategori, quick-add, ringkasan cerita brand & info bahan halal | Public | Planned |
| `/menu/[slug]` | Detail produk: foto asli, komposisi, pemilih varian (`steamed`/`frozen`), saran penyajian, sisa stok | Public | Planned |
| `/checkout` | Input data penerima, pilihan zona pengiriman Taraju/luar kota, validasi `steamed`, pembayaran Midtrans Snap & COD lokal | Public | Planned |
| `/order/[order_code]` | Pelacakan kode order (`Space Mono`), status pembayaran, stepper progres dapur, tombol konfirmasi WA otomatis | Public (by order code) | Planned |
| `/tentang-kami` | Narasi dapur keluarga Taraju, inspirasi adik kembar, transparansi 100% bahan halal | Public | Planned |
| `/kontak` | Titik *pick-up* Taraju, jam operasional, jadwal *batch frozen* (Rabu & Sabtu), form acara/arisan ke WA, FAQ | Public | Planned |
| `/admin/login` | Halaman login aman untuk pengelola dapur via Supabase Auth | Public (Admin only) | Planned |
| `/admin` | Dashboard dapur mobile-first: saklar buka-tutup toko, stok varian, antrean pesanan, tarif zona & info toko | Admin | Planned |
| `POST /api/checkout` | Validasi stok & aturan Taraju di server, simpan `orders` & `order_items`, generate Midtrans `snap_token` | Server API | Planned |
| `POST /api/webhooks/midtrans` | Callback Midtrans: verifikasi `SHA512`, update `payment_status`/`order_status`, panggil RPC `deduct_order_stock` | Webhook (Signed) | Planned |

## 3. Core User Flows
- **Flow A, Belanja Pembeli (Lokal / Luar Kota):** Pengunjung membuka `/` -> memilih kategori & varian (`steamed` atau `frozen`) -> menambah ke `CartDrawer` -> masuk `/checkout` -> mengisi data penerima & memilih zona pengiriman (zona luar kecamatan otomatis terkunci jika ada item `steamed`) -> memilih Midtrans Snap (atau COD khusus lokal) -> server mencatat order & mengembalikan `snap_token` -> pembeli menyelesaikan bayar -> diarahkan ke `/order/[order_code]` -> webhook melunasi order & memotong stok otomatis.
- **Flow B, Pelacakan & Pesanan Acara:** Pembeli membuka `/order/[order_code]` -> melihat progres dapur (`Menunggu Bayar` -> `Pesanan Baru` -> `Sedang Dikukus` -> `Diantar / Siap Ambil` -> `Selesai`) -> klik tombol WhatsApp terformat otomatis untuk konfirmasi cepat. Untuk acara/arisan, pengunjung membuka `/kontak` -> mengisi form acara -> diarahkan ke chat WA admin.
- **Flow C, Operasional Admin Dapur:** Admin login di `/admin/login` (Supabase Auth) -> membuka `/admin` di HP -> menyalakan/mematikan saklar *Toko Buka* -> memperbarui status (`available`, `sold_out`, `preorder`) dan jumlah stok per varian -> memperbarui status pesanan (`new` -> `steaming` -> `delivering` -> `completed`) dan menghubungi pembeli via tautan WA cepat.

## 4. Data Architecture

### 4.1 Active Entities (Target Schema Fase 1)
| Entity (table) | Purpose | Read access | Write access |
|---|---|---|---|
| `store_settings` | Status buka-tutup toko (`is_open`), nomor WA, jam operasional, jadwal *batch frozen* | Public | Admin only |
| `shipping_zones` | Daftar zona pengiriman (Taraju Pick-up, Kurir Lokal, Batch Singaparna/Tasik, Next-Day Luar Kota), tarif flat, flag `supports_steamed` | Public | Admin only |
| `products` | Katalog produk dimsum, slug, kategori, deskripsi, komposisi, saran penyajian | Public | Admin only |
| `product_variants` | Varian per produk (`fulfillment_type`: `steamed` / `frozen`), harga, jumlah stok, status (`available` / `sold_out` / `preorder`) | Public | Admin only & RPC `deduct_order_stock(order_id)` via server |
| `orders` | Header pesanan (`order_code`, data penerima, `shipping_zone_id`, `payment_method`, `payment_status`, `order_status`, `snap_token`) | Publik terbatas per `order_code` & Admin | Server (`POST /api/checkout` & webhook Midtrans) + Admin |
| `order_items` | Rincian item pesanan dengan *snapshot* harga & kuantitas saat transaksi | Mengikuti akses `orders` & Admin | Server (`POST /api/checkout`) |

Storage buckets: `product-images` (public read, admin-only write, format WebP/AVIF terkompresi).

### 4.2 Planned Migrations
| Version | Change | RLS policy |
|---|---|---|
| v1.0 (Modul 1.1) | Pembuatan tabel `store_settings`, `shipping_zones`, `products`, `product_variants`, `orders`, `order_items` + RPC `deduct_order_stock(order_id)` | RLS aktif di seluruh tabel: public read katalog/pengaturan/zona; write khusus Admin & Service Role |
| v1.1 (Fase 4) | Tabel voucher/promo dan view/agregasi laporan penjualan mingguan (jika dilanjutkan) | Public read kode voucher valid terbatas; manajemen & laporan khusus Admin |

## 5. Quality Standards
- **Visual identity:** see `DESIGN.md` (*Minimalist Cartoonist*, Warm Cream `#FAF7F2`, Charcoal Ink `#1E1E1E`, Chili Red `#D93829`, `Fredoka` + `Spline Sans` + `Space Mono`).
- **Performance and accessibility targets:** Foto produk wajib WebP/AVIF via `next/image` dengan rasio tetap agar bebas CLS (`CLS < 0.1`); LCP hero diprioritaskan (`preload` / `fetchPriority="high"`, target `LCP < 2.5s`); kontras minimal WCAG 2.2 AA; target sentuh minimal `44px`; dukungan penuh `prefers-reduced-motion`.
- **Security:** Kalkulasi harga dan ongkir wajib dihitung ulang di server (`POST /api/checkout`); webhook Midtrans wajib memverifikasi `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`; seluruh tabel dilindungi RLS; secret key (`SUPABASE_SERVICE_ROLE_KEY`, `MIDTRANS_SERVER_KEY`) hanya di server; halaman & aksi `/admin` terproteksi Supabase Auth.
- **Privacy and compliance:** Data penerima (nama, nomor WA, alamat) hanya digunakan untuk pemrosesan & pengiriman pesanan; klaim produk menggunakan frasa "100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet" (tidak mengklaim sertifikasi resmi sebelum sertifikat dimiliki).
- **Content moderation:** Tidak berlaku untuk MVP (tidak ada fitur komentar, ulasan publik, atau unggahan konten oleh pengguna).
