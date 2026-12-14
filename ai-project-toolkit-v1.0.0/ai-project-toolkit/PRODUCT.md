# PRODUCT: Twin Kitchen

Read by SOP-02, SOP-13, and SOP-14. Keep it short and concrete.

## Users
- **Primary user (Pembeli Lokal — Taraju & Sekitarnya):** Keluarga dan warga Kecamatan Taraju, Kabupaten Tasikmalaya yang memesan dimsum kukus siap santap atau frozen untuk konsumsi harian, arisan, dan acara rumah via Pick-up atau Kurir Lokal.
- **Secondary user (Pembeli Luar Kecamatan / Luar Kota):** Pelanggan di Singaparna, Kota Tasikmalaya, Bandung, dan sekitarnya yang memesan dimsum *frozen* kemasan vakum melalui pengiriman *batch* terjadwal (Rabu & Sabtu) atau ekspedisi *next-day*.
- **Internal user (Admin Dapur — Ibu / Pengelola):** Pengelola dapur keluarga yang memperbarui status buka-tutup toko, stok harian per varian, pesanan masuk, dan tarif zona kirim langsung dari HP.

## Problem
Pencatatan pesanan dimsum rumahan secara manual via chat WhatsApp menyulitkan pelacakan stok harian antara varian kukus (`steamed`) dan `frozen`, rawan salah hitung total belanja serta ongkir per wilayah, menyita waktu dapur untuk cek transfer manual, dan belum memiliki alur pengiriman yang jelas karena ojek online reguler belum menjangkau Kecamatan Taraju secara optimal.

## Value Proposition
*Gigitan Hangat, Bahagia Sekeluarga.* — Dimsum buatan tangan setiap pagi dari dapur keluarga Taraju (100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet) yang bisa dipesan langsung dengan stok real-time, ongkir otomatis sesuai zona Taraju & batch luar kota, serta pembayaran instan tanpa perantara ojek online.

## Product Voice
- **Language:** Bahasa Indonesia
- **Tone:** Hangat, ramah keluarga, jujur, dan ringkas (natural conversational Bahasa Indonesia)
- **Words to use:** buatan tangan setiap pagi, 100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet, dapur keluarga Taraju, kukus hangat, frozen vakum, pesan cepat, siap santap.
- **Words to avoid:** jargon teknis korporat, bahasa terlalu formal/kaku, klaim sertifikasi resmi sebelum sertifikat dimiliki, atau janji pengiriman instan di luar jangkauan zona Taraju.

## Success Criteria
- **Efisiensi Order:** Pembeli menyelesaikan pemesanan hingga bayar di bawah 2 menit di perangkat mobile.
- **Akurasi Stok & Transaksi:** 100% pesanan tercatat otomatis di database Supabase sebelum pembayaran; stok berkurang otomatis setelah pembayaran lunas via Midtrans webhook.
- **Kemudahan Operasional Dapur:** Admin dapat mengubah status pesanan atau stok menu dalam 1–2 ketukan dari HP untuk mencapai target MVP Commercial-Grade (Go-Live di Vercel + aktivasi Midtrans Production).

## Non-Goals
- Integrasi kurir ojek online real-time (Gojek/Grab/ShopeeFood) karena belum menjangkau Taraju secara optimal.
- Pembuatan aplikasi mobile native (Android/iOS); seluruh pengalaman pembeli dan admin dapur berbasis web mobile-first.
- Sistem voucher promo, notifikasi WA otomatis via webhook gateway, dan laporan analitik mingguan (ditunda ke Fase 4 pasca-rilis).
