# Twin Kitchen: Master Blueprint

> **Status:** Draft  **Version:** 1.0  **Last updated:** 2026-12-14  **Currency:** IDR
> Read by SOP-21 and SOP-22. Every figure needs a status (Assumption, Measured, External source) in the Assumption Register at the end. Unknown values stay `[TBD]`.

## Contents
1. Executive Summary
2. Problem and Solution
3. Business Model
4. Market, Competitors, and Unit Economics
5. Risks and Hard Questions
6. Product and Operations
7. Team
8. Roadmap Links
9. Assumption Register and Reconciliation Anchors

---

## 1. Executive Summary
- **What it is:** Twin Kitchen adalah website e-commerce Direct-to-Consumer (D2C) dan panel manajemen dapur untuk usaha dimsum rumahan keluarga (*Gigitan Hangat, Bahagia Sekeluarga*) di Kecamatan Taraju, Kabupaten Tasikmalaya, Jawa Barat 46474.
- **For whom:** Pembeli lokal di Taraju & sekitarnya (dimsum kukus siap santap dan frozen untuk konsumsi harian/arisan) serta pembeli luar kecamatan/luar kota (Singaparna, Kota Tasikmalaya, Bandung, dst.) untuk dimsum frozen kemasan vakum.
- **Why now:** Layanan ojek online reguler belum menjangkau Taraju secara optimal, sementara pemesanan manual via WhatsApp menimbulkan risiko salah hitung ongkir/total, kesulitan kontrol stok kukus vs frozen, dan menyita waktu dapur untuk cek transfer manual.
- **Ask or goal:** MVP Commercial-Grade (Go-Live di Vercel + aktivasi Midtrans Production) dalam 3 minggu.

## 2. Problem and Solution
| | |
|---|---|
| **Problem** | Pencatatan pesanan manual via chat WhatsApp menyulitkan pelacakan stok harian antara varian `steamed` (kukus) dan `frozen`, rawan salah hitung total belanja dan ongkir per wilayah, menyita waktu dapur untuk konfirmasi transfer manual, serta belum memiliki alur pengiriman yang jelas karena ojek online reguler belum menjangkau Kecamatan Taraju secara optimal. |
| **Solution** | Website e-commerce D2C mobile-first (Next.js + Supabase + Midtrans Snap) dengan katalog & stok real-time, validasi logistik otomatis Taraju (`steamed` hanya untuk Pick-up & Kurir Lokal Taraju; `frozen` vakum untuk lokal, batch Rabu/Sabtu, & ekspedisi next-day), pelacakan pesanan `/order/[order_code]`, dan panel admin dapur `/admin` satu-dua ketukan dari HP. |
| **Why it works** | Menghilangkan perantara/komisi ojek online yang memang belum merata di Taraju, mengotomatiskan perhitungan harga + ongkir di server, memotong stok secara atomik saat pembayaran Midtrans lunas, dan menyederhanakan operasional dapur keluarga langsung dari HP. |
| **Proof so far** | Belum ada data transaksi web (pra-rilis MVP); seluruh spesifikasi produk, arsitektur teknis, dan sistem desain telah terdokumentasi untuk eksekusi 3 minggu. |

## 3. Business Model
| Item | Answer |
|---|---|
| Customer segments | 1) Pembeli Lokal Taraju & sekitarnya (kukus siap santap & frozen untuk keluarga/arisan/acara); 2) Pembeli Luar Kecamatan / Luar Kota seperti Singaparna, Kota Tasikmalaya, Bandung (frozen kemasan vakum via batch Rabu & Sabtu atau ekspedisi next-day). |
| Revenue streams | Penjualan langsung (D2C) menu dimsum (`Dimsum Kukus`, `Dimsum Frozen`, `Paket Hemat`, `Pelengkap`) serta pesanan skala acara/arisan yang masuk melalui form `/kontak` ke WhatsApp. |
| Pricing | Harga per varian produk (contoh format `Rp18.000`, daftar harga final `[TBD]`) ditambah tarif pengiriman flat per zona dari tabel `shipping_zones`. |
| Channels | Website e-commerce Twin Kitchen (Vercel), tautan konfirmasi & pesanan acara via WhatsApp (`wa.me`), serta distribusi lokal Taraju dan *batch* terjadwal (Rabu & Sabtu). |
| Key costs | Bahan baku dimsum 100% halal (tanpa babi, tanpa mirin, tanpa pengawet), kemasan kukus & kemasan vakum frozen, biaya transaksi Midtrans Snap, biaya pengiriman lokal/batch, serta infrastruktur cloud (Vercel & Supabase). |
| Key partners | Midtrans (payment gateway QRIS, VA, e-Wallet), kurir lokal Taraju, dan ekspedisi *next-day* untuk pengiriman frozen luar kota. |

