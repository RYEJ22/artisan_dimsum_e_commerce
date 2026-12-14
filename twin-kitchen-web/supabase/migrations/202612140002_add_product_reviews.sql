-- Twin Kitchen: Customer Reviews & Ratings (`product_reviews`)
-- SOP-08 compliant: RLS enabled in same migration, explicit TO roles, default grants revoked,
-- public SELECT restricted to approved rows only, admin writes via JWT role check, no open anon INSERT.

create table public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  order_code text,
  customer_name text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  taste_metric_1_label text not null default 'Tekstur & Isian',
  taste_metric_1_score integer not null check (
    taste_metric_1_score >= 1 and taste_metric_1_score <= 5
  ),
  taste_metric_2_label text not null default 'Rasa & Aroma',
  taste_metric_2_score integer not null check (
    taste_metric_2_score >= 1 and taste_metric_2_score <= 5
  ),
  is_verified_buyer boolean not null default false,
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_reviews_status_created_idx
  on public.product_reviews (status, created_at desc);

create index product_reviews_product_status_idx
  on public.product_reviews (product_id, status);

create trigger set_product_reviews_updated_at
  before update on public.product_reviews
  for each row execute function private.set_updated_at();

alter table public.product_reviews enable row level security;

revoke all on table public.product_reviews from public, anon, authenticated;
grant select on table public.product_reviews to anon, authenticated;
grant insert, update, delete on table public.product_reviews to authenticated;
grant all on table public.product_reviews to service_role;

create policy "product_reviews_select_anon"
  on public.product_reviews
  for select
  to anon
  using (status = 'approved');

create policy "product_reviews_select_authenticated"
  on public.product_reviews
  for select
  to authenticated
  using (
    status = 'approved'
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "product_reviews_insert_admin"
  on public.product_reviews
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "product_reviews_update_admin"
  on public.product_reviews
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "product_reviews_delete_admin"
  on public.product_reviews
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- Rollback plan (manual recovery only — never edit an already-applied migration)
-- ============================================================================
-- drop table if exists public.product_reviews;
