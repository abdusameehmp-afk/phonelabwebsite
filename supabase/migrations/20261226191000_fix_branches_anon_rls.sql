-- Fix branches SELECT RLS for anon role (avoid calling private.is_admin() for anonymous reads)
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
