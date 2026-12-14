# Twin Kitchen: Product Roadmap (Strategy Reference)

> **Status of this document:** strategy reference. Technical module status, order, and Definition of Done live in `docs/ROADMAP.md`. Do not use this file to start or verify technical modules.
> Execution principles: mobile-first tanpa overflow (`360px–414px`), validasi server-side ketat untuk harga & logistik Taraju, branch isolation per fitur, dan verifikasi Midtrans Sandbox sebelum Go-Live.

## Current State

```text
v0.1 (Planning) --> v1.0 (MVP Go-Live) --> v1.1 (Post-Launch Ops) --> v2.0 (Scale & Loyalty)
 (saat ini)          (Minggu 1–3)           (Pasca-rilis)              (Jangka panjang)
```

| Capability | Status | Target version |
|---|---|---|
| Fondasi proyek, skema Supabase + RLS, Beranda Hero 3-Layer, Katalog & Cart Drawer | Planned | v1.0 (Fase 1 — Minggu 1) |
| Checkout aturan logistik Taraju, Midtrans Snap, Webhook SHA512 + RPC potong stok, `/order/[order_code]` | Planned | v1.0 (Fase 2 — Minggu 2) |
| Panel Admin Dapur (`/admin`), aset foto asli & maskot SVG, E2E Sandbox, WCAG 2.2 AA, Go-Live Vercel | Planned | v1.0 (Fase 3 — Minggu 3) |
| Notifikasi WA Admin otomatis via webhook, kode voucher/hampers musiman, rekap penjualan mingguan | Planned | v1.1 (Fase 4 — Pasca-Rilis) |

## v0.1: Pre-Launch & Specification (Current)
- Spesifikasi desain (`DESIGN.md`), identitas produk (`PRODUCT.md`), kebutuhan fungsional (`PRD.md`), arsitektur teknis (`CORE_CONTEXT.md`), dan peta modul (`docs/ROADMAP.md`) telah tersusun lengkap untuk eksekusi.

## v1.0: MVP Commercial-Grade (Minggu 1–3)
Focus: Meluncurkan website e-commerce D2C Twin Kitchen dan panel admin dapur mobile-first yang siap menerima transaksi nyata di Taraju & luar kota.
- **Fase 1 (Minggu 1):** Fondasi Next.js + Supabase + RLS, Beranda dengan Hero *3-Layer Editorial*, katalog menu & filter kategori, Detail Produk (`/menu/[slug]`), Tentang Kami, Kontak, dan Cart Drawer persisten.
- **Fase 2 (Minggu 2):** Checkout dengan aturan logistik otomatis Taraju (`steamed` vs `frozen`), API `/api/checkout` + Midtrans Snap, webhook `/api/webhooks/midtrans` dengan verifikasi SHA512 & pemotongan stok atomik via RPC `deduct_order_stock`, serta pelacakan `/order/[order_code]`.
- **Fase 3 (Minggu 3):** Panel Admin Dapur (`/admin`) dengan Supabase Auth, penggantian seluruh aset dengan foto asli WebP/AVIF & SVG maskot *Twin Dumplings*, uji E2E di Midtrans Sandbox, audit WCAG 2.2 AA & performa mobile, lalu Go-Live di Vercel + aktivasi Midtrans Production.

## v1.1: Pengembangan Pasca-Rilis (Pasca-Go-Live / Opsional)
Focus: Mengurangi beban operasional harian dapur dan mendorong repeat order serta penjualan musiman.
- Notifikasi otomatis pesanan baru ke WhatsApp Admin melalui webhook gateway.
- Fitur kode voucher promo dan paket hampers musiman (Ramadan / Lebaran).
- Laporan rekap penjualan mingguan dan menu terlaris di halaman `/admin`.

## v2.0: Ekspansi & Skala Operasional (Jangka Panjang)
Focus: Memperluas kapasitas produksi dan kanal distribusi setelah v1.0 mencapai stabilitas operasional dan unit economics tervalidasi di `docs/business/BLUEPRINT.md`.
- Evaluasi perluasan zona *batch* luar kota, manajemen pre-order acara/katering terstruktur, dan program pelanggan berulang berdasarkan data penjualan aktual v1.0–v1.1.

## Git and Release Standard
1. **Branch isolation:** one branch per feature (`feat/<name>`) from `main`, so production stays safe.
2. **Before merge:** run SQL migrations and verify RLS, run `npx tsc --noEmit` with zero errors, test the main flow locally (termasuk Midtrans Sandbox untuk alur pembayaran), and confirm no secrets are committed.
3. **Merge and deploy:** merge to `main`, push, and confirm the Vercel deployment status is Ready.
