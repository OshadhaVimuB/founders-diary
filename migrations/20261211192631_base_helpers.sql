-- base helpers
-- Helpers the Data API must not serve live outside public
create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Owner-only access for a table with an owner_id column: grant, RLS, policies, updated_at trigger
create or replace function private.secure_owned(t text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  execute format('alter table public.%I enable row level security', t);
  execute format(
    'create policy %I on public.%I for select to authenticated using ((select auth.uid()) = owner_id)',
    t || '_select_own', t);
  execute format(
    'create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = owner_id)',
    t || '_insert_own', t);
  execute format(
    'create policy %I on public.%I for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)',
    t || '_update_own', t);
  execute format(
    'create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = owner_id)',
    t || '_delete_own', t);
  execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  execute format('create index %I on public.%I (owner_id)', t || '_owner_idx', t);
  execute format(
    'create trigger %I before update on public.%I for each row execute function private.set_updated_at()',
    t || '_updated_at', t);
end;
$$;
