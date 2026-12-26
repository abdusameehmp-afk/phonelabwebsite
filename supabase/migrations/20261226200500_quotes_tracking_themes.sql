-- =============================================================================
-- Phone Lab — Repair Cost Estimator, Pickup Ref # Tracking, and Event Themes
-- Idempotent migration (safe to run more than once)
-- =============================================================================

-- 1. Repair Rates (Brand -> Model -> Issue -> Spare Part Rate + Service Rate)
create table if not exists public.repair_rates (
  id              bigint generated always as identity primary key,
  brand           text not null,
  model           text not null,
  issue_id        text not null,
  spare_quality   text not null default 'Standard / OEM',
  spare_rate      numeric(10, 2) not null default 0 check (spare_rate >= 0),
  service_rate    numeric(10, 2) not null default 0 check (service_rate >= 0),
  warranty_text   text not null default '',
  turnaround_text text not null default '',
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.repair_rates enable row level security;

create index if not exists repair_rates_lookup_idx
  on public.repair_rates (lower(brand), lower(model), issue_id)
  where is_active = true;

drop trigger if exists repair_rates_updated_at on public.repair_rates;
create trigger repair_rates_updated_at
  before update on public.repair_rates
  for each row execute function private.set_updated_at();

drop policy if exists repair_rates_anon_read on public.repair_rates;
create policy repair_rates_anon_read on public.repair_rates
  for select
  to anon
  using (is_active = true);

drop policy if exists repair_rates_auth_read on public.repair_rates;
create policy repair_rates_auth_read on public.repair_rates
  for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists repair_rates_admin_write on public.repair_rates;
create policy repair_rates_admin_write on public.repair_rates
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 2. Upgrade public.enquiries for Pickup Details & Real-Time Reference Tracking
alter table public.enquiries
  add column if not exists ref_code         text unique,
  add column if not exists preferred_slot   text,
  add column if not exists pickup_address   text,
  add column if not exists device_condition text,
  add column if not exists status_note      text;

create index if not exists enquiries_ref_code_idx
  on public.enquiries (upper(ref_code))
  where ref_code is not null;

-- Allow anon website bookings to return ONLY the generated ref_code via RPC (never exposing other rows)
create or replace function public.submit_website_booking(
  p_lang             text default 'en',
  p_customer_name    text default null,
  p_customer_phone   text default null,
  p_place            text default null,
  p_brand            text default null,
  p_model            text default null,
  p_issues           text[] default '{}',
  p_service_mode     text default null,
  p_branch_id        text default null,
  p_insta_discount   boolean default false,
  p_estimated_amount numeric default null,
  p_preferred_slot   text default null,
  p_pickup_address   text default null,
  p_device_condition text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref text;
  v_branch text;
  v_attempts int := 0;
begin
  v_branch := case when p_branch_id in ('pallana', 'panoor', 'kvjetty') then p_branch_id else null end;

  loop
    v_attempts := v_attempts + 1;
    v_ref := 'PL-' || to_char(now(), 'YYMM') || '-' ||
             upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));
    exit when not exists (select 1 from public.enquiries where ref_code = v_ref) or v_attempts > 10;
  end loop;

  insert into public.enquiries (
    source, type, status, lang, ref_code,
    customer_name, customer_phone, place, brand, model, issues,
    service_mode, branch_id, insta_discount, estimated_amount,
    preferred_slot, pickup_address, device_condition
  ) values (
    'website', 'repair_whatsapp', 'New',
    case when p_lang = 'ml' then 'ml' else 'en' end,
    v_ref,
    nullif(trim(coalesce(p_customer_name, '')), ''),
    nullif(trim(coalesce(p_customer_phone, '')), ''),
    nullif(trim(coalesce(p_place, '')), ''),
    nullif(trim(coalesce(p_brand, '')), ''),
    nullif(trim(coalesce(p_model, '')), ''),
    coalesce(p_issues, '{}'),
    nullif(trim(coalesce(p_service_mode, '')), ''),
    v_branch,
    coalesce(p_insta_discount, false),
    case when p_estimated_amount is not null and p_estimated_amount >= 0 then p_estimated_amount else null end,
    nullif(trim(coalesce(p_preferred_slot, '')), ''),
    nullif(trim(coalesce(p_pickup_address, '')), ''),
    nullif(trim(coalesce(p_device_condition, '')), '')
  );

  return v_ref;
