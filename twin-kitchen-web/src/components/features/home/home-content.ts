import {
  FULFILLMENT_TYPES,
  type FulfillmentType,
} from "@/components/features/cart/cart-state";

export const MENU_CATEGORIES = [
  { id: "semua", label: "Semua" },
  { id: "dimsum-kukus", label: "Dimsum Kukus" },
  { id: "dimsum-frozen", label: "Dimsum Frozen" },
  { id: "paket-hemat", label: "Paket Hemat" },
  { id: "pelengkap", label: "Pelengkap" },
] as const;

export type MenuCategoryId = (typeof MENU_CATEGORIES)[number]["id"];

export const STOCK_STATUSES = {
  AVAILABLE: "available",
  SOLD_OUT: "sold_out",
  PREORDER: "preorder",
} as const;

export type StockStatus = (typeof STOCK_STATUSES)[keyof typeof STOCK_STATUSES];

export interface ProductVariantItem {
  readonly id: string;
  readonly label: string;
  readonly price: number;
  readonly fulfillmentType: FulfillmentType;
  readonly stockStatus: StockStatus;
  readonly stockCount: number;
}

export interface ProductItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly category: Exclude<MenuCategoryId, "semua">;
  readonly description: string;
  readonly ingredients: string;
  readonly servingSuggestion: string;
  readonly imagePath: string;
  readonly imageAlt: string;
  readonly isBestSeller: boolean;
  readonly highlightBadge?: string;
  readonly variants: readonly [ProductVariantItem, ...ProductVariantItem[]];
}

export const HERO_CONTENT = {
  halalPill: "100% Bahan Halal • Dapur Keluarga Taraju",
  brandWordmark: "TWIN KITCHEN",
  statusPill: "Gigitan Hangat, Bahagia Sekeluarga • Mulai Rp18.000",
  subheadline:
    "Dimsum buatan tangan setiap pagi dari daging paha ayam pilihan dan udang utuh tanpa pengawet. Siap santap untuk area Taraju dan kemasan frozen vakum untuk luar kota.",
  primaryCta: "Pesan Sekarang",
  secondaryCta: "Lihat Menu",
} as const;

export const BRAND_STORY_CONTENT = {
  heading: "Lahir dari Dapur Keluarga Taraju, Hangat Sampai Meja Makan.",
  body: "Terinspirasi oleh sepasang adik kembar di keluarga kami, Twin Kitchen meracik dimsum buatan tangan setiap pagi di dataran tinggi Kecamatan Taraju, Kabupaten Tasikmalaya. Kami hanya memakai bahan segar pilihan agar aman dan nikmat disantap seluruh keluarga.",
  halalTitle: "Komitmen 100% Bahan Halal & Dapur Keluarga",
  points: [
    {
      title: "Bahan Baku Terpilih",
      detail:
        "Paha ayam segar, udang kupas utuh, minyak wijen, dan saus dipilih dari pemasok bersumber halal.",
    },
    {
      title: "Tanpa Babi, Tanpa Mirin, Tanpa Pengawet",
      detail:
        "Bebas daging maupun lemak babi, bebas mirin atau alkohol, serta tanpa bahan pengawet kimia.",
    },
    {
      title: "Logistik Jelas Lokal & Luar Kota",
      detail:
        "Varian kukus hangat khusus Pick-up & Kurir Lokal Taraju; varian frozen vakum siap kirim batch Rabu & Sabtu atau ekspedisi next-day.",
    },
  ],
} as const;

export const PROMO_BUNDLE_CONTENT = {
  badge: "Paket Hemat Keluarga",
  title: "Paket Keluarga 24 Pcs + 2 Chili Oil",
  description:
    "Cocok untuk kumpul akhir pekan, arisan warga Taraju, atau stok camilan keluarga. Tersedia pilihan kukus siap santap (lokal Taraju) maupun kemasan frozen vakum.",
  price: 95000,
  compareAtPrice: 112000,
  variantId: "paket-hemat-steamed",
  productSlug: "paket-hemat-keluarga",
  productName: "Paket Hemat Keluarga (24 pcs)",
  variantLabel: "Siap Santap (Kukus)",
  fulfillmentType: FULFILLMENT_TYPES.STEAMED,
} as const;

/**
 * Data katalog sampel untuk pratinjau UI tahap pertama sebelum koneksi Supabase (Modul 1.1).
 * Sesuai CORE_CONTEXT constraint 12, status data sampel diberi label jelas di UI.
 */
