-- =============================================================================
-- OPTIONAL MANUAL SQL — Enforce Google Authenticator MFA (aal2) in Postgres RLS
-- =============================================================================
-- IMPORTANT: DO NOT run this until EVERY admin/staff account in
-- public.admin_users has verified Google Authenticator (TOTP MFA) enrolled in
-- admin.html -> Security. Running this before enrolling MFA will block API
-- access for non-MFA sessions.
--
-- To apply: paste and run in Supabase Dashboard -> SQL Editor.
-- =============================================================================

drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings
  for all
  to authenticated
  using ((select private.is_owner()) and (select private.is_admin_mfa()))
  with check ((select private.is_owner()) and (select private.is_admin_mfa()));

drop policy if exists branches_admin_write on public.branches;
create policy branches_admin_write on public.branches
  for all
  to authenticated
  using ((select private.is_owner()) and (select private.is_admin_mfa()))
  with check ((select private.is_owner()) and (select private.is_admin_mfa()));

drop policy if exists enquiries_admin_select on public.enquiries;
create policy enquiries_admin_select on public.enquiries
  for select
  to authenticated
  using ((select private.is_admin_mfa()) and (select private.can_access_enquiry(branch_id)));

drop policy if exists enquiries_admin_update on public.enquiries;
create policy enquiries_admin_update on public.enquiries
  for update
  to authenticated
  using ((select private.is_admin_mfa()) and (select private.can_access_enquiry(branch_id)))
  with check ((select private.is_admin_mfa()) and (select private.can_access_enquiry(branch_id)));

drop policy if exists enquiries_owner_delete on public.enquiries;
create policy enquiries_owner_delete on public.enquiries
  for delete
  to authenticated
  using ((select private.is_owner()) and (select private.is_admin_mfa()));

drop policy if exists admin_users_owner_write on public.admin_users;
create policy admin_users_owner_write on public.admin_users
  for all
  to authenticated
  using ((select private.is_owner()) and (select private.is_admin_mfa()))
  with check ((select private.is_owner()) and (select private.is_admin_mfa()));
