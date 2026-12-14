# DESIGN: Twin Kitchen

Single source of truth for visual decisions (CORE_CONTEXT constraint 7). Components reference these tokens, never raw values. Colors may be written in `oklch()` or hex as defined below.

## Theme
Minimalist Cartoonist (Editorial Light Mode). Ilustrasi garis bersih (*linework* SVG maskot sepasang dimsum kembar *Twin Dumplings*, `stroke-width: 1.5px–2px`) dipadukan dengan layout editorial yang lapang, hangat, dan foto produk asli beresolusi tinggi; hindari tampilan yang terlalu kekanak-kanakan, berantakan, atau penuh dekorasi tanpa fungsi agar konversi belanja cepat di HP maupun desktop tetap terjaga.

## Color Tokens (WCAG 2.2 AA)
| Token | CSS Variable | Value | Use |
|---|---|---|---|
| surface | `--color-warm-cream` | `#FAF7F2` | Latar belakang utama (kanvas kertas beras lembut) |
| surface-low | `--color-surface-low` | `#F3F0EB` | Latar form input dan section kontras lembut |
| surface-alt | `--color-soft-beige` | `#EDE5D9` | Permukaan kartu sekunder & ringkasan pesanan |
| ink | `--color-charcoal-ink` | `#1E1E1E` | Teks utama dan garis ilustrasi (`stroke-width: 1.5px–2px`) |
| ink-muted | `--color-text-muted` | `#474743` | Deskripsi produk dan metadata sekunder (kontras >= 4.5:1 di atas surface) |
| border | `--color-outline-variant` | `#CDC6BA` | Garis pemisah halus |
| accent | `--color-chili-red` | `#D93829` | CTA utama (*Pesan Sekarang*, *Bayar*), aksen pedas |
| accent-hover | `--color-chili-red-hover` | `#B81F15` | State hover/active tombol utama |
| accent-ink | `--color-on-chili-red` | `#FFFFFF` | Teks di atas accent (kontras >= 4.5:1) |
| warning | `--color-bamboo-gold` | `#E5A93C` | Badge *Favorit Pelanggan*, *Paket Hemat*, highlight (teks `#1E1E1E`) |
| success | `--color-success` | `#2E6F40` | Status lunas, 100% bahan halal, stok tersedia (bg `#DCFCE7`) |
| danger | `--color-error` | `#BA1A1A` | Status habis terjual / gagal bayar (bg `#FFDAD6`) |

## Typography (`next/font/google`)
| Role | Font | Size and weight |
|---|---|---|
| Hero Display | `Fredoka` | `clamp(3rem, 11.5vw, 9.25rem)`, weight `700`, `leading-none`, `tracking-[-0.03em]` (3-Layer Sandwich) |
| Heading | `Fredoka` | Weight `500, 600, 700` — Section H2: `36px/44px` (Desktop), `28px/34px` (Mobile); Card Title: `20px/28px` |
| Body, UI & Harga | `Spline Sans` | Weight `400, 500, 600, 700` — Body `14px–16px`, line-height `22px–26px`. Format harga wajib `tabular-nums`, tanpa spasi setelah `Rp` dan tanpa desimal (contoh: `Rp18.000`). |
| Mono | `Space Mono` | Weight `400` — Kode transaksi (`TK-2026-0001`) |

## Spesifikasi Hero (3-Layer Editorial Sandwich)
1. **Layer Belakang (`z-0`):** Teks horizontal `"TWIN KITCHEN"` solid (`#1E1E1E/90`).
2. **Layer Tengah (`z-10`):** Foto *cutout* transparan dimsum + cipratan *chili oil* di tengah dengan `filter: drop-shadow(...)` (tanpa kotak persegi). Diprioritaskan untuk LCP (`preload` / `fetchPriority="high"`).
3. **Layer Depan (`z-20`):** Duplikat teks `"TWIN KITCHEN"` tembus pandang (`-webkit-text-fill-color: transparent`, `-webkit-text-stroke: 2px #1E1E1E`, `aria-hidden="true"`, `pointer-events-none`).

## Spacing, Radius, Elevation
- **Spacing scale:** `4, 8, 12, 16, 20, 24, 32, 48, 64 px` (margin horizontal mobile `16px–20px`).
- **Radius:** Taktil membulat selaras gaya *Minimalist Cartoonist* (`8px` input/badge, `12px` tombol, `16px–20px` kartu & drawer, `9999px` pill filter).
- **Elevation:** Lapisan tonal (`surface`, `surface-low`, `surface-alt`) + border tegas `1.5px #1E1E1E` dengan *offset shadow* tipis `2px 3px 0 #1E1E1E` pada CTA utama.

## Layout
- Mobile first untuk `360px` sampai `414px`. Zero horizontal overflow.
- Breakpoints: `640px` (`sm`), `768px` (`md`), `1024px` (`lg`), `1280px` (`xl`).
- Content width: Maksimal `1200px` desktop, margin `16px–20px` mobile.
- Target sentuh: Tinggi minimal tombol dan input `44px` (`44x44px` minimum touch target).

## Motion
- Durations: Transisi mikro `150ms`; slide-over keranjang `250ms` masuk / `180ms` keluar. Easing: `ease-out`.
- Animate `transform` and `opacity` only. Wajib mematuhi `@media (prefers-reduced-motion: reduce)`.
- Content that moves for more than 5 seconds has a pause control.

## Components
| Component | Rules |
|---|---|
| Button | Primary (`--color-chili-red`, hover `--color-chili-red-hover`, border `1.5px #1E1E1E`, offset shadow `2px 3px 0 #1E1E1E`), Secondary (`--color-soft-beige`), Ghost. Tinggi minimal `44px`, status default/hover/focus/disabled/loading. |
| Input | Latar `--color-surface-low`, label selalu terlihat di atas input, tinggi minimal `44px`, state error dengan warna `--color-error` dan pesan perbaikan yang jelas. |
| Card | Permukaan `--color-soft-beige` atau `--color-warm-cream` dengan border `--color-outline-variant` / `1.5px #1E1E1E`, rasio gambar tetap via `next/image` (WebP/AVIF) agar bebas CLS. |
| Badge | Varian status stok & halal (`--color-success` di `#DCFCE7`), promo/favorit (`--color-bamboo-gold`), habis/gagal (`--color-error` di `#FFDAD6`), serta label sumber data non-produksi bila ada. |
| Overlay | Slide-over Side Drawer untuk Keranjang Belanja (`CartDrawer`), Bottom Sheet untuk filter/opsi mobile, atau Anchored Popover. Centered modals hanya untuk lightbox dan konfirmasi destruktif. |
| Midtrans Snap Theme | Warna utama `#D93829` dan latar `#FAF7F2` di konfigurasi tampilan Snap. |

## Voice in the UI
- Label tombol menyatakan aksi konkret (*Pesan Sekarang*, *Tambah ke Keranjang*, *Bayar Sekarang*, *Konfirmasi via WhatsApp*).
- Pesan error dan validasi (misalnya aturan pengiriman produk `steamed` ke luar kecamatan Taraju) menjelaskan masalah dengan ramah beserta solusinya.
