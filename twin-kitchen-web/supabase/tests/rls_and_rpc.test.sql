-- pgTAP RLS & Atomic Stock Deduction RPC tests (SOP-08)
-- Run via `supabase test db` once local Supabase with pgTAP is initialized.

begin;
select plan(12);

-- Setup test fixture rows (runs as postgres/superuser inside test transaction)
insert into public.store_settings (
  id, store_name, is_open, whatsapp_number, pickup_address, operational_hours, frozen_batch_schedule
)
values (
  1, 'Twin Kitchen', true, '6281234567890', 'Taraju', '09.00-20.00', 'Rabu & Sabtu'
)
on conflict (id) do nothing;

insert into public.shipping_zones (id, code, name, flat_fee, supports_steamed, supports_cod, is_active)
values
  ('11111111-1111-1111-1111-111111111111', 'test_active_zone', 'Kurir Taraju', 8000, true, true, true),
  ('22222222-2222-2222-2222-222222222222', 'test_hidden_zone', 'Zona Nonaktif', 20000, false, false, false)
on conflict (code) do nothing;

insert into public.products (id, slug, name, category, description, is_active)
values
  ('33333333-3333-3333-3333-333333333333', 'test-siomay', 'Test Siomay', 'dimsum-kukus', 'Test desc', true),
  ('44444444-4444-4444-4444-444444444444', 'test-hidden-menu', 'Hidden Menu', 'dimsum-kukus', 'Hidden', false)
on conflict (slug) do nothing;

insert into public.product_variants (id, product_id, sku, label, fulfillment_type, price, stock_qty, status, is_active)
values
  ('55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 'TST-1', '4 pcs', 'steamed', 18000, 3, 'available', true),
  ('66666666-6666-6666-6666-666666666666', '44444444-4444-4444-4444-444444444444', 'TST-2', '4 pcs', 'steamed', 18000, 5, 'available', true)
on conflict (sku) do nothing;

insert into public.orders (
  id, order_code, idempotency_key, customer_name, customer_whatsapp,
  shipping_address, shipping_zone_id, shipping_zone_name, shipping_fee,
  subtotal_amount, total_amount, payment_method, payment_status, order_status
)
values (
  '77777777-7777-7777-7777-777777777777',
  'TK-TEST-0001',
  '88888888-8888-8888-8888-888888888888',
  'Pembeli Test',
  '081234567890',
  'Kec. Taraju',
  '11111111-1111-1111-1111-111111111111',
  'Kurir Taraju',
  8000,
  54000,
  62000,
  'midtrans',
  'pending',
  'new'
)
on conflict (order_code) do nothing;

insert into public.order_items (
  order_id, variant_id, product_name_snapshot, variant_label_snapshot,
  fulfillment_type_snapshot, unit_price_snapshot, qty, line_total
)
values (
  '77777777-7777-7777-7777-777777777777',
  '55555555-5555-5555-5555-555555555555',
  'Test Siomay',
  '4 pcs',
  'steamed',
  18000,
  3,
  54000
);

-- 1-5: anon role checks
set local role anon;
select is((select count(*) from public.products where slug = 'test-siomay'), 1::bigint, 'anon reads active product');
select is((select count(*) from public.products where slug = 'test-hidden-menu'), 0::bigint, 'anon cannot read inactive product');
select is((select count(*) from public.product_variants where sku = 'TST-2'), 0::bigint, 'anon cannot read variant of inactive product');
select is((select count(*) from public.orders), 0::bigint, 'anon cannot read orders');
select throws_ok(
  $$insert into public.products (slug, name, category, description) values ('hack', 'Hack', 'dimsum-kukus', 'x')$$,
  '42501', null, 'anon cannot insert products'
);

-- 6-8: authenticated non-admin role checks
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated","app_metadata":{"role":"customer"}}', true);
select is((select count(*) from public.orders), 0::bigint, 'non-admin authenticated cannot read orders');
select throws_ok(
  $$update public.store_settings set is_open = false where id = 1$$,
  '42501', null, 'non-admin authenticated cannot update store_settings'
);
select throws_ok(
  $$select public.deduct_order_stock('77777777-7777-7777-7777-777777777777')$$,
  '42501', null, 'non-service-role cannot execute deduct_order_stock'
);

-- 9: admin authenticated role check
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","role":"authenticated","app_metadata":{"role":"admin"}}', true);
select is((select count(*) from public.orders where order_code = 'TK-TEST-0001'), 1::bigint, 'admin can read orders');

-- 10-12: service_role atomic & idempotent RPC check
reset role;
set local role service_role;
select is(public.deduct_order_stock('77777777-7777-7777-7777-777777777777'), true, 'deduct_order_stock succeeds once');
select is((select stock_qty || ':' || status from public.product_variants where id = '55555555-5555-5555-5555-555555555555'), '0:sold_out', 'stock hits 0 and flips status to sold_out');
select is(public.deduct_order_stock('77777777-7777-7777-7777-777777777777'), false, 'repeat deduct_order_stock is idempotent no-op');

select * from finish();
rollback;