## 4. Market, Competitors, and Unit Economics
> Baselines are conservative and labelled. SOM and unit economics are bottom-up. TAM and SAM need a source or an Assumption label.

### 4.1 Market Sizing
| Level | Definition | Value | Status and source |
|---|---|---|---|
| TAM | Total permintaan kuliner dimsum & makanan ringan rumahan/frozen di Jawa Barat / Indonesia | `[TBD]` | `[TBD]` (dikerjakan di Track B.1 via SOP-22) |
| SAM | Permintaan rumah tangga & acara di Kecamatan Taraju, Singaparna, Kota/Kab. Tasikmalaya, dan kota jangkauan *next-day* | `[TBD]` | Derived in 4.1b |
| SOM (year 1) | Kapasitas dan target penjualan tahun pertama dapur keluarga Twin Kitchen | `[TBD]` | Bottom-up: volume x price |

SOM formula: (unit lokal kukus x harga) + (unit lokal frozen x harga) + (unit luar kota frozen x harga) = `[TBD]`

### 4.1b SAM, Bottom-Up
SAM = sum over segments of (population x purchase frequency per year x average transaction value)

| Segment | Population and source | Purchases per year | Average value | Subtotal |
|---|---|---|---|---|
| Pembeli Lokal (Taraju & Sekitarnya) | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| Pembeli Luar Kecamatan / Luar Kota (Frozen) | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| **Total SAM** | | | | **`[TBD]`** |

### 4.2 Competitor Matrix
Name real competitors, at least one direct and one indirect. Each cell needs evidence and an access date. Write "not found" unless you verified "none". (Dikerjakan di Track B.3 via SOP-22.)

| Criterion | Kompetitor Langsung 1 (`[TBD]`) | Kompetitor Langsung 2 (`[TBD]`) | Alternatif Tidak Langsung (`[TBD]`) | Twin Kitchen |
|---|---|---|---|---|
| Jangkauan Taraju & logistik kukus/frozen | `[TBD]` | `[TBD]` | `[TBD]` | Aturan otomatis 4 zona (Pick-up, Kurir Lokal Taraju, Batch Rabu/Sabtu, Ekspedisi Next-Day) |
| Pemesanan & pembayaran instan tanpa ojol | `[TBD]` | `[TBD]` | `[TBD]` | Website D2C + Midtrans Snap (QRIS/VA/e-Wallet) + COD khusus lokal |
| Transparansi bahan & stok real-time | `[TBD]` | `[TBD]` | `[TBD]` | 100% bahan halal (tanpa babi/mirin/pengawet), buatan tangan setiap pagi, stok real-time |

### 4.3 Unit Economics (Baseline, Per Segment)
| Line | Pembeli Lokal (Kukus & Frozen) | Pembeli Luar Kota (Frozen Vakum) | Status |
|---|---|---|---|
| Revenue per unit | `[TBD]` | `[TBD]` | Assumption |
| Acquisition or production cost | `[TBD]` | `[TBD]` | Assumption |
| Fulfillment and packaging | `[TBD]` | `[TBD]` | Assumption |
| Payment fees | `[TBD]` | `[TBD]` | Assumption |
| Support and returns | `[TBD]` | `[TBD]` | Assumption |
| **Contribution per unit** | `[TBD]` | `[TBD]` | Derived |
| **Contribution margin (%)** | `[TBD]` | `[TBD]` | Derived |

