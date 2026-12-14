-- Twin Kitchen Taraju initial seed data (idempotent)

insert into public.store_settings (
  id,
  store_name,
  is_open,
  whatsapp_number,
  pickup_address,
  operational_hours,
  frozen_batch_schedule
)
values (
  1,
  'Twin Kitchen',
  true,
  '6281234567890',
  'Dapur Keluarga Twin Kitchen, Kecamatan Taraju, Kabupaten Tasikmalaya, Jawa Barat 46474',
  'Selasa–Minggu, 09.00–20.00 WIB',
  'Batch Frozen Singaparna & Tasikmalaya dikirim setiap Rabu & Sabtu'
)
on conflict (id) do update
set
  store_name = excluded.store_name,
  pickup_address = excluded.pickup_address,
  operational_hours = excluded.operational_hours,
  frozen_batch_schedule = excluded.frozen_batch_schedule;

insert into public.shipping_zones (
  code,
  name,
  description,
  flat_fee,
  supports_steamed,
  supports_cod,
  is_active,
  sort_order
)
values
  (
    'taraju_pickup',
    'Ambil di Dapur Taraju',
    'Ambil langsung di dapur keluarga Twin Kitchen, Kec. Taraju 46474 (kukus hangat & frozen).',
    0,
    true,
    true,
    true,
    1
  ),
  (
    'taraju_local',
    'Kurir Lokal Taraju',
    'Diantar langsung oleh kurir lokal area Kecamatan Taraju & sekitarnya (kukus hangat & frozen).',
    8000,
    true,
    true,
    true,
    2
  ),
  (
    'tasik_batch',
    'Batch Frozen Singaparna / Tasikmalaya',
    'Pengiriman terjadwal setiap Rabu & Sabtu khusus kemasan frozen vakum.',
    15000,
    false,
    false,
    true,
    3
  ),
  (
    'luar_kota_nextday',
    'Ekspedisi Next-Day Luar Kota',
    'Pengiriman Bandung & luar kota via ekspedisi next-day khusus kemasan frozen vakum.',
    25000,
    false,
    false,
    true,
    4
  )
on conflict (code) do update
set
  name = excluded.name,
  description = excluded.description,
  flat_fee = excluded.flat_fee,
  supports_steamed = excluded.supports_steamed,
  supports_cod = excluded.supports_cod,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

insert into public.products (
  slug,
  name,
  category,
  description,
  ingredients,
  serving_suggestion,
  image_url,
  is_best_seller,
  highlight_badge,
  is_active,
  sort_order
)
values
  (
    'siomay-ayam-udang',
    'Siomay Ayam Udang',
    'dimsum-kukus',
    'Paha ayam giling lembut berpadu udang kupas segar dan taburan wortel parut, lengkap dengan chili oil racikan dapur.',
    'Daging paha ayam halal, udang kupas segar, kulit pangsit, wortel parut, minyak wijen, bawang putih, kaldu jamur. Tanpa babi, tanpa mirin, tanpa pengawet.',
    'Nikmati hangat segera setelah diterima atau kukus kembali 5 menit sebelum disantap.',
    '/images/hero-dimsum.png',
    true,
    'Favorit Pelanggan',
    true,
    1
  ),
  (
    'hakau-udang-utuh',
    'Hakau Udang Utuh',
    'dimsum-kukus',
    'Kulit tang mien bening kenyal berisi udang kupas segar utuh yang manis alami dan renyah.',
    'Udang kupas utuh, tepung tang mien, tepung tapioka, minyak wijen halal, jahe segar, lada putih. Tanpa babi, tanpa mirin, tanpa pengawet.',
    'Kukus dengan api sedang selama 5–7 menit di atas alas daun pisang atau kertas kukus beroles minyak.',
    '/images/hero-dimsum.png',
    true,
    'Favorit Pelanggan',
    true,
    2
  ),
  (
    'lumpia-kulit-tahu',
    'Lumpia Kulit Tahu',
    'dimsum-kukus',
    'Gulungan kembang tahu gurih berisi ayam cincang, jamur shiitake, dan daun bawang.',
    'Ayam cincang halal, kulit kembang tahu, jamur shiitake, daun bawang, kecap asin halal, minyak wijen. Tanpa pengawet.',
    'Sajikan hangat dengan cocolan chili oil atau saus asam manis.',
    '/images/hero-dimsum.png',
    true,
    null,
    true,
    3
  ),
  (
    'dimsum-frozen-mix',
    'Dimsum Frozen Mix Vakum',
    'dimsum-frozen',
    'Kemasan vakum higienis tahan di freezer, tinggal kukus 10 menit. Siap kirim batch Rabu & Sabtu atau ekspedisi next-day.',
    'Campuran siomay ayam udang, hakau udang, lumpia kulit tahu, serta chili oil terpisah dalam kemasan vakum.',
    'Keluarkan dari freezer dan kukus selama 10–12 menit hingga matang merata.',
    '/images/hero-dimsum.png',
    false,
    'Siap Kirim Luar Kota',
    true,
    4
  ),
  (
    'paket-hemat-keluarga',
    'Paket Hemat Keluarga',
    'paket-hemat',
    '24 pcs dimsum campur (siomay, hakau, lumpia) plus 2 chili oil racikan dapur keluarga.',
    'Campuran lengkap siomay ayam udang, hakau udang utuh, lumpia kulit tahu, dan 2 porsi chili oil.',
    'Cocok untuk santap keluarga, arisan warga Taraju, atau stok mingguan di rumah.',
    '/images/hero-dimsum.png',
    false,
    'Hemat Rp17.000',
    true,
    5
  ),
  (
    'chili-oil-toples-150g',
    'Chili Oil Toples 150g',
    'pelengkap',
    'Minyak cabai wangi bawang putih goreng renyah dan wijen sangrai racikan sendiri.',
    'Cabai kering pilihan, bawang putih goreng, minyak nabati, wijen sangrai, ebi halal, garam, gula. Tanpa babi, tanpa mirin, tanpa pengawet.',
    'Aduk rata sebelum digunakan sebagai cocolan dimsum, mi, atau nasi hangat.',
    '/images/hero-dimsum.png',
    true,
    'Favorit Pelanggan',
    true,
    6
  )
