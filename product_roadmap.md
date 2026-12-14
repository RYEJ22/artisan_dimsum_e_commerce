# PRODUCT_ROADMAP.md — Twin Kitchen

## Fase 1 — Fondasi, Katalog & Hero Editorial (Minggu 1)
- Setup proyek Next.js App Router, TypeScript ketat, Tailwind CSS, dan token `DESIGN.md`.
- Eksekusi skema database Supabase (`store_settings`, `shipping_zones`, `products`, `product_variants`, `orders`, `order_items`) beserta RLS.
- Implementasi halaman Beranda (`/` dengan Hero *3-Layer Editorial*), Detail Produk (`/menu/[slug]`), Tentang Kami (`/tentang-kami`), dan Kontak (`/kontak`).
- Implementasi Keranjang Belanja (*Slide-over Cart Drawer*) dengan *state* persisten.

## Fase 2 — Checkout Taraju & Integrasi Midtrans Snap (Minggu 2)
- Implementasi halaman `/checkout` dengan validasi otomatis `steamed` vs `frozen` terhadap zona pengiriman Taraju.
- Pembuatan API `POST /api/checkout` (validasi stok, kalkulasi server-side, generate `snap_token`).
- Pembuatan API `POST /api/webhooks/midtrans` (verifikasi *signature key*, update status bayar, pemotongan stok atomik via RPC `deduct_order_stock`).
- Implementasi halaman pelacakan `/order/[order_code]` dan tombol konfirmasi WA.

## Fase 3 — Panel Admin Dapur & Uji Coba Produksi (Minggu 3)
- Implementasi `/admin` dengan Supabase Auth (Saklar Toko, Kelola Stok Varian, Antrean Pesanan, Pengaturan Zona).
- Penggantian seluruh foto sementara dengan foto asli dimsum Twin Kitchen (WebP/AVIF) dan aset SVG maskot *Twin Dumplings*.
- Pengujian *end-to-end* di Midtrans Sandbox, audit aksesibilitas WCAG 2.2 AA, dan uji performa mobile.
- Go-Live di Vercel + aktivasi Midtrans Production.

## Fase 4 — Pengembangan Pasca-Rilis (Opsional / Iterasi Berikutnya)
- Notifikasi otomatis pesanan baru ke WhatsApp Admin via webhook gateway.
- Fitur kode voucher promo / paket hampers musiman (Ramadan / Lebaran).
- Laporan rekap penjualan mingguan dan menu terlaris di halaman Admin.