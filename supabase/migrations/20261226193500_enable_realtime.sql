-- Enable Supabase Realtime broadcasts for live dashboard & homepage updates (idempotent)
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
