# CORE_CONTEXT: Twin Kitchen

## Project Purpose
Twin Kitchen: Website E-Commerce & Manajemen Dapur Dimsum Keluarga — *Gigitan Hangat, Bahagia Sekeluarga.* Memecahkan masalah pencatatan pesanan manual via WhatsApp (stok kukus vs frozen, salah hitung ongkir per zona, konfirmasi transfer manual) untuk usaha kuliner rumahan di Kecamatan Taraju, Kabupaten Tasikmalaya, Jawa Barat 46474.
- **Storefront & Katalog Real-Time:** Hero *3-Layer Editorial Sandwich*, katalog menu dengan filter kategori (`Semua`, `Dimsum Kukus`, `Dimsum Frozen`, `Paket Hemat`, `Pelengkap`), variant picker (`steamed`/`frozen`), dan keranjang slide-over persisten.
- **Aturan Logistik Cerdas Taraju & Midtrans Snap:** Validasi otomatis zona pengiriman (varian `steamed` terkunci khusus *Pick-up* & *Kurir Lokal Taraju*; `frozen` vakum tersedia untuk lokal, *batch* Rabu/Sabtu, & ekspedisi *next-day*), pembayaran Midtrans Snap (QRIS, VA, e-Wallet) + COD khusus lokal, serta pemotongan stok atomik via webhook.
- **Panel Admin Dapur Mobile-First:** Kontrol buka-tutup toko, stok varian harian, antrean status pesanan (`new` -> `steaming` -> `delivering` -> `completed`), dan tarif zona dalam 1–2 ketukan dari HP.
- **End Goal:** MVP Commercial-Grade (Go-Live di Vercel + aktivasi Midtrans Production). Monetization: Direct-to-Consumer (D2C) penjualan dimsum kukus siap santap dan frozen vakum langsung dari dapur keluarga tanpa komisi perantara ojek online.

## Visual Identity (Details in `DESIGN.md`)
- **Theme:** Minimalist Cartoonist (Editorial Light Mode), accent `#D93829`, border tegas `1.5px #1E1E1E` dengan *offset shadow* tipis `2px 3px 0 #1E1E1E` pada CTA utama, dan tipografi heading bulat ramah `Fredoka` dipadukan `Spline Sans` + `Space Mono`.
- **Tokens:** surface `#FAF7F2`, ink `#1E1E1E`, accent `#D93829`. Seluruh komponen wajib menggunakan CSS custom properties dari `DESIGN.md`.

## Tech Stack
- Next.js (App Router), TypeScript (`strict: true`). Version: cek `package.json` saat inisialisasi proyek.
- Supabase: Auth (`@supabase/ssr`, khusus akun admin terdaftar), PostgreSQL + RLS, Storage (foto produk WebP/AVIF & aset).
- Input validation: Zod (validasi payload checkout & aksi admin).
- Database types: Supabase generated types in `types/database.types.ts`.
- Styling: Tailwind CSS utilities untuk layout dan type scale; CSS Modules (`*.module.css`) untuk keyframes, efek 3-Layer Editorial Sandwich, dan token mapping. Ikuti token di `DESIGN.md`.
- Fonts: `next/font/google` (`Fredoka`, `Spline Sans`, `Space Mono`).
- Icons: `lucide-react` + ilustrasi garis SVG maskot *Twin Dumplings* (`stroke-width: 1.5px–2px`).
- Integrations:
  - **Midtrans Snap:** Pembayaran QRIS, Virtual Account, e-Wallet. Env server-only: `MIDTRANS_SERVER_KEY`; client: `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`, `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION`. Webhook wajib memverifikasi `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`. Tema Snap: `#D93829` & `#FAF7F2`.
  - **WhatsApp Deep Link (`wa.me`):** Tautan konfirmasi pesanan terformat otomatis dari `/order/[order_code]`, form acara/arisan di `/kontak`, dan tautan cepat dari `/admin`.
  - **Vercel:** Hosting & deployment produksi.
- Browser support (proposed; edit if your targets differ): Baseline Widely available features need no fallback. Newer features only with feature detection and a fallback of at most 20 lines and no new dependency. No polyfills.
- Imports use the `@/*` alias for `src/*` (confirm in `tsconfig.json`).

Read `package.json` before assuming versions of Next.js (the LCP image prop is `priority` or `preload` depending on the version), Tailwind, your UI kit, Zod, or the package manager. Confirm with the user if different. Do not add dependencies without permission.

## Standard Folder Structure
```text
src/
  app/
    (storefront)/
      page.tsx                      # Beranda (Hero 3-Layer Editorial + Katalog)
      menu/[slug]/page.tsx          # Detail Produk & Variant Picker
      checkout/page.tsx             # Checkout Taraju & Midtrans Snap
      order/[order_code]/page.tsx   # Pelacakan Status Pesanan & Tombol WA
      tentang-kami/page.tsx         # Brand Story Dapur Keluarga Taraju
      kontak/page.tsx               # Lokasi Pick-up, Jadwal Batch, FAQ & Form Acara
    admin/
      login/page.tsx                # Login Admin (Supabase Auth)
      page.tsx                      # Dashboard Dapur (Stok, Order, Zona, Saklar Toko)
    api/
      checkout/route.ts             # Validasi server + buat order + Midtrans Snap token
      webhooks/midtrans/route.ts    # Callback Midtrans + verifikasi SHA512 + potong stok atomik
    error.tsx  not-found.tsx
  components/
    ui/                             # Button, Badge, QuantityStepper, Modal/Drawer primitives
    layout/                         # Navbar, Footer, CartDrawer
    hero/                           # HeroTwinKitchen (3-Layer Sandwich)
    menu/                           # ProductCard, VariantPicker, CategoryFilter
    admin/                          # AdminOrderCard, StockToggleRow
  lib/
    supabase/                       # client.ts, server.ts, admin.ts (Service Role)
    midtrans.ts                     # Helper Snap API & SHA512 signature verification
    format.ts                       # Format Rupiah (tabular-nums) & WA link builder
  hooks/                            # use-prefers-reduced-motion, use-page-visibility
  types/                            # database.types.ts (Supabase generated)
supabase/                           # migrations/, tests/
docs/                               # ROADMAP.md, ai/ (CORE_CONTEXT, CODING_STANDARDS, WORKFLOW_SKILLS, PATTERNS), business/ (BLUEPRINT, PRD, PRODUCT_ROADMAP)
PRODUCT.md  DESIGN.md
```

