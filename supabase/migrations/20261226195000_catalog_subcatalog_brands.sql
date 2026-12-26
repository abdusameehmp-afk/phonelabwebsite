-- =============================================================================
-- Phone Lab — Catalogs, Sub-Catalogs, Image URLs, Live Stock,
--             Real Price vs Offer Price, and Dynamic Brands Setup
-- Idempotent migration (safe to run more than once)
-- =============================================================================

-- 1. Main Catalogs (Categories)
create table if not exists public.categories (
  id         bigint generated always as identity primary key,
  slug       text not null unique,
  name_en    text not null,
  name_ml    text,
  icon       text not null default 'package',
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create index if not exists categories_active_sort_idx
  on public.categories (sort_order, id)
  where is_active = true;

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at
  before update on public.categories
  for each row execute function private.set_updated_at();

drop policy if exists categories_anon_read on public.categories;
create policy categories_anon_read on public.categories
  for select
  to anon
  using (is_active = true);

drop policy if exists categories_auth_read on public.categories;
create policy categories_auth_read on public.categories
  for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write on public.categories
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 2. Sub-Catalogs (Subcategories)
create table if not exists public.subcategories (
  id          bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id) on delete cascade,
  slug        text not null,
  name_en     text not null,
  name_ml     text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (category_id, slug)
);

alter table public.subcategories enable row level security;

create index if not exists subcategories_category_id_idx
  on public.subcategories (category_id, sort_order, id);

create index if not exists subcategories_active_idx
  on public.subcategories (category_id, sort_order, id)
  where is_active = true;

drop trigger if exists subcategories_updated_at on public.subcategories;
create trigger subcategories_updated_at
  before update on public.subcategories
  for each row execute function private.set_updated_at();

drop policy if exists subcategories_anon_read on public.subcategories;
create policy subcategories_anon_read on public.subcategories
  for select
  to anon
  using (is_active = true);

drop policy if exists subcategories_auth_read on public.subcategories;
create policy subcategories_auth_read on public.subcategories
  for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists subcategories_admin_write on public.subcategories;
create policy subcategories_admin_write on public.subcategories
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 3. Upgrade public.accessories with sub-catalog, image URL, live stock qty, real price (MRP) & offer price
alter table public.accessories
  add column if not exists subcategory_id bigint references public.subcategories (id) on delete set null,
  add column if not exists image_url      text,
  add column if not exists stock_qty      integer check (stock_qty is null or stock_qty >= 0),
  add column if not exists mrp_price      numeric(10, 2) check (mrp_price is null or mrp_price >= 0),
  add column if not exists offer_price    numeric(10, 2) check (offer_price is null or offer_price >= 0);

-- Relax category CHECK so custom catalogs created in Admin work seamlessly
alter table public.accessories drop constraint if exists accessories_category_check;

create index if not exists accessories_subcategory_id_idx
  on public.accessories (subcategory_id)
  where subcategory_id is not null;

-- Backfill offer_price from existing price column where empty
update public.accessories
set offer_price = price
where offer_price is null and price is not null;

