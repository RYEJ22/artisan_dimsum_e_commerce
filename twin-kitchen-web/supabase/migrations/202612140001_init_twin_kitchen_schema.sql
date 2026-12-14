-- Twin Kitchen initial schema, RLS policies, storage bucket, and atomic stock deduction RPC
-- SOP-08 & SOP-09 compliant: RLS enabled in same migration as CREATE TABLE, explicit TO roles,
-- cached (select auth.jwt()) checks, and atomic RPC with search_path = ''.

create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================================
-- 1. store_settings (singleton operational configuration)
-- ============================================================================
create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null,
  is_open boolean not null default true,
  whatsapp_number text not null,
  pickup_address text not null,
  operational_hours text not null,
  frozen_batch_schedule text not null,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

create trigger set_store_settings_updated_at
  before update on public.store_settings
  for each row execute function private.set_updated_at();

create policy "store_settings_select_public"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

create policy "store_settings_insert_admin"
  on public.store_settings
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "store_settings_update_admin"
  on public.store_settings
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "store_settings_delete_admin"
  on public.store_settings
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- 2. shipping_zones (Taraju local vs outside batch/next-day logistics)
-- ============================================================================
create table public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null default '',
  flat_fee integer not null check (flat_fee >= 0),
  supports_steamed boolean not null default false,
  supports_cod boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.shipping_zones enable row level security;

create index shipping_zones_active_sort_idx
  on public.shipping_zones (is_active, sort_order);

create trigger set_shipping_zones_updated_at
  before update on public.shipping_zones
  for each row execute function private.set_updated_at();

create policy "shipping_zones_select_anon"
  on public.shipping_zones
  for select
  to anon
  using (is_active = true);

create policy "shipping_zones_select_authenticated"
  on public.shipping_zones
  for select
  to authenticated
  using (
    is_active = true
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "shipping_zones_insert_admin"
  on public.shipping_zones
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "shipping_zones_update_admin"
  on public.shipping_zones
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "shipping_zones_delete_admin"
  on public.shipping_zones
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- 3. products
-- ============================================================================
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (
    category in ('dimsum-kukus', 'dimsum-frozen', 'paket-hemat', 'pelengkap')
  ),
  description text not null,
  ingredients text not null default '',
  serving_suggestion text not null default '',
  image_url text,
  is_best_seller boolean not null default false,
  highlight_badge text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create index products_active_category_sort_idx
  on public.products (is_active, category, sort_order);

create index products_best_seller_active_idx
  on public.products (is_best_seller, is_active);

create trigger set_products_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

create policy "products_select_anon"
  on public.products
  for select
  to anon
  using (is_active = true);

create policy "products_select_authenticated"
  on public.products
  for select
  to authenticated
  using (
    is_active = true
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "products_insert_admin"
  on public.products
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "products_update_admin"
  on public.products
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "products_delete_admin"
  on public.products
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- 4. product_variants (steamed vs frozen fulfillment & live stock)
-- ============================================================================
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  label text not null,
  fulfillment_type text not null check (fulfillment_type in ('steamed', 'frozen')),
  price integer not null check (price > 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  status text not null default 'available' check (
    status in ('available', 'sold_out', 'preorder')
  ),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.product_variants enable row level security;

create index product_variants_product_active_sort_idx
  on public.product_variants (product_id, is_active, sort_order);

create index product_variants_fulfillment_status_idx
  on public.product_variants (fulfillment_type, status);

create trigger set_product_variants_updated_at
  before update on public.product_variants
  for each row execute function private.set_updated_at();

create policy "product_variants_select_anon"
  on public.product_variants
  for select
  to anon
  using (
    is_active = true
    and exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.is_active = true
    )
  );

create policy "product_variants_select_authenticated"
  on public.product_variants
  for select
  to authenticated
  using (
    (
      is_active = true
      and exists (
        select 1
        from public.products p
        where p.id = product_id
          and p.is_active = true
      )
    )
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "product_variants_insert_admin"
  on public.product_variants
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "product_variants_update_admin"
  on public.product_variants
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "product_variants_delete_admin"
  on public.product_variants
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- 5. orders (no direct anon access; server service_role + admins only)
-- ============================================================================
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  idempotency_key uuid not null unique,
  customer_name text not null,
  customer_whatsapp text not null,
  shipping_address text not null,
  kitchen_note text not null default '',
  shipping_zone_id uuid not null references public.shipping_zones(id) on delete restrict,
  shipping_zone_name text not null,
  shipping_fee integer not null check (shipping_fee >= 0),
  subtotal_amount integer not null check (subtotal_amount > 0),
  total_amount integer not null check (total_amount > 0),
  payment_method text not null check (payment_method in ('midtrans', 'cod')),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'paid', 'expired', 'failed')
  ),
  order_status text not null default 'new' check (
    order_status in ('new', 'steaming', 'delivering', 'completed', 'cancelled')
  ),
  midtrans_snap_token text,
  midtrans_transaction_id text,
  stock_deducted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create index orders_status_created_idx
  on public.orders (order_status, created_at desc);

create index orders_payment_created_idx
  on public.orders (payment_status, created_at desc);

create trigger set_orders_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

create policy "orders_select_admin"
  on public.orders
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "orders_update_admin"
  on public.orders
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- 6. order_items (price/fulfillment snapshots; server insert + admin read)
-- ============================================================================
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  product_name_snapshot text not null,
  variant_label_snapshot text not null,
  fulfillment_type_snapshot text not null check (
    fulfillment_type_snapshot in ('steamed', 'frozen')
  ),
  unit_price_snapshot integer not null check (unit_price_snapshot > 0),
  qty integer not null check (qty > 0 and qty <= 50),
  line_total integer not null check (line_total > 0),
  created_at timestamptz not null default now()
);

