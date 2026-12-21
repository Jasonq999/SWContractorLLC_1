begin;

create table public.project_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.project_drafts (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  location text not null check (char_length(btrim(location)) between 1 and 120),
  service_id text not null default '' check (char_length(service_id) <= 100),
  description text not null check (char_length(btrim(description)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index project_drafts_owner_idx on public.project_drafts (owner_id);

alter table public.project_admins enable row level security;
alter table public.project_drafts enable row level security;

revoke all on public.project_admins, public.project_drafts from public, anon, authenticated;
grant select on public.project_admins to authenticated;
grant select, insert, update on public.project_drafts to authenticated;

create policy "Admins can read their membership"
on public.project_admins for select to authenticated
using (user_id = (select auth.uid()));

create policy "Admins can read their drafts"
on public.project_drafts for select to authenticated
using (owner_id = (select auth.uid()) and exists (
  select 1 from public.project_admins
  where user_id = (select auth.uid())
));

create policy "Admins can create their drafts"
on public.project_drafts for insert to authenticated
with check (owner_id = (select auth.uid()) and exists (
  select 1 from public.project_admins
  where user_id = (select auth.uid())
));

create policy "Admins can update their drafts"
on public.project_drafts for update to authenticated
using (owner_id = (select auth.uid()) and exists (
  select 1 from public.project_admins
  where user_id = (select auth.uid())
))
with check (owner_id = (select auth.uid()) and exists (
  select 1 from public.project_admins
  where user_id = (select auth.uid())
));

commit;
