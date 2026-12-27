-- =============================================================================
-- Phone Lab — Hardening Migration:
--   1. Text length caps on public.enquiries (reduces abuse/bloat risk)
--   2. Stronger 8-char random Ref # codes in submit_website_booking()
--   3. Branch-staff RLS scoping (owner keeps full control; staff scoped to
--      their assigned branch enquiries + products/rates, no deletes/settings)
--
-- NOTE: Does NOT yet force private.is_admin_mfa() so existing admins are NOT
--       locked out before enrolling Google Authenticator. After MFA is enabled
--       for every admin account, run supabase/optional_enable_mfa_rls.sql.
-- Idempotent (safe to re-run).
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- 1. Length caps on enquiries fields (validates new/updated rows without failing existing ones)
alter table public.enquiries drop constraint if exists enquiries_text_lengths_check;
alter table public.enquiries
  add constraint enquiries_text_lengths_check check (
    char_length(coalesce(customer_name, '')) <= 160 and
    char_length(coalesce(customer_phone, '')) <= 40 and
    char_length(coalesce(place, '')) <= 240 and
    char_length(coalesce(brand, '')) <= 100 and
    char_length(coalesce(model, '')) <= 160 and
    char_length(coalesce(service_mode, '')) <= 160 and
    char_length(coalesce(preferred_slot, '')) <= 160 and
    char_length(coalesce(pickup_address, '')) <= 500 and
    char_length(coalesce(device_condition, '')) <= 300 and
    char_length(coalesce(status_note, '')) <= 500 and
    char_length(coalesce(notes, '')) <= 1000
  ) not valid;

-- 2. Upgrade submit_website_booking with stronger 8-char Ref # & input length trimming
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
             upper(encode(extensions.gen_random_bytes(4), 'hex'));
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
    left(nullif(trim(coalesce(p_customer_name, '')), ''), 160),
    left(nullif(trim(coalesce(p_customer_phone, '')), ''), 40),
    left(nullif(trim(coalesce(p_place, '')), ''), 240),
    left(nullif(trim(coalesce(p_brand, '')), ''), 100),
    left(nullif(trim(coalesce(p_model, '')), ''), 160),
    coalesce(p_issues[1:12], '{}'),
    left(nullif(trim(coalesce(p_service_mode, '')), ''), 160),
    v_branch,
    coalesce(p_insta_discount, false),
    case when p_estimated_amount is not null and p_estimated_amount >= 0 then p_estimated_amount else null end,
    left(nullif(trim(coalesce(p_preferred_slot, '')), ''), 160),
    left(nullif(trim(coalesce(p_pickup_address, '')), ''), 500),
    left(nullif(trim(coalesce(p_device_condition, '')), ''), 300)
  );

  return v_ref;
end;
$$;

revoke execute on function public.submit_website_booking(text,text,text,text,text,text,text[],text,text,boolean,numeric,text,text,text) from public;
grant execute on function public.submit_website_booking(text,text,text,text,text,text,text[],text,text,boolean,numeric,text,text,text) to anon, authenticated;

-- 3. Helper: check if caller is staff assigned to a given branch (or unassigned pickup queue)
create or replace function private.can_access_enquiry(p_branch_id text)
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
      and (
        au.role = 'owner'
        or au.branch_id is null
        or p_branch_id is null
        or au.branch_id = p_branch_id
      )
  );
$$;

revoke execute on function private.can_access_enquiry(text) from public, anon;
grant execute on function private.can_access_enquiry(text) to authenticated;

-- 4. Tighten global settings & branch management writes to OWNER only
drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings
  for all
  to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

drop policy if exists branches_admin_write on public.branches;
create policy branches_admin_write on public.branches
  for all
  to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- 5. Scope enquiries: owner has full access; staff can view/insert/update their branch (no delete)
drop policy if exists enquiries_admin_all on public.enquiries;
drop policy if exists enquiries_admin_select on public.enquiries;
drop policy if exists enquiries_admin_insert on public.enquiries;
drop policy if exists enquiries_admin_update on public.enquiries;
drop policy if exists enquiries_owner_delete on public.enquiries;

create policy enquiries_admin_select on public.enquiries
  for select
  to authenticated
  using ((select private.is_admin()) and (select private.can_access_enquiry(branch_id)));

create policy enquiries_admin_insert on public.enquiries
  for insert
  to authenticated
  with check ((select private.is_admin()) and (select private.can_access_enquiry(branch_id)));

create policy enquiries_admin_update on public.enquiries
  for update
  to authenticated
  using ((select private.is_admin()) and (select private.can_access_enquiry(branch_id)))
  with check ((select private.is_admin()) and (select private.can_access_enquiry(branch_id)));

create policy enquiries_owner_delete on public.enquiries
  for delete
  to authenticated
  using ((select private.is_owner()));
