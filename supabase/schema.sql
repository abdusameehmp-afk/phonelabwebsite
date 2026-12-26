-- =============================================================================
-- Phone Lab — Production Supabase / Postgres Schema
-- Follows supabase-postgres-best-practices:
--   - Proper data types: bigint identity PKs, text + CHECK, timestamptz, numeric(10,2)
--   - Foreign key indexes on every FK column
--   - Composite & partial indexes matching actual admin & homepage query patterns
--   - Strict Row Level Security (RLS) on every table with (select auth.uid()) caching
--   - Private SECURITY DEFINER admin helper with locked search_path
--   - Safe, idempotent seed data (no passwords or secrets)
--
-- How to apply:
--   1. Paste into Supabase Dashboard -> SQL Editor -> Run (or apply via Supabase MCP)
--   2. Create your admin user in Supabase -> Authentication -> Users
--   3. Insert that user's UUID into public.admin_users:
--        insert into public.admin_users (user_id, email)
--        values ('<AUTH_USER_UUID>', 'abdusameehmp@gmail.com');
--   4. Disable public signups: Authentication -> Providers -> Email -> Allow new users off
--   5. Enable TOTP MFA (Google Authenticator): Authentication -> MFA -> Enable TOTP
-- =============================================================================

create schema if not exists private;

-- -----------------------------------------------------------------------------
-- 1. Admin Allowlist (maps Supabase auth.users -> admin access)
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null unique,
  role       text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper evaluated once per query inside RLS policies
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Optional helper if you want to require Google Authenticator (aal2) for admin writes:
create or replace function private.is_admin_mfa()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    (select private.is_admin())
    and coalesce((select auth.jwt() ->> 'aal'), 'aal1') = 'aal2'
  );
$$;

revoke execute on function private.is_admin_mfa() from public, anon;
grant execute on function private.is_admin_mfa() to authenticated;

drop policy if exists admin_users_self_select on public.admin_users;
create policy admin_users_self_select on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- 2. Shared updated_at Trigger
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 3. Site Settings (singleton row: id = 1)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id               bigint generated always as identity primary key,
  singleton_key    text not null unique default 'default' check (singleton_key = 'default'),
  brand_name       text not null default 'Phone Lab',
  call_number      text not null default '9744110848',
  whatsapp_number  text not null default '919645650560',
  whatsapp_display text not null default '9645650560',
  instagram_handle text not null default 'phone_lab_00',
  instagram_url    text not null default 'https://www.instagram.com/phone_lab_00/',
  facebook_url     text not null default 'https://www.facebook.com/profile.php?id=61581004570133',
  discount_percent numeric(5, 2) not null default 5 check (discount_percent >= 0 and discount_percent <= 100),
  website_display  text not null default 'phoneslabsince2018.com',
  hero_badge_en    text not null default 'Live Repair & Free Doorstep Pickup in Alappuzha',
  hero_badge_ml    text not null default 'ആലപ്പുഴയിൽ തത്സമയ റിപ്പയർ & ഫ്രീ ഡോർസ്റ്റെപ്പ് പിക്കപ്പ്',
  updated_at       timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function private.set_updated_at();