export const SAMPLE_CATALOG_PRODUCTS: readonly ProductItem[] = [
  {
    id: "siomay-ayam",
    slug: "siomay-ayam-udang",
    name: "Siomay Ayam Udang",
    category: "dimsum-kukus",
    description:
      "Paha ayam giling lembut berpadu udang segar dan taburan wortel parut, lengkap dengan chili oil.",
    ingredients:
      "Daging paha ayam segar, udang kupas, kulit pangsit gandum, tepung tapioka, bawang putih, minyak wijen, kaldu jamur, wortel parut. Tanpa babi, tanpa mirin, tanpa pengawet.",
    servingSuggestion:
      "Nikmati hangat dengan chili oil atau saus sambal cuka racikan dapur. Untuk kemasan beku, kukus 10-12 menit di klakat bambu atau panci kukusan panas.",
    imagePath: "/images/menu/siomay-ayam-udang.jpg",
    imageAlt: "Siomay Ayam Udang Twin Kitchen",
    isBestSeller: true,
    highlightBadge: "Favorit Pelanggan",
    variants: [
      {
        id: "siomay-4-steamed",
        label: "Kukus 4 pcs",
        price: 18000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 16,
      },
      {
        id: "siomay-8-steamed",
        label: "Kukus 8 pcs",
        price: 34000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 10,
      },
    ],
  },
  {
    id: "hakau-udang",
    slug: "hakau-udang-utuh",
    name: "Hakau Udang Utuh",
    category: "dimsum-kukus",
    description:
      "Kulit tang mien bening kenyal berisi udang kupas segar utuh yang manis alami.",
    ingredients:
      "Udang segar kupas utuh, tepung tang mien, tepung tapioka, putih telur, minyak wijen, bawang putih, garam laut, dan lada putih. Tanpa babi, tanpa mirin, tanpa pengawet.",
    servingSuggestion:
      "Kukus di atas alas daun pisang atau kertas roti berlubang selama 8-10 menit agar kulit tidak lengket. Paling nikmat disantap selagi kulit kenyal hangat.",
    imagePath: "/images/menu/hakau-udang-utuh.jpg",
    imageAlt: "Hakau Udang Utuh Twin Kitchen",
    isBestSeller: true,
    highlightBadge: "Favorit Pelanggan",
    variants: [
      {
        id: "hakau-4-steamed",
        label: "Kukus 4 pcs",
        price: 24000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 12,
      },
      {
        id: "hakau-8-steamed",
        label: "Kukus 8 pcs",
        price: 46000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 8,
      },
    ],
  },
  {
    id: "lumpia-kulit-tahu",
    slug: "lumpia-kulit-tahu",
    name: "Lumpia Kulit Tahu",
    category: "dimsum-kukus",
    description:
      "Gulungan kembang tahu gurih berisi ayam cincang, jamur shiitake, dan daun bawang.",
    ingredients:
      "Kembang tahu kering berkualitas, paha ayam cincang, jamur shiitake, bengkuang, daun bawang, minyak wijen, kecap asin halal, saus tiram halal. Tanpa babi, tanpa mirin, tanpa pengawet.",
    servingSuggestion:
      "Enak disantap langsung selagi dikukus hangat, atau goreng sebentar hingga kulit tahu garing keemasan sebelum dicocol chili oil.",
    imagePath: "/images/menu/lumpia-kulit-tahu.jpg",
    imageAlt: "Lumpia Kulit Tahu Twin Kitchen",
    isBestSeller: true,
    variants: [
      {
        id: "lumpia-3-steamed",
        label: "Kukus 3 pcs",
        price: 22000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 9,
      },
    ],
  },
  {
    id: "ekado-telur-puyuh",
    slug: "ekado-telur-puyuh",
    name: "Ekado Telur Puyuh",
    category: "dimsum-kukus",
    description:
      "Kantung kembang tahu berisi adonan ayam gurih dan telur puyuh utuh (4 pcs).",
    ingredients:
      "Telur puyuh rebus utuh, daging paha ayam cincang, kembang tahu tipis, daun bawang ikat, bawang putih, minyak wijen, dan lada putih. Tanpa babi, tanpa mirin, tanpa pengawet.",
    servingSuggestion:
      "Kukus 10 menit atau goreng dengan api sedang hingga kecokelatan. Cocok jadi camilan sore bersama teh hangat di rumah.",
    imagePath: "/images/menu/ekado-telur-puyuh.jpg",
    imageAlt: "Ekado Telur Puyuh Twin Kitchen",
    isBestSeller: false,
    variants: [
      {
        id: "ekado-4-steamed",
        label: "Kukus 4 pcs",
        price: 23000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.SOLD_OUT,
        stockCount: 0,
      },
    ],
  },
  {
    id: "frozen-mix",
    slug: "dimsum-frozen-mix",
    name: "Dimsum Frozen Mix Vakum",
    category: "dimsum-frozen",
    description:
      "Kemasan vakum higienis tahan di freezer, tinggal kukus 10 menit. Siap kirim batch Rabu & Sabtu atau ekspedisi next-day.",
    ingredients:
      "Campuran siomay ayam udang, hakau udang utuh, dan lumpia kulit tahu buatan pagi hari, dikemas vakum kedap udara plus saus chili oil terpisah. Tanpa pengawet.",
    servingSuggestion:
      "Simpan di freezer suhu -18°C (tahan hingga 1 bulan). Saat ingin disantap, diamkan 10 menit di suhu ruang lalu kukus 10-12 menit hingga matang merata.",
    imagePath: "/images/menu/dimsum-frozen-mix.jpg",
    imageAlt: "Dimsum Frozen Mix Vakum Twin Kitchen",
    isBestSeller: false,
    highlightBadge: "Siap Kirim Luar Kota",
    variants: [
      {
        id: "frozen-mix-12",
        label: "Frozen 12 pcs",
        price: 55000,
        fulfillmentType: FULFILLMENT_TYPES.FROZEN,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 14,
      },
      {
        id: "frozen-mix-20",
        label: "Frozen 20 pcs",
        price: 88000,
        fulfillmentType: FULFILLMENT_TYPES.FROZEN,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 7,
      },
    ],
  },
  {
    id: "paket-hemat",
    slug: "paket-hemat-keluarga",
    name: "Paket Hemat Keluarga",
    category: "paket-hemat",
    description:
      "24 pcs dimsum campur (siomay, hakau, lumpia) plus 2 chili oil racikan dapur keluarga.",
    ingredients:
      "Kombinasi siomay ayam udang, hakau udang utuh, lumpia kulit tahu, serta 2 pouch chili oil spesial Twin Kitchen dari bahan halal pilihan tanpa babi dan tanpa pengawet.",
    servingSuggestion:
      "Pas untuk suguhan kumpul keluarga atau arisan (4-6 orang). Pilih varian Siap Santap untuk area Taraju atau Frozen Vakum untuk stok freezer dan kiriman luar kota.",
    imagePath: "/images/menu/paket-hemat-keluarga.jpg",
    imageAlt: "Paket Hemat Keluarga Twin Kitchen",
    isBestSeller: false,
    highlightBadge: "Hemat Rp17.000",
    variants: [
      {
        id: "paket-hemat-steamed",
        label: "Siap Santap (Kukus)",
        price: 95000,
        fulfillmentType: FULFILLMENT_TYPES.STEAMED,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 5,
      },
      {
        id: "paket-hemat-frozen",
        label: "Frozen Vakum",
        price: 95000,
        fulfillmentType: FULFILLMENT_TYPES.FROZEN,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 10,
      },
    ],
  },
  {
    id: "chili-oil",
    slug: "chili-oil-toples-150g",
    name: "Chili Oil Toples 150g",
    category: "pelengkap",
    description:
      "Minyak cabai wangi bawang putih goreng renyah dan wijen sangrai racikan sendiri.",
    ingredients:
      "Minyak nabati bersih, cabai kering pilihan, bawang putih goreng renyah, biji wijen putih sangrai, ebi halus, garam, dan gula aren. Tanpa pengawet kimia.",
    servingSuggestion:
      "Aduk merata dari dasar toples sebelum dituang ke atas dimsum kukus, mie kuah, nasi hangat, atau tumisan. Simpan di suhu ruang sejuk dan tertutup rapat.",
    imagePath: "/images/menu/chili-oil-toples.jpg",
    imageAlt: "Chili Oil Toples 150g Twin Kitchen",
    isBestSeller: true,
    highlightBadge: "Favorit Pelanggan",
    variants: [
      {
        id: "chili-oil-sedang",
        label: "Pedas Sedang (150g)",
        price: 28000,
        fulfillmentType: FULFILLMENT_TYPES.FROZEN,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 18,
      },
      {
        id: "chili-oil-ekstra",
        label: "Ekstra Pedas (150g)",
        price: 30000,
        fulfillmentType: FULFILLMENT_TYPES.FROZEN,
        stockStatus: STOCK_STATUSES.AVAILABLE,
        stockCount: 11,
      },
    ],
  },
];
