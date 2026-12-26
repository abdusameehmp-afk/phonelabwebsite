-- =============================================================================
-- Phone Lab — Dynamic Branches, Multi-Branch Staff Logins,
--             WhatsApp Message Templates & Custom Event Theme JSON Studio
-- Idempotent migration (safe to run more than once)
-- =============================================================================

-- 1. Upgrade public.branches with per-branch Call & WhatsApp numbers
alter table public.branches
  add column if not exists call_number     text,
  add column if not exists whatsapp_number text;

-- 2. Upgrade public.admin_users for Branch-scoped Staff accounts
alter table public.admin_users
  add column if not exists branch_id    text references public.branches (id) on delete set null,
  add column if not exists display_name text not null default '';

create index if not exists admin_users_branch_id_idx
  on public.admin_users (branch_id)
  where branch_id is not null;

-- Helper: check if caller is an 'owner' (safe in private schema)
create or replace function private.is_owner()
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
      and au.role = 'owner'
  );
$$;

revoke execute on function private.is_owner() from public, anon;
grant execute on function private.is_owner() to authenticated;

drop policy if exists admin_users_owner_read on public.admin_users;
create policy admin_users_owner_read on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_owner()));

drop policy if exists admin_users_owner_write on public.admin_users;
create policy admin_users_owner_write on public.admin_users
  for all
  to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- 3. Upgrade public.site_settings with WhatsApp Templates JSON + Custom Event Theme JSON
alter table public.site_settings
  add column if not exists wa_templates      jsonb not null default '{}'::jsonb,
  add column if not exists custom_theme_json jsonb not null default '{}'::jsonb;

alter table public.site_settings drop constraint if exists site_settings_animation_mode_check;
alter table public.site_settings
  add constraint site_settings_animation_mode_check
  check (animation_mode in ('none', 'subtle', 'festive', 'confetti', 'sparkles', 'glow'));

alter table public.site_settings drop constraint if exists site_settings_active_theme_check;
alter table public.site_settings
  add constraint site_settings_active_theme_check
  check (active_theme in ('default', 'onam', 'christmas', 'diwali', 'eid', 'newyear', 'summer', 'custom'));

-- 4. Update submit_website_booking RPC to accept ANY valid branch in public.branches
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
  select b.id into v_branch
  from public.branches b
  where b.id = p_branch_id
  limit 1;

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
