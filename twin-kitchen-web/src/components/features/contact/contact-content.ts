export const CONTACT_INQUIRY_TOPICS = [
  {
    value: "acara_keluarga",
    label: "Pesanan Acara Keluarga / Arisan / Pengajian",
  },
  {
    value: "batch_frozen",
    label: "Jadwal Batch Frozen & Ekspedisi Luar Kota",
  },
  {
    value: "pickup_taraju",
    label: "Ambil di Dapur Taraju / Kurir Lokal",
  },
  {
    value: "lainnya",
    label: "Pertanyaan Menu & Stok Harian",
  },
] as const;

export type ContactInquiryTopic =
  (typeof CONTACT_INQUIRY_TOPICS)[number]["value"];

export interface ContactFaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const CONTACT_FAQS: readonly ContactFaqItem[] = [
  {
    id: "kukus-vs-frozen",
    question: "Apa beda pemesanan Dimsum Kukus dan Dimsum Frozen?",
    answer:
      "Varian Kukus Siap Santap dikukus hangat setelah pesanan masuk dan khusus melayani Ambil di Dapur Taraju atau Kurir Lokal Kecamatan Taraju. Varian Frozen Vakum siap untuk area Taraju maupun kiriman luar kota via Batch Frozen Rabu & Sabtu atau ekspedisi next-day.",
  },
  {
    id: "bahan-halal",
    question: "Apakah semua menu Twin Kitchen halal dan aman untuk anak-anak?",
    answer:
      "Ya, dapur keluarga kami hanya memakai 100% bahan halal, tanpa daging atau lemak babi, tanpa mirin atau alkohol, serta tanpa bahan pengawet kimia. Tekstur adonan paha ayam dan udangnya lembut sehingga aman disantap keluarga.",
  },
  {
    id: "jadwal-batch",
    question:
      "Kapan jadwal pengiriman Batch Frozen ke Singaparna dan Tasikmalaya Kota?",
    answer:
      "Pengiriman rutin Batch Frozen menuju Singaparna, Tasikmalaya Kota, dan sekitarnya dijadwalkan setiap hari Rabu dan Sabtu. Untuk pengiriman luar kota lainnya tersedia kemasan vakum tahan dingin dengan ekspedisi next-day.",
  },
  {
    id: "pesanan-acara",
    question: "Bagaimana cara pesan porsi besar untuk arisan atau pengajian?",
    answer:
      "Silakan kirim perkiraan jumlah porsi dan tanggal acara melalui formulir di samping atau chat WhatsApp kami minimal H-2 acara, agar tim dapur bisa menjadwalkan pengukusan atau pengemasan frozen sekaligus.",
  },
  {
    id: "metode-pembayaran",
    question: "Metode pembayaran apa saja yang didukung di Twin Kitchen?",
    answer:
      "Pembayaran online mendukung QRIS, Virtual Account, dan E-Wallet melalui Midtrans Snap. Khusus pengambilan di dapur Taraju dan kurir lokal Kecamatan Taraju, tersedia juga pilihan Bayar di Tempat (COD).",
  },
];
