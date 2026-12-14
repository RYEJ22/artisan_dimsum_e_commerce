---
name: "Dimsum Keluarga — Minimalist Cartoonist"
description: "Warm, playful, and editorial design system for a family-owned Indonesian halal-conscious dimsum e-commerce brand."
---

## Overview

**Dimsum Keluarga** (brand name: **BiteBite Dimsum** / **Dapur Dimsum**) blends contemporary artisan food packaging with modern editorial web design. The visual direction is **Minimalist Cartoonist**: generous Warm Cream whitespace, crisp Charcoal Ink linework and mascot accents, authentic high-resolution dimsum photography, and tactile rounded geometry.

The brand speaks to Indonesian families, students, and young professionals in natural, conversational Bahasa Indonesia. It feels warm, honest, and approachable—never cluttered, never overly childish, and always trustworthy around halal-conscious ingredient sourcing and homemade preparation.

## Colors

The palette is anchored in five exact brand colors: Warm Cream as the primary canvas, Charcoal Ink for crisp typography and cartoonist linework, Chili Red for primary calls to action and spice highlights, Bamboo Gold for promotional bundles and warm accents, and Soft Beige for secondary product cards and surfaces. Companion tones from the tonal spread support borders, muted text, and semantic states while maintaining WCAG AA 4.5:1 contrast.

```yaml
colors:
  warm-cream: "#FAF7F2"
  charcoal-ink: "#1E1E1E"
  chili-red: "#D93829"
  bamboo-gold: "#E5A93C"
  soft-beige: "#EDE5D9"
  primary: "#D93829"
  on-primary: "#FFFFFF"
  primary-hover: "#B81F15"
  primary-container: "#FFDAD5"
  on-primary-container: "#410000"
  secondary: "#E5A93C"
  on-secondary: "#1E1E1E"
  secondary-container: "#FFEEDA"
  on-secondary-container: "#281900"
  surface: "#FAF7F2"
  surface-container-low: "#F3F0EB"
  surface-container: "#EDE5D9"
  surface-container-high: "#E5E2DD"
  on-surface: "#1E1E1E"
  on-surface-variant: "#474743"
  outline: "#787773"
  outline-variant: "#CDC6BA"
  success: "#2E6F40"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
```

## Typography

A dual-sans strategy pairs **Fredoka** (a friendly, rounded geometric sans-serif) for expressive headlines with **Spline Sans** (a clean, modern neo-grotesque sans-serif) for body copy, navigation, product details, and Indonesian Rupiah pricing. **Space Mono** is reserved for order codes and tabular badge figures.

```yaml
typography:
  display-lg:
    fontFamily: "Fredoka"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Fredoka"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Fredoka"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Fredoka"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Fredoka"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Fredoka"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Spline Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Spline Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Spline Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Spline Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Spline Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses an editorial **Fixed-Max-Width Grid** (`1200px` max container) on desktop with generous section breathing room, collapsing cleanly to a **Fluid Single-Column** layout on mobile (`390px`) with `16px`–`20px` horizontal margins and large touch-friendly controls (`min-h-[44px]`). All spacing follows a strict `4px`/`8px` base rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved primarily through **Tonal Layers** (Warm Cream canvas `#FAF7F2` stepping to Soft Beige `#EDE5D9` cards) and **Crisp Low-Contrast Outlines** (`1px` or `1.5px` Charcoal Ink / `outline-variant` borders) that echo minimalist cartoonist illustration. Heavy drop shadows are avoided; interactive cards and primary buttons may use a subtle, tactile `2px`–`4px` offset or soft warm shadow only on hover.

## Shapes

Rounded geometric shapes and subtle organic curves define the brand's friendly, dumpling-inspired silhouette. Product cards use `rounded-xl` (`20px`), buttons and pills use `rounded-full` (`9999px`) or `rounded-lg` (`14px`), and inner badges step down cleanly to `rounded-md` (`10px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 14px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Micro-interactions are gentle, tactile, and understated—never bouncy or distracting. Hover states shift opacity, background tone, or `translateY(-2px)` over `150ms`. The shopping cart drawer slides smoothly over `250ms` with a decelerating curve. All animations honor `prefers-reduced-motion: reduce` by disabling transforms and shortening transitions.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is written in **natural, warm, conversational Bahasa Indonesia** suited to an independent Indonesian family food brand.

- **Tone of voice:** Ramah (warm), jujur (honest), menggugah selera (appetizing). Avoid stiff corporate translations or exaggerated slang.
- **Capitalisation:** Sentence case for body copy and descriptions; Title Case for product names, section headings, and primary navigation.
- **Terminology:** Use *Dimsum Kukus* (Steamed), *Dimsum Frozen* (Frozen), *Paket Hemat* (Bundles), *Favorit Pelanggan* (Best Seller), *Habis Terjual* (Sold Out), and *Pesan Sekarang* (Order Now).
- **Halal Messaging:** Communicate commitment to 100% bahan halal, tanpa babi, tanpa mirin, dan dapur keluarga yang higienis secara faktual dan transparan—tanpa menampilkan logo atau nomor sertifikat MUI/BPJPH palsu.
- **Pricing & Numbers:** Format Indonesian Rupiah without decimals or trailing space after `Rp`, e.g., `Rp18.000`, `Rp55.000`, always with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