alter table public.order_items enable row level security;

create index order_items_order_id_idx
  on public.order_items (order_id);

create index order_items_variant_id_idx
  on public.order_items (variant_id);

create policy "order_items_select_admin"
  on public.order_items
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- 7. Atomic & Idempotent Stock Deduction RPC (server/webhook service_role only)
-- ============================================================================
create or replace function public.deduct_order_stock(p_order_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_variant public.product_variants%rowtype;
  v_next_stock integer;
begin
  if p_order_id is null then
    raise exception 'p_order_id is required' using errcode = '22023';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order_not_found' using errcode = 'P0002';
  end if;

  -- Idempotency guard: never deduct stock twice on duplicate webhooks
  if v_order.stock_deducted_at is not null then
    return false;
  end if;

  -- Lock variants in deterministic UUID order to prevent deadlocks
  for v_item in
    select oi.variant_id, sum(oi.qty)::integer as total_qty
    from public.order_items oi
    where oi.order_id = p_order_id
    group by oi.variant_id
    order by oi.variant_id asc
  loop
    select *
    into v_variant
    from public.product_variants
    where id = v_item.variant_id
    for update;

    if not found then
      raise exception 'variant_not_found' using errcode = 'P0002';
    end if;

    if v_variant.stock_qty < v_item.total_qty then
      raise exception 'insufficient_stock:%', v_variant.id using errcode = 'P0001';
    end if;

    v_next_stock := v_variant.stock_qty - v_item.total_qty;

    update public.product_variants
    set
      stock_qty = v_next_stock,
      status = case
        when v_next_stock = 0 and status = 'available' then 'sold_out'
        else status
      end
    where id = v_variant.id;
  end loop;

  update public.orders
  set stock_deducted_at = now()
  where id = p_order_id;

  return true;
end;
$$;

revoke execute on function public.deduct_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.deduct_order_stock(uuid) to service_role;

-- ============================================================================
-- 8. Storage bucket & RLS policies (product-images)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/webp', 'image/avif', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "product_images_select_public"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy "product_images_insert_admin"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "product_images_update_admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'product-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "product_images_delete_admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- ============================================================================
-- Rollback plan (manual recovery only — never edit an already-applied migration)
-- ============================================================================
-- drop policy if exists "product_images_delete_admin" on storage.objects;
-- drop policy if exists "product_images_update_admin" on storage.objects;
-- drop policy if exists "product_images_insert_admin" on storage.objects;
-- drop policy if exists "product_images_select_public" on storage.objects;
-- drop function if exists public.deduct_order_stock(uuid);
-- drop table if exists public.order_items;
-- drop table if exists public.orders;
-- drop table if exists public.product_variants;
-- drop table if exists public.products;
-- drop table if exists public.shipping_zones;
-- drop table if exists public.store_settings;
-- drop function if exists private.set_updated_at();
-- drop schema if exists private;
