export const ABOUT_HERO_CONTENT = {
  badge: "Dapur Keluarga • Taraju, Tasikmalaya",
  headline: "Berawal dari Klakat Bambu di Dapur Keluarga Taraju.",
  description:
    "Lahir di dataran tinggi Kecamatan Taraju, Kabupaten Tasikmalaya dan terinspirasi oleh sepasang adik kembar di keluarga kami. Setiap pagi kami meracik dimsum buatan tangan dengan 100% bahan halal, tanpa babi, tanpa mirin, dan tanpa pengawet.",
  primaryCta: "Lihat Menu Segar",
  secondaryCta: "Info Dapur & Acara",
  stageCaption: "Buatan Tangan Tiap Pagi • 100% Bahan Halal",
  stageTag: "Klakat Bambu",
} as const;

export const ABOUT_HALAL_PILLARS = {
  title: "Prinsip Bahan Halal & Dapur Bersih Kami",
  subtitle:
    "Kami menjaga keterbukaan soal sumber bahan baku dan cara pengolahan agar setiap keluarga tenang saat menyantap dimsum Twin Kitchen.",
  items: [
    {
      key: "source",
      title: "Sumber Bahan Halal",
      description:
        "Daging paha ayam segar, udang kupas utuh, minyak wijen, serta kecap dan bumbu dipilih dari pemasok bersumber halal tepercaya.",
      tone: "success",
    },
    {
      key: "pure",
      title: "Tanpa Babi & Tanpa Mirin",
      description:
        "Seluruh adonan dimsum dan saus chili oil diolah tanpa daging maupun lemak babi, serta bebas alkohol atau mirin sama sekali.",
      tone: "warning",
    },
    {
      key: "fresh",
      title: "Segar Tanpa Pengawet",
      description:
        "Digiling dan dilipat setiap pagi dalam batch kecil di dapur keluarga agar tekstur kulit lembut, juicy, dan aman untuk anak-anak.",
      tone: "accent",
    },
  ],
} as const;

export const ABOUT_LOGISTICS_CARDS = {
  title: "Dari Taraju untuk Keluarga Lokal & Luar Kota",
  subtitle:
    "Model Direct-to-Consumer (D2C) langsung dari dapur keluarga tanpa perantara aplikasi ojek online.",
  items: [
    {
      badge: "Lokal Taraju",
      title: "Pick-up Dapur & Kurir Lokal Taraju",
      description:
        "Varian dimsum kukus hangat siap santap dan paket hemat tersedia khusus ambil di dapur Kecamatan Taraju atau diantar kurir lokal kami.",
    },
    {
      badge: "Rabu & Sabtu",
      title: "Batch Frozen Singaparna & Tasikmalaya",
      description:
        "Untuk pembeli luar kecamatan hingga Kota Tasikmalaya, dimsum dikemas vakum higienis dan dikirim terjadwal setiap hari Rabu dan Sabtu.",
    },
    {
      badge: "Next-Day",
      title: "Ekspedisi Luar Kota (Bandung & Sekitarnya)",
      description:
        "Kemasan frozen vakum tahan lama siap dikirim menggunakan layanan ekspedisi next-day agar tetap segar setibanya di meja makan Anda.",
    },
  ],
} as const;