on conflict (slug) do update
set
  name = excluded.name,
  category = excluded.category,
  description = excluded.description,
  ingredients = excluded.ingredients,
  serving_suggestion = excluded.serving_suggestion,
  is_best_seller = excluded.is_best_seller,
  highlight_badge = excluded.highlight_badge,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

insert into public.product_variants (
  product_id,
  sku,
  label,
  fulfillment_type,
  price,
  stock_qty,
  status,
  is_active,
  sort_order
)
select p.id, v.sku, v.label, v.fulfillment_type, v.price, v.stock_qty, v.status, true, v.sort_order
from (
  values
    ('siomay-ayam-udang', 'TK-SMY-4S', 'Kukus 4 pcs', 'steamed', 18000, 16, 'available', 1),
    ('siomay-ayam-udang', 'TK-SMY-8S', 'Kukus 8 pcs', 'steamed', 34000, 10, 'available', 2),
    ('hakau-udang-utuh', 'TK-HKU-4S', 'Kukus 4 pcs', 'steamed', 24000, 12, 'available', 1),
    ('hakau-udang-utuh', 'TK-HKU-8S', 'Kukus 8 pcs', 'steamed', 46000, 8, 'available', 2),
    ('lumpia-kulit-tahu', 'TK-LMP-3S', 'Kukus 3 pcs', 'steamed', 22000, 9, 'available', 1),
    ('dimsum-frozen-mix', 'TK-FRZ-12', 'Frozen 12 pcs', 'frozen', 55000, 14, 'available', 1),
    ('dimsum-frozen-mix', 'TK-FRZ-20', 'Frozen 20 pcs', 'frozen', 88000, 7, 'available', 2),
    ('paket-hemat-keluarga', 'TK-PKT-24S', 'Siap Santap (Kukus)', 'steamed', 95000, 5, 'available', 1),
    ('paket-hemat-keluarga', 'TK-PKT-24F', 'Frozen Vakum', 'frozen', 95000, 10, 'available', 2),
    ('chili-oil-toples-150g', 'TK-CHL-MED', 'Pedas Sedang (150g)', 'frozen', 28000, 18, 'available', 1),
    ('chili-oil-toples-150g', 'TK-CHL-HOT', 'Ekstra Pedas (150g)', 'frozen', 30000, 11, 'available', 2)
) as v(product_slug, sku, label, fulfillment_type, price, stock_qty, status, sort_order)
join public.products p on p.slug = v.product_slug
on conflict (sku) do update
set
  label = excluded.label,
  fulfillment_type = excluded.fulfillment_type,
  price = excluded.price,
  stock_qty = excluded.stock_qty,
  status = excluded.status,
  sort_order = excluded.sort_order;
