# PRD.md — Twin Kitchen E-Commerce & Kitchen Admin

## 1. Latar Belakang & Masalah
Twin Kitchen adalah usaha dimsum rumahan keluarga di Kecamatan Taraju, Kabupaten Tasikmalaya. Pencatatan pesanan manual via chat WhatsApp sering menyebabkan:
- Kesulitan melacak stok harian antara varian kukus dan frozen.
- Risiko salah hitung total belanja dan ongkir per wilayah.
- Konfirmasi transfer manual yang menyita waktu di dapur.
- Layanan ojek online reguler belum menjangkau Taraju secara optimal, sehingga dibutuhkan alur pengiriman lokal & *batch* luar kota yang jelas.

## 2. Tujuan & Metrik Keberhasilan
- **Efisiensi Order:** Pembeli menyelesaikan pemesanan hingga bayar di bawah 2 menit di perangkat mobile.
- **Akurasi Stok & Transaksi:** 100% pesanan tercatat otomatis di database Supabase sebelum pembayaran; stok berkurang otomatis setelah pembayaran lunas.
- **Kemudahan Operasional Dapur:** Admin dapat mengubah status pesanan atau stok menu dalam 1–2 ketukan dari HP.

## 3. Kebutuhan Fungsional (Functional Requirements)

### A. Storefront (Pembeli)
1. **Beranda (`/`):** Hero *3-Layer Editorial*, katalog menu dengan filter kategori, tombol tambah cepat (*quick-add*), ringkasan cerita brand, dan informasi bahan halal.
2. **Detail Produk (`/menu/[slug]`):** Foto produk asli, komposisi, pemilih varian (`steamed` / `frozen`), saran penyajian, dan indikator sisa stok.
3. **Keranjang Belanja (Slide-over Drawer):** Ubah jumlah porsi, hapus item, ringkasan subtotal otomatis, dan validasi tipe produk (`steamed` vs `frozen`).
4. **Checkout (`/checkout`):**
   - Input data penerima (Nama, WhatsApp, Alamat lengkap, Catatan dapur).
   - Pilihan zona pengiriman dari database (`Ambil di Dapur Taraju`, `Kurir Lokal Taraju`, `Batch Frozen Singaparna/Tasik`, `Ekspedisi Next-Day Luar Kota`).
   - Jika keranjang mengandung produk `steamed`, opsi zona luar kecamatan otomatis terkunci dengan penjelasan ramah.
   - Integrasi **Midtrans Snap** (`midtrans`) serta opsi `cod` khusus Pick-up / Lokal Taraju.
5. **Status Pesanan (`/order/[order_code]`):** Menampilkan kode order, status pembayaran, progres dapur, dan tombol WA terformat otomatis.
6. **Tentang Kami (`/tentang-kami`) & Kontak (`/kontak`):** Narasi dapur keluarga Taraju, titik *pick-up*, jam operasional, jadwal *batch frozen*, form pesanan acara/arisan ke WA, dan FAQ.

### B. Panel Admin Dapur (`/admin`)
1. **Autentikasi:** Login aman via Supabase Auth (hanya akun admin terdaftar).
2. **Saklar Operasional:** Toggle *Toko Buka* / *Tutup Sementara*.
3. **Manajemen Stok & Menu:** Ubah status (`available`, `sold_out`, `preorder`) dan jumlah stok per varian secara langsung.
4. **Manajemen Pesanan:** Daftar pesanan masuk, tombol ubah status (`new` → `steaming` → `delivering` → `completed`), dan tautan cepat ke WhatsApp pembeli.
5. **Pengaturan Zona & Info Toko:** Edit tarif flat pengiriman, nomor WA, dan jadwal *batch frozen*.

## 4. Kebutuhan Non-Fungsional
- **Keamanan:** Kalkulasi harga dan ongkir wajib dilakukan ulang di server (`/api/checkout`); webhook Midtrans wajib memverifikasi `SHA512` *signature key*; seluruh tabel dilindungi Row Level Security (RLS).
- **Performa:** Foto produk wajib berformat WebP/AVIF via `next/image` dengan rasio tetap agar bebas CLS; LCP hero diprioritaskan (`preload` / `fetchPriority="high"`).
- **Aksesibilitas:** Kontras minimal WCAG 2.2 AA dan dukungan penuh `prefers-reduced-motion`.