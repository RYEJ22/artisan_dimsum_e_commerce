# DESIGN.md — Twin Kitchen (Minimalist Cartoonist)

## 1. Prinsip & Arah Visual
- **Gaya Utama:** *Minimalist Cartoonist* — ilustrasi garis bersih (*linework* SVG maskot sepasang dimsum kembar *Twin Dumplings*) dipadukan dengan layout editorial yang lapang, hangat, dan foto produk asli beresolusi tinggi.
- **Prioritas Komersial:** Estetik dan ramah keluarga, namun tetap terstruktur untuk konversi belanja cepat di HP maupun desktop.

## 2. Color Tokens (WCAG 2.2 AA)
| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| `--color-warm-cream` | `#FAF7F2` | Latar belakang utama (kanvas kertas beras lembut) |
| `--color-charcoal-ink` | `#1E1E1E` | Teks utama dan garis ilustrasi (`stroke-width: 1.5px–2px`) |
| `--color-chili-red` | `#D93829` | CTA utama (*Pesan Sekarang*, *Bayar*), aksen pedas |
| `--color-chili-red-hover` | `#B81F15` | State hover/active tombol utama |
| `--color-bamboo-gold` | `#E5A93C` | Badge *Favorit Pelanggan*, *Paket Hemat*, highlight |
| `--color-soft-beige` | `#EDE5D9` | Permukaan kartu sekunder & ringkasan pesanan |
| `--color-surface-low` | `#F3F0EB` | Latar form input dan section kontras lembut |
| `--color-text-muted` | `#474743` | Deskripsi produk dan metadata sekunder |
| `--color-outline-variant` | `#CDC6BA` | Garis pemisah halus |
| `--color-success` | `#2E6F40` | Status lunas, 100% bahan halal, stok tersedia (bg `#DCFCE7`) |
| `--color-error` | `#BA1A1A` | Status habis terjual / gagal bayar (bg `#FFDAD6`) |

## 3. Tipografi (`next/font/google`)
- **Display & Heading:** `Fredoka` (weight 500, 600, 700)
  - Hero Display (3-Layer Sandwich): `clamp(3rem, 11.5vw, 9.25rem)`, `leading-none`, `tracking-[-0.03em]`
  - Section H2: `36px/44px` (Desktop), `28px/34px` (Mobile)
  - Card Title: `20px/28px`
- **Body, UI & Harga:** `Spline Sans` (weight 400, 500, 600, 700)
  - Format harga wajib menggunakan `tabular-nums`, tanpa spasi setelah `Rp` dan tanpa desimal (contoh: `Rp18.000`).
- **Kode Pesanan:** `Space Mono` (weight 400) untuk kode transaksi (`TK-2026-0001`).

## 4. Spesifikasi Hero (3-Layer Editorial Sandwich)
1. **Layer Belakang (`z-0`):** Teks horizontal `"TWIN KITCHEN"` solid (`#1E1E1E/90`).
2. **Layer Tengah (`z-10`):** Foto *cutout* transparan dimsum + cipratan *chili oil* di tengah dengan `filter: drop-shadow(...)` (tanpa kotak persegi).
3. **Layer Depan (`z-20`):** Duplikat teks `"TWIN KITCHEN"` tembus pandang (`-webkit-text-fill-color: transparent`, `-webkit-text-stroke: 2px #1E1E1E`, `aria-hidden="true"`, `pointer-events-none`).

## 5. Layout, Motion Restraint & Aksesibilitas
- **Container:** Maksimal `1200px` desktop, margin `16px–20px` mobile, tinggi minimal tombol/input `44px`.
- **Elevasi:** Lapisan tonal + border tegas `1.5px #1E1E1E` dengan *offset shadow* tipis `2px 3px 0 #1E1E1E` pada CTA utama.
- **Motion:** Transisi mikro `150ms ease-out`; slide-over keranjang `250ms` masuk / `180ms` keluar. Wajib mematuhi `@media (prefers-reduced-motion: reduce)`.
- **Midtrans Snap Theme:** Gunakan warna utama `#D93829` dan latar `#FAF7F2` di konfigurasi tampilan Snap.