-- Public read, admin write
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 4. Branches
-- -----------------------------------------------------------------------------
create table if not exists public.branches (
  id         text primary key,
  sort_order integer not null default 0,
  badge_en   text not null,
  badge_ml   text not null,
  title_en   text not null,
  title_ml   text not null,
  addr_en    text not null,
  addr_ml    text not null,
  hours_en   text not null default 'Timings: Call or WhatsApp to confirm',
  hours_ml   text not null default 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
  map_url    text not null,
  wa_label   text not null,
  is_active  boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.branches enable row level security;

create index if not exists branches_active_sort_idx
  on public.branches (sort_order)
  where is_active = true;

drop trigger if exists branches_updated_at on public.branches;
create trigger branches_updated_at
  before update on public.branches
  for each row execute function private.set_updated_at();

drop policy if exists branches_public_read on public.branches;
create policy branches_public_read on public.branches
  for select
  to anon
  using (is_active = true);

drop policy if exists branches_authenticated_read on public.branches;
create policy branches_authenticated_read on public.branches
  for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists branches_admin_write on public.branches;
create policy branches_admin_write on public.branches
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 5. Mobile Accessories Catalog (bilingual EN + ML)
-- -----------------------------------------------------------------------------
create table if not exists public.accessories (
  id             bigint generated always as identity primary key,
  slug           text unique,
  name_en        text not null,
  name_ml        text,
  category       text not null check (category in ('charger', 'headphone', 'cable', 'bt-speaker', 'bt-headset', 'other')),
  price          numeric(10, 2) check (price is null or price >= 0),
  description_en text,
  description_ml text,
  in_stock       boolean not null default true,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.accessories enable row level security;

-- Matches homepage category filter + ordering for available items
create index if not exists accessories_in_stock_category_idx
  on public.accessories (category, sort_order, id)
  where in_stock = true;

create index if not exists accessories_category_sort_idx
  on public.accessories (category, sort_order, id);

drop trigger if exists accessories_updated_at on public.accessories;
create trigger accessories_updated_at
  before update on public.accessories
  for each row execute function private.set_updated_at();

drop policy if exists accessories_public_read on public.accessories;
create policy accessories_public_read on public.accessories
  for select
  to anon, authenticated
  using (true);

drop policy if exists accessories_admin_write on public.accessories;
create policy accessories_admin_write on public.accessories
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 6. Customer Enquiries & Click Tracking
-- -----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id               bigint generated always as identity primary key,
  source           text not null default 'website' check (source in ('website', 'manual')),
  type             text not null check (type in (
                     'repair_whatsapp', 'repair_copy', 'branch_whatsapp',
                     'accessory_order', 'call_click', 'maps_click',
                     'nav_whatsapp', 'social_click', 'walkin'
                   )),
  status           text not null default 'New' check (status in (
                     'New', 'Quoted', 'In Progress', 'Completed', 'Cancelled'
                   )),
  lang             text not null default 'en' check (lang in ('en', 'ml')),
  customer_name    text,
  customer_phone   text,
  place            text,
  brand            text,
  model            text,
  issues           text[] not null default '{}',
  service_mode     text,
  branch_id        text references public.branches (id) on delete set null,
  accessory_id     bigint references public.accessories (id) on delete set null,
  accessory_name   text,
  target_number    text,
  insta_discount   boolean not null default false,
  estimated_amount numeric(10, 2) check (estimated_amount is null or estimated_amount >= 0),
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.enquiries enable row level security;

-- Foreign key indexes (Postgres does not auto-index FKs)
create index if not exists enquiries_branch_id_idx
  on public.enquiries (branch_id)
  where branch_id is not null;

create index if not exists enquiries_accessory_id_idx
  on public.enquiries (accessory_id)
  where accessory_id is not null;

-- Composite indexes for admin filters & overview charts (equality first, range/sort last)
create index if not exists enquiries_created_at_idx
  on public.enquiries (created_at desc);

create index if not exists enquiries_status_created_idx
  on public.enquiries (status, created_at desc);

create index if not exists enquiries_type_created_idx
  on public.enquiries (type, created_at desc);

-- Partial index for open repair queue (stays tiny as Completed/Cancelled grow)
create index if not exists enquiries_open_idx
  on public.enquiries (created_at desc)
  where status in ('New', 'Quoted', 'In Progress');

-- Partial index for unique customer phone lookups & search
create index if not exists enquiries_customer_phone_idx
  on public.enquiries (customer_phone)
  where customer_phone is not null and customer_phone <> '';

-- GIN index for issue-tag filtering/analytics
create index if not exists enquiries_issues_gin_idx
  on public.enquiries using gin (issues);

drop trigger if exists enquiries_updated_at on public.enquiries;
create trigger enquiries_updated_at
  before update on public.enquiries
  for each row execute function private.set_updated_at();

-- Customers can ONLY insert public website enquiries (never read/modify/delete)
drop policy if exists enquiries_public_insert on public.enquiries;
create policy enquiries_public_insert on public.enquiries
  for insert
  to anon, authenticated
  with check (source = 'website' and status = 'New');

-- Only admins can view, update, or delete enquiries and phone numbers
drop policy if exists enquiries_admin_all on public.enquiries;
create policy enquiries_admin_all on public.enquiries
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 7. Admin Audit Log (append-only for admins)
-- -----------------------------------------------------------------------------
create table if not exists public.admin_audit_logs (
  id         bigint generated always as identity primary key,
  actor_id   uuid references auth.users (id) on delete set null default auth.uid(),
  section    text not null,
  action     text not null,
  details    text not null default '',
  metadata   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;

-- FK index + admin filter composite index
create index if not exists admin_audit_logs_actor_id_idx
  on public.admin_audit_logs (actor_id)
  where actor_id is not null;

create index if not exists admin_audit_logs_section_created_idx
  on public.admin_audit_logs (section, created_at desc);

create index if not exists admin_audit_logs_created_at_idx
  on public.admin_audit_logs (created_at desc);

drop policy if exists admin_audit_logs_admin_select on public.admin_audit_logs;
create policy admin_audit_logs_admin_select on public.admin_audit_logs
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists admin_audit_logs_admin_insert on public.admin_audit_logs;
create policy admin_audit_logs_admin_insert on public.admin_audit_logs
  for insert
  to authenticated
  with check ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 8. Seed Data (idempotent — safe to re-run)
-- -----------------------------------------------------------------------------
insert into public.site_settings (singleton_key)
values ('default')
on conflict (singleton_key) do nothing;

insert into public.branches (id, sort_order, badge_en, badge_ml, title_en, title_ml, addr_en, addr_ml, hours_en, hours_ml, map_url, wa_label)
values
  (
    'pallana', 1,
    'Main Branch', 'പ്രധാന ബ്രാഞ്ച്',
    'Phone Lab — Kumarakodi, Pallana', 'Phone Lab — കുമരകോടി, പല്ലന',
    'Kumarakodi Junction, Pallana, Alappuzha District, Kerala', 'കുമരകോടി ജംഗ്ഷൻ, പല്ലന, ആലപ്പുഴ ജില്ല, കേരളം',
    'Timings: Call or WhatsApp to confirm', 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
    'https://www.google.com/maps/search/?api=1&query=Kumarakodi+Junction+Pallana+Alappuzha+Kerala',
    'Kumarakodi Pallana - Main Branch'
  ),
  (
    'panoor', 2,
    'Branch 2', 'ബ്രാഞ്ച് 2',
    'Phone Lab — Panoor Pallimukku', 'Phone Lab — പനൂർ പള്ളിമുക്ക്',
    'Karthikappally Taluk, Alappuzha District, Kerala', 'കാർത്തികപ്പള്ളി താലൂക്ക്, ആലപ്പുഴ ജില്ല, കേരളം',
    'Timings: Call or WhatsApp to confirm', 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
    'https://www.google.com/maps/search/?api=1&query=Panoor+Pallimukku+Karthikappally+Alappuzha+Kerala',
    'Panoor Pallimukku'
  ),
  (
    'kvjetty', 3,
    'Branch 3', 'ബ്രാഞ്ച് 3',
    'Phone Lab — KV Jetty, Pallana', 'Phone Lab — KV ജെട്ടി, പല്ലന',
    'KV Jetty, Pallana, Alappuzha District, Kerala', 'KV ജെട്ടി, പല്ലന, ആലപ്പുഴ ജില്ല, കേരളം',
    'Timings: Call or WhatsApp to confirm', 'സമയം: വിളിച്ചോ വാട്സ്ആപ്പിലോ ഉറപ്പാക്കൂ',
    'https://www.google.com/maps/search/?api=1&query=KV+Jetty+Pallana+Alappuzha+Kerala',
    'KV Jetty, Pallana'
  )
on conflict (id) do nothing;

insert into public.accessories (slug, name_en, name_ml, category, price, description_en, description_ml, in_stock, sort_order)
values
  ('def-charger', 'Mobile Charger', 'മൊബൈൽ ചാർജർ', 'charger', null,
   'Fast & standard chargers for Android & iPhone. Available across all 3 branches.',
   'Android & iPhone ഫോണുകൾക്കുള്ള ഫാസ്റ്റ് & സാധാരണ ചാർജറുകൾ. മൂന്ന് ബ്രാഞ്ചിലും ലഭ്യം.', true, 1),
  ('def-headphone', 'Headphone / Wired Earphone', 'ഹെഡ്‍ഫോൺ / വയേർഡ് ഇയർഫോൺ', 'headphone', null,
   '3.5mm & Type-C wired headphones with clear sound and mic.',
   'വ്യക്തമായ ശബ്ദവും മൈക്കുമുള്ള 3.5mm & Type-C വയേർഡ് ഹെഡ്‍ഫോണുകൾ.', true, 2),
  ('def-cable', 'Charging & Data Cable', 'ചാർജിംഗ് & ഡാറ്റ കേബിൾ', 'cable', null,
   'USB-C, Lightning & Micro-USB durable fast-charging cables.',
   'ഈടുനിൽക്കുന്ന USB-C, Lightning, Micro-USB ഫാസ്റ്റ് ചാർജിംഗ് കേബിളുകൾ.', true, 3),
  ('def-bt-speaker', 'Bluetooth Speaker', 'ബ്ലൂടൂത്ത് സ്പീക്കർ', 'bt-speaker', null,
   'Portable wireless Bluetooth speakers with rich bass and long battery life.',
   'മികച്ച ബാസും ദീർഘമായ ബാറ്ററി ബാക്കപ്പുമുള്ള പോർട്ടബിൾ ബ്ലൂടൂത്ത് സ്പീക്കറുകൾ.', true, 4),
  ('def-bt-headset', 'Bluetooth Headset / Neckband', 'ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റ് / നെക്ക്ബാൻഡ്', 'bt-headset', null,
   'Wireless Bluetooth headsets, neckbands & earbuds for calls and music.',
   'കോളുകൾക്കും പാട്ടിനുമായി വയർലെസ് ബ്ലൂടൂത്ത് ഹെഡ്സെറ്റ്, നെക്ക്ബാൻഡ് & ഇയർബഡ്സ്.', true, 5)
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- 9. Realtime Publication (live updates across admin & customer browsers)
-- -----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array['site_settings', 'branches', 'accessories', 'enquiries', 'admin_audit_logs']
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
