-- Devlog: projects, tags, favourites, trash, and duplicate-title fix.
-- Run this once in the Supabase SQL editor (or via `supabase db push`).
-- It is written to be safe to re-run.

-------------------------------------------------------------------------------
-- 1. Duplicate titles must be allowed.
--    A global UNIQUE on logs.title meant two different users could not both
--    create a log called "Untitled log". Drop every unique constraint or
--    unique index whose only column is `title`.
-------------------------------------------------------------------------------
do $$
declare
  r record;
begin
  -- Constraint-backed uniques
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'logs'
      and c.contype = 'u'
      and c.conkey::int[] = (
        select array_agg(a.attnum::int)
        from pg_attribute a
        where a.attrelid = t.oid and a.attname = 'title'
      )
  loop
    execute format('alter table public.logs drop constraint %I', r.conname);
  end loop;

  -- Stand-alone unique indexes (created with CREATE UNIQUE INDEX)
  for r in
    select i.indexname
    from pg_indexes i
    where i.schemaname = 'public'
      and i.tablename = 'logs'
      and i.indexdef ilike 'create unique index%'
      and i.indexdef ~* '\(\s*"?title"?\s*\)'
  loop
    execute format('drop index if exists public.%I', r.indexname);
  end loop;
end $$;

-------------------------------------------------------------------------------
-- 2. Projects
-------------------------------------------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  created_by  uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  description text not null default '',
  color       text not null default 'slate',
  archived    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists projects_created_by_idx on public.projects (created_by);

-------------------------------------------------------------------------------
-- 3. Tags (a per-user list so a tag can exist before any log uses it)
-------------------------------------------------------------------------------
create table if not exists public.tags (
  id          uuid primary key default gen_random_uuid(),
  created_by  uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  unique (created_by, name)
);

-------------------------------------------------------------------------------
-- 4. Extra columns on logs
-------------------------------------------------------------------------------
alter table public.logs add column if not exists project_id  uuid references public.projects (id) on delete set null;
alter table public.logs add column if not exists tags        text[] not null default '{}';
alter table public.logs add column if not exists is_favorite boolean not null default false;
alter table public.logs add column if not exists deleted_at  timestamptz;
alter table public.logs add column if not exists updated_at  timestamptz not null default now();

create index if not exists logs_created_by_idx on public.logs (created_by);
create index if not exists logs_project_id_idx on public.logs (project_id);

-- Backfill updated_at for rows that pre-date the column
update public.logs set updated_at = coalesce(updated_at, created_at, now()) where updated_at is null;

-------------------------------------------------------------------------------
-- 5. updated_at maintenance
-------------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists logs_set_updated_at on public.logs;
create trigger logs_set_updated_at
  before update on public.logs
  for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-------------------------------------------------------------------------------
-- 6. Row level security (owner-only access)
-------------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.tags     enable row level security;
alter table public.logs     enable row level security;

drop policy if exists "projects: owner all" on public.projects;
create policy "projects: owner all" on public.projects
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

drop policy if exists "tags: owner all" on public.tags;
create policy "tags: owner all" on public.tags
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

drop policy if exists "logs: owner all" on public.logs;
create policy "logs: owner all" on public.logs
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

-------------------------------------------------------------------------------
-- 7. Notes
--    public.users still has the old array columns (favorites, projects, trash).
--    They are no longer read by the app. Drop them when you are confident:
--      alter table public.users drop column favorites, drop column projects, drop column trash;
-------------------------------------------------------------------------------