-- 4. Dynamic Brands Table (homepage brand grid + booking dropdown)
create table if not exists public.brands (
  id         bigint generated always as identity primary key,
  slug       text not null unique,
  name       text not null,
  tag        text not null default '',
  color      text not null default 'from-brand-600 to-brand-800',
  logo_url   text,
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.brands enable row level security;

create index if not exists brands_active_sort_idx
  on public.brands (sort_order, id)
  where is_active = true;

drop trigger if exists brands_updated_at on public.brands;
create trigger brands_updated_at
  before update on public.brands
  for each row execute function private.set_updated_at();

drop policy if exists brands_anon_read on public.brands;
create policy brands_anon_read on public.brands
  for select
  to anon
  using (is_active = true);

drop policy if exists brands_auth_read on public.brands;
create policy brands_auth_read on public.brands
  for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists brands_admin_write on public.brands;
create policy brands_admin_write on public.brands
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 5. Seed Default Catalogs
insert into public.categories (slug, name_en, name_ml, icon, sort_order, is_active)
values
  ('charger',    'Chargers',           'ചാർജറുകൾ',                'plug-zap',   1, true),
  ('headphone',  'Headphones',         'ഹെഡ്‍ഫോണുകൾ',              'headphones', 2, true),
  ('cable',      'Cables',             'കേബിളുകൾ',                 'cable',      3, true),
  ('bt-speaker', 'Bluetooth Speakers', 'ബ്ലൂടൂത്ത് സ്പീക്കറുകൾ',    'speaker',    4, true),
  ('bt-headset', 'Bluetooth Headsets', 'ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റുകൾ',   'bluetooth',  5, true),
  ('other',      'Other',              'മറ്റുള്ളവ',                'package',    6, true)
on conflict (slug) do nothing;

-- Seed Starter Sub-Catalogs
insert into public.subcategories (category_id, slug, name_en, name_ml, sort_order, is_active)
select c.id, s.slug, s.name_en, s.name_ml, s.sort_order, true
from (
  values
    ('charger',    'fast-charger', 'Fast Chargers',       'ഫാസ്റ്റ് ചാർജറുകൾ',   1),
    ('charger',    'car-charger',  'Car Chargers',        'കാർ ചാർജറുകൾ',       2),
    ('cable',      'type-c',       'USB-C Cables',        'Type-C കേബിളുകൾ',     1),
    ('cable',      'lightning',    'Lightning (iPhone)',  'iPhone കേബിളുകൾ',     2),
    ('bt-headset', 'earbuds',      'TWS Earbuds',         'ഇയർബഡ്സ്',           1),
    ('bt-headset', 'neckband',     'Neckbands',           'നെക്ക്ബാൻഡുകൾ',       2)
) as s (cat_slug, slug, name_en, name_ml, sort_order)
join public.categories c on c.slug = s.cat_slug
on conflict (category_id, slug) do nothing;

-- 6. Seed Default Brands (18 existing Phone Lab brands)
insert into public.brands (slug, name, tag, color, sort_order, is_active)
values
  ('apple',        'Apple',          'iPhone',        'from-slate-800 to-slate-950', 1,  true),
  ('samsung',      'Samsung',        'Galaxy',        'from-blue-600 to-blue-800',   2,  true),
  ('xiaomi-redmi', 'Xiaomi / Redmi', 'Mi & Note',     'from-orange-500 to-orange-600', 3, true),
  ('oneplus',      'OnePlus',        'Nord & R',      'from-red-600 to-red-700',     4,  true),
  ('vivo',         'Vivo',           'V, Y & X',      'from-sky-500 to-blue-700',    5,  true),
  ('oppo',         'Oppo',           'Reno & A',      'from-emerald-600 to-teal-700', 6, true),
  ('realme',       'Realme',         'Narzo & GT',    'from-amber-500 to-yellow-600', 7, true),
  ('google-pixel', 'Google Pixel',   'Pixel',         'from-indigo-500 to-blue-600', 8,  true),
  ('motorola',     'Motorola',       'Edge & G',      'from-slate-700 to-blue-900',  9,  true),
  ('poco',         'Poco',           'X, F & M',      'from-yellow-500 to-amber-600', 10, true),
  ('iqoo',         'iQOO',           'Neo & Z',       'from-amber-600 to-slate-900', 11, true),
  ('nothing',      'Nothing',        'Phone',         'from-zinc-700 to-zinc-900',   12, true),
  ('tecno',        'Tecno',          'Spark & Camon', 'from-blue-500 to-indigo-700', 13, true),
  ('nokia',        'Nokia',          'Classic & G',   'from-blue-700 to-sky-800',    14, true),
  ('honor',        'Honor',          'Magic & X',     'from-cyan-600 to-blue-700',   15, true),
  ('asus',         'Asus',           'ROG & Zen',     'from-slate-800 to-indigo-900', 16, true),
  ('huawei',       'Huawei',         'P & Nova',      'from-rose-600 to-red-800',    17, true),
  ('laptop',       'Laptop',         'All Brands',    'from-brand-700 to-brand-900', 18, true)
on conflict (slug) do nothing;

-- 7. Add new tables to Supabase Realtime publication (idempotent)
do $$
declare
  tbl text;
begin
  foreach tbl in array array['categories', 'subcategories', 'brands']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end;
$$;
