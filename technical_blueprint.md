# BLUEPRINT.md — Arsitektur Teknis Twin Kitchen

## 1. Struktur Folder Proyek (Next.js App Router)
```text
src/
├── app/
│   ├── (storefront)/
│   │   ├── page.tsx                  # Beranda (Hero 3-Layer + Katalog)
│   │   ├── menu/[slug]/page.tsx      # Detail Produk & Variant Picker
│   │   ├── checkout/page.tsx         # Checkout & Midtrans Snap
│   │   ├── order/[order_code]/page.tsx # Pelacakan Status Pesanan
│   │   ├── tentang-kami/page.tsx     # Brand Story Taraju
│   │   └── kontak/page.tsx           # Lokasi, FAQ & Form Acara
│   ├── admin/
│   │   ├── login/page.tsx            # Login Admin (Supabase Auth)
│   │   └── page.tsx                  # Dashboard Dapur (Stok, Order, Zona)
│   └── api/
│       ├── checkout/route.ts         # Validasi server + buat order + Snap token
│       └── webhooks/midtrans/route.ts # Callback Midtrans + potong stok atomik
├── components/
│   ├── ui/                           # Button, Badge, QuantityStepper, Modal
│   ├── layout/                       # Navbar, Footer, CartDrawer
│   ├── hero/                         # HeroTwinKitchen (3-Layer Sandwich)
│   ├── menu/                         # ProductCard, VariantPicker, CategoryFilter
│   └── admin/                        # AdminOrderCard, StockToggleRow
└── lib/
    ├── supabase/                     # client.ts, server.ts, admin.ts (Service Role)
    ├── midtrans.ts                   # Helper Snap API & signature verification
    └── format.ts                     # Format Rupiah (tabular-nums) & WA link builder
```

## 2. Alur Data Transaksi (Sequence)
1. **Client (`/checkout`):** Mengirim daftar `{ variant_id, qty }`, data penerima, `shipping_zone_id`, dan `payment_method` ke `POST /api/checkout`.
2. **Server (`/api/checkout`):**
   - Mengecek `store_settings.is_open`.
   - Mengambil harga & stok asli dari `product_variants` serta tarif dari `shipping_zones`.
   - Memvalidasi aturan Taraju: menolak jika ada item `fulfillment_type === 'steamed'` sementara `shipping_zones.supports_steamed === false`.
   - Menyimpan baris ke `orders` (`payment_status = 'pending'`) dan `order_items` (dengan *snapshot* harga).
   - Jika `payment_method === 'midtrans'`, memanggil Midtrans Snap API untuk mendapatkan `snap_token`, lalu mengembalikannya ke client.
3. **Midtrans Webhook (`POST /api/webhooks/midtrans`):**
   - Memverifikasi `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`.
   - Jika `settlement`/`capture`: update `payment_status = 'paid'`, `order_status = 'new'`, dan eksekusi RPC `deduct_order_stock(order_id)`.
   - Jika `expire`/`cancel`/`deny`: update `payment_status = 'expired' | 'failed'` dan `order_status = 'cancelled'`.

## 3. Environment Variables Wajib
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (khusus server API route)
- `MIDTRANS_SERVER_KEY` (khusus server)
- `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`
- `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION` (`false` untuk Sandbox, `true` untuk Production)