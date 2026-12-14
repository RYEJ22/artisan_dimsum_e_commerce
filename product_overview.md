# PRODUCT.md — Twin Kitchen

## 1. Identitas Produk
- **Nama Produk:** Twin Kitchen (Website E-Commerce & Manajemen Dapur Dimsum Keluarga)
- **Tagline:** *Gigitan Hangat, Bahagia Sekeluarga.*
- **Lokasi Operasional:** Kecamatan Taraju, Kabupaten Tasikmalaya, Jawa Barat 46474
- **Model Bisnis:** Direct-to-Consumer (D2C) kuliner rumahan tanpa perantara aplikasi ojek online.
- **Cerita Brand:** Lahir dari dapur keluarga di dataran tinggi Taraju, terinspirasi oleh sepasang adik kembar di keluarga kami. Menghadirkan dimsum buatan tangan setiap pagi dengan 100% bahan halal, tanpa babi, tanpa mirin, dan tanpa pengawet.

## 2. Target Pengguna
1. **Pembeli Lokal (Taraju & Sekitarnya):** Memesan dimsum kukus siap santap atau frozen untuk konsumsi keluarga, arisan, dan acara rumah (via Pick-up atau Kurir Lokal).
2. **Pembeli Luar Kecamatan / Luar Kota (Singaparna, Kota Tasikmalaya, Bandung, dst.):** Memesan dimsum *frozen* kemasan vakum melalui pengiriman *batch* terjadwal (Rabu & Sabtu) atau ekspedisi *next-day*.
3. **Admin Dapur (Ibu / Pengelola):** Mengelola status buka-tutup toko, stok harian per varian, pesanan masuk, dan tarif zona kirim langsung dari HP.

## 3. Fitur Inti (MVP Commercial-Grade)
- **Centered Layered Editorial Hero:** Tampilan pembuka dengan model dimsum di tengah dan tipografi horizontal tembus pandang (*3-Layer Sandwich*).
- **Katalog Menu & Variant Picker Interaktif:** Filter kategori (`Semua`, `Dimsum Kukus`, `Dimsum Frozen`, `Paket Hemat`, `Pelengkap`) dengan pemilihan varian dan status stok *real-time*.
- **Aturan Logistik Cerdas Taraju:** Validasi otomatis di keranjang/checkout—varian `steamed` (kukus) hanya untuk *Pick-up* & *Kurir Lokal Taraju*, sedangkan varian `frozen` (vakum) tersedia untuk lokal maupun pengiriman *batch* / ekspedisi luar kota.
- **Checkout & Pembayaran Midtrans Snap:** Dukungan QRIS, Virtual Account, dan e-Wallet (plus opsi COD khusus lokal/pick-up), pencatatan order di Supabase sebelum pembayaran, serta *webhook* tervalidasi untuk update status bayar dan pemotongan stok otomatis.
- **Pelacakan Status Pesanan (`/order/[order_code]`):** Stepper progres dapur (`Menunggu Bayar` → `Pesanan Baru` → `Sedang Dikukus` → `Diantar / Siap Ambil` → `Selesai`) dan tombol konfirmasi cepat ke WhatsApp.
- **Panel Admin Dapur (`/admin`):** Antarmuka *mobile-first* dengan aksi satu ketukan untuk update stok dan status pesanan.

## 4. Tech Stack
- **Frontend & Backend:** Next.js (App Router), TypeScript (`strict: true`), Tailwind CSS
- **Database, Auth & Storage:** Supabase (PostgreSQL + RLS, Supabase Auth, Supabase Storage)
- **Payment Gateway:** Midtrans Snap
- **Deployment:** Vercel