Fixed costs per month: `[TBD]` (dikerjakan di Track B.2 via SOP-21)
Break-even (units per month) = (fixed costs + team compensation) / contribution per unit = `[TBD]`

### 4.4 Sensitivity
| Scenario | Contribution per unit | Margin (%) | Break-even (units per month) |
|---|---|---|---|
| Baseline | `[TBD]` | `[TBD]` | `[TBD]` |
| Cost -5% | `[TBD]` | `[TBD]` | `[TBD]` |
| Cost +5% | `[TBD]` | `[TBD]` | `[TBD]` |
| Cost +10% | `[TBD]` | `[TBD]` | `[TBD]` |
| Price -5% | `[TBD]` | `[TBD]` | `[TBD]` |
| Fixed costs +20% | `[TBD]` | `[TBD]` | `[TBD]` |

State which input the business is most sensitive to: `[TBD]`

### 4.5 Year-1 Contribution, Working Capital, Team Compensation
- Year-1 contribution: sum of (units x contribution per unit) per segment = `[TBD]`
- Annual fixed costs = `[TBD]`. Surplus before team compensation and tax = `[TBD]`
- Peak working capital = `[TBD]` (stok bahan baku & kemasan vakum untuk satu siklus produksi)
- Team compensation is not in break-even unless you add it: break-even = (fixed costs + K) / contribution per unit, where K = monthly team compensation = `[TBD]`

### 4.6 Capacity
- Demand: `[TBD]` units per year = `[TBD]` units per month = `[TBD]` units per working day
- Capacity of one station or person: `[TBD]` units per day = `[TBD]` units per month. Utilization = demand / capacity = `[TBD]`

## 5. Risks and Hard Questions
| # | Hard question | Short answer | Evidence or status |
|---|---|---|---|
| 1 | Why would customers trust you over incumbents? | Dimsum buatan tangan setiap pagi dari dapur keluarga Taraju dengan 100% bahan halal (tanpa babi, tanpa mirin, tanpa pengawet), foto produk asli, dan pelacakan status dapur real-time plus konfirmasi WhatsApp langsung. | `PRODUCT.md`, `DESIGN.md` |
| 2 | What stops a larger player from copying this? | Kedekatan operasional lokal di Kecamatan Taraju (yang belum terjangkau optimal oleh ojek online reguler), jaringan kurir lokal & jadwal *batch* Singaparna/Tasikmalaya, serta hubungan langsung dengan komunitas keluarga/arisan setempat. | `PRODUCT.md`, `docs/business/PRD.md` |
| 3 | How do you make money, and when do you break even? | Penjualan D2C langsung tanpa komisi ojek online untuk varian kukus lokal dan frozen vakum luar kota; angka break-even akan dihitung di model finansial Track B.2. | Section 4.3 to 4.5 (`[TBD]`) |
| 4 | Which legal or regulatory obligations apply? | Kepatuhan informasi pangan & klaim bahan halal (hindari klaim "bersertifikat halal" sebelum sertifikat resmi dimiliki), serta perlindungan data pribadi penerima (nama, nomor WA, alamat). | `CORE_CONTEXT.md` constraint 12, `docs/business/PRD.md` Section 5 |
| 5 | What happens when a key dependency fails? | Jika Midtrans gangguan atau pembeli lokal memilih bayar di tempat, tersedia opsi COD khusus Pick-up/Kurir Lokal Taraju serta jalur cadangan konfirmasi WhatsApp; jika dapur tutup sementara, admin dapat mematikan order lewat saklar `store_settings.is_open`. | `docs/business/PRD.md`, `docs/ROADMAP.md` |
| 6 | How do you handle user data and user-generated content? | Tidak ada konten UGC publik; data pesanan dilindungi Row Level Security (RLS) Supabase, kalkulasi harga/ongkir dilakukan di server, dan kunci rahasia hanya tersimpan di server. | `CORE_CONTEXT.md`, `docs/ROADMAP.md` |