## Data & Access Control (Target; verify against actual schema)
| Table | Read | Write |
|---|---|---|
| `store_settings` | Public | Admins only (Supabase Auth) |
| `shipping_zones` | Public | Admins only (Supabase Auth) |
| `products` | Public | Admins only (Supabase Auth) |
| `product_variants` | Public | Admins only; stok dipotong atomik via RPC `deduct_order_stock(order_id)` dari server |
| `orders` | Publik hanya via `order_code` spesifik (terbatas) & Admins | INSERT via server (`POST /api/checkout` / Service Role); UPDATE via webhook Midtrans & Admins |
| `order_items` | Mengikuti akses `orders` & Admins | INSERT via server saat checkout (snapshot harga); tidak diubah langsung oleh client |

Storage: `product-images` (public read, admin-only write, foto produk WebP/AVIF terkompresi, batas ukuran file dikonfirmasi saat setup bucket).

## Architectural Constraints (Never Violate)
1. Default to Server Components. Place `'use client'` only on the smallest leaf components requiring interactivity, state, or browser APIs.
2. Perform first-party mutations via Server Actions (panel admin). Use Route Handlers only for webhooks (`POST /api/webhooks/midtrans`), external payment orchestration (`POST /api/checkout` untuk Midtrans Snap), and streaming.
3. Enforce authorization on the server (layouts, pages, actions) and via RLS. Use Middleware only for session refresh and optimistic redirects.
4. Modify database schemas strictly via SQL migrations. Every exposed table must have RLS enabled.
5. Keep secrets (`SUPABASE_SERVICE_ROLE_KEY`, `MIDTRANS_SERVER_KEY`) strictly on the server.
6. Design mobile-first for `360px` to `414px` viewports. Zero horizontal overflow allowed.
7. Treat `DESIGN.md` as the single source of truth for all visual and UI decisions.
8. Execute one module at a time according to the Definition of Done in `docs/ROADMAP.md`.
9. Write all user-facing UI text in Bahasa Indonesia, tone: hangat, ramah keluarga, jujur, dan ringkas.
10. Use generated types from `types/database.types.ts` for all database queries and mutations. Regenerate after every migration.
11. Wrap mandatory atomic multi-table writes and stock deduction in a single Postgres function (RPC `deduct_order_stock(order_id)`) rather than sequential queries.
12. Never present simulated, sample, or demo data as live or real. Label every non-production data source in the UI. Phrase compliance/halal claims accurately (gunakan "100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet"; jangan klaim "bersertifikat halal" sebelum sertifikat resmi dimiliki).
13. Business figures (unit economics, market size, break-even) have one source: `docs/business/`. Never invent figures or sources; unknown values stay marked `TBD` (SOP-21, SOP-22).

## Roadmap Summary (Details in `docs/ROADMAP.md`)
1. **Phase 1 (Minggu 1):** Fondasi proyek, skema Supabase + RLS, Beranda (Hero 3-Layer Editorial), Katalog, Detail Produk, Tentang Kami, Kontak, dan Cart Drawer persisten.
2. **Phase 2 (Minggu 2):** Checkout dengan aturan logistik Taraju (`steamed` vs `frozen`), API `/api/checkout` + Midtrans Snap, webhook `/api/webhooks/midtrans` + RPC `deduct_order_stock`, dan pelacakan `/order/[order_code]`.
3. **Phase 3 (Minggu 3):** Panel Admin Dapur (`/admin` dengan Supabase Auth), aset foto asli & SVG maskot *Twin Dumplings*, pengujian E2E Midtrans Sandbox, audit WCAG 2.2 AA & performa mobile, lalu Go-Live di Vercel + Midtrans Production.
4. **Track B (paralel, non-kode):** Dokumen bisnis, market sizing, unit economics, dan proyeksi keuangan di `docs/business/` (SOP-21 & SOP-22).

## Stitch Reference Rule
- UI layout references live in `design-reference/stitch/` (paired desktop & mobile `code.html` exports).
- Always read the matching desktop and mobile `code.html` files BEFORE creating or modifying any page/component.
- Decompose Stitch HTML into modular Next.js App Router + Tailwind components using tokens from `DESIGN.md`; never copy raw Stitch HTML, inline Tailwind CDN scripts, dummy copy ("Dapur BiteBite"/"Bintaro"), or temporary `lh3.googleusercontent.com` image URLs.
- If Stitch HTML conflicts with `PRODUCT.md` or `DESIGN.md`, the project docs always win.

## How to Start Work
1. Read this file, `CODING_STANDARDS.md`, and only the active module section in `docs/ROADMAP.md`.
2. Present a brief implementation plan before writing code.
3. Verify output against the module's Definition of Done.