end;
$$;

revoke execute on function public.submit_website_booking(text,text,text,text,text,text,text[],text,text,boolean,numeric,text,text,text) from public;
grant execute on function public.submit_website_booking(text,text,text,text,text,text,text[],text,text,boolean,numeric,text,text,text) to anon, authenticated;

-- Safe public tracker RPC: returns ONLY non-sensitive status fields for the matching Ref #
create or replace function public.track_repair_by_ref(p_ref text)
returns table (
  ref_code         text,
  status           text,
  status_note      text,
  brand            text,
  model            text,
  issues           text[],
  service_mode     text,
  branch_id        text,
  estimated_amount numeric,
  preferred_slot   text,
  created_at       timestamptz,
  updated_at       timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    e.ref_code, e.status, e.status_note, e.brand, e.model, e.issues,
    e.service_mode, e.branch_id, e.estimated_amount, e.preferred_slot,
    e.created_at, e.updated_at
  from public.enquiries e
  where upper(e.ref_code) = upper(trim(p_ref))
  limit 1;
$$;

revoke execute on function public.track_repair_by_ref(text) from public;
grant execute on function public.track_repair_by_ref(text) to anon, authenticated;

-- 3. Event / Festival Theme & Animation Settings on public.site_settings
alter table public.site_settings
  add column if not exists active_theme    text not null default 'default',
  add column if not exists animation_mode  text not null default 'subtle',
  add column if not exists event_banner_en text not null default '',
  add column if not exists event_banner_ml text not null default '';

alter table public.site_settings drop constraint if exists site_settings_active_theme_check;
alter table public.site_settings
  add constraint site_settings_active_theme_check
  check (active_theme in ('default', 'onam', 'christmas', 'diwali', 'eid', 'newyear', 'summer'));

alter table public.site_settings drop constraint if exists site_settings_animation_mode_check;
alter table public.site_settings
  add constraint site_settings_animation_mode_check
  check (animation_mode in ('none', 'subtle', 'festive'));

-- 4. Enable Realtime on repair_rates (idempotent)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'repair_rates'
  ) then
    alter publication supabase_realtime add table public.repair_rates;
  end if;
end;
$$;

-- 5. Starter sample repair rates (optional — edit or delete anytime in Admin -> Repair Rates)
insert into public.repair_rates (brand, model, issue_id, spare_quality, spare_rate, service_rate, warranty_text, turnaround_text, is_active)
select v.brand, v.model, v.issue_id, v.spare_quality, v.spare_rate, v.service_rate, v.warranty_text, v.turnaround_text, true
from (
  values
    ('Apple',          'iPhone 13',      'display', 'Compatible OLED', 4500, 600, '3 months warranty', '45–60 mins'),
    ('Apple',          'iPhone 13',      'battery', 'High Quality',    1800, 400, '6 months warranty', '30–45 mins'),
    ('Samsung',        'Galaxy A54',     'display', 'Service Pack',    3800, 500, '3 months warranty', '60 mins'),
    ('Xiaomi / Redmi', 'Redmi Note 12',  'display', 'Standard OEM',    1900, 400, '3 months warranty', '45 mins'),
    ('Xiaomi / Redmi', 'Redmi Note 12',  'battery', 'Standard',         900, 300, '6 months warranty', '30 mins')
) as v (brand, model, issue_id, spare_quality, spare_rate, service_rate, warranty_text, turnaround_text)
where not exists (select 1 from public.repair_rates limit 1);