## 6. Product and Operations
- **Core process:** Pembeli memilih menu & varian (`steamed`/`frozen`) -> validasi aturan logistik Taraju di keranjang & `/checkout` -> order dicatat di Supabase (`payment_status = 'pending'`) -> pembayaran via Midtrans Snap (atau COD lokal) -> webhook memverifikasi SHA512, mengubah status ke `paid` + `new`, dan memotong stok atomik via RPC `deduct_order_stock` -> Admin Dapur memproses pesanan (`new` -> `steaming` -> `delivering` -> `completed`) -> pembeli memantau progres di `/order/[order_code]`.
- **Quality standard:** Dimsum dibuat segar setiap pagi dengan 100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet; varian `steamed` dikunci khusus jangkauan lokal Taraju agar kualitas hangat terjaga, sedangkan luar kota wajib kemasan `frozen` vakum.
- **Standard operating procedures:** Operasional teknis mengikuti `docs/ai/WORKFLOW_SKILLS.md` (SOP-01 s.d. SOP-22) dan `docs/ROADMAP.md`.
- **Compliance claims:** Gunakan frasa "100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet"; jangan mengklaim "bersertifikat halal" kecuali sertifikat resmi telah diterbitkan.

## 7. Team
| Role | Name | Responsibilities |
|---|---|---|
| Admin Dapur & Pengelola Operasional | Ibu / Pengelola Dapur Twin Kitchen | Produksi harian dimsum, kontrol saklar buka-tutup toko, pembaruan stok varian, proses antrean pesanan di `/admin`, dan koordinasi kurir lokal/batch. |
| Pemilik Produk & Pengembangan Web | Tim Keluarga Twin Kitchen / Developer | Pengembangan & pemeliharaan website Next.js/Supabase/Midtrans, manajemen aset foto & desain, serta analitik/pengembangan pasca-rilis. |
| Kurir Lokal & Distribusi Batch | Mitra Kurir Lokal Taraju | Pengantaran pesanan kukus/frozen area Taraju dan distribusi *batch* terjadwal Rabu & Sabtu (Singaparna/Tasikmalaya). |

Workload check: Pada tahap awal usaha keluarga, fungsi operasional dapur dan layanan pelanggan WhatsApp dapat dirangkap oleh pengelola dapur; mitigasi dilakukan lewat panel `/admin` mobile-first (aksi 1–2 ketukan), pemotongan stok otomatis, dan saklar *Tutup Sementara* saat kapasitas harian penuh.

## 8. Roadmap Links
- Technical modules and status: `docs/ROADMAP.md` (source of truth)
- Product versions: `docs/business/PRODUCT_ROADMAP.md` (strategy reference)

## 9. Assumption Register and Reconciliation Anchors

### Assumption Register
| ID | Assumption | Status | Source | Owner | Last verified |
|---|---|---|---|---|---|
| A1 | Target waktu checkout mobile pembeli di bawah 2 menit | Assumption | `docs/business/PRD.md` | Tim Keluarga Twin Kitchen | 2026-12-14 |
| A2 | Jadwal pengiriman *batch frozen* luar kecamatan dilakukan rutin setiap Rabu & Sabtu | Assumption | `PRODUCT.md` | Admin Dapur Twin Kitchen | 2026-12-14 |
| A3 | Model harga, HPP, dan volume pasar lokal/luar kota akan diverifikasi pada Track B | Assumption | `docs/ROADMAP.md` (Track B) | Tim Keluarga Twin Kitchen | 2026-12-14 |

### Reconciliation Anchors
Copy the key results here. SOP-21 compares the spreadsheet against this table after every model change.

| Metric | Value | Section |
|---|---|---|
| SOM (year 1) | `[TBD]` | 4.1 |
| Contribution per unit, segment 1 | `[TBD]` | 4.3 |
| Fixed costs per month | `[TBD]` | 4.3 |
| Break-even (units per month) | `[TBD]` | 4.3 |
