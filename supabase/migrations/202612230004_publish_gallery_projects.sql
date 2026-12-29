begin;

create table public.published_projects (
  id uuid primary key references public.project_drafts(id) on delete cascade,
  title text not null,
  location text not null,
  service_id text not null,
  description text not null,
  longitude double precision not null,
  latitude double precision not null,
  photo_manifest jsonb not null default '[]'::jsonb,
  published_at timestamptz not null default now()
);

alter table public.published_projects enable row level security;
revoke all on public.published_projects from public, anon, authenticated;
grant select on public.published_projects to anon, authenticated;
create policy "Visitors can read published projects"
on public.published_projects for select to anon, authenticated using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-gallery-photos', 'project-gallery-photos', false, 8388608, array['image/jpeg']);

create policy "Draft owners can stage gallery copies"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'project-gallery-photos'
  and array_length(storage.foldername(name), 1) = 2
  and (storage.foldername(name))[2] ~ '^[0-9a-f-]{36}$'
  and storage.filename(name) ~ '^[0-9a-f-]{36}\.jpg$'
  and exists (
    select 1 from public.project_drafts as draft
    where draft.id::text = (storage.foldername(name))[1]
  )
);

create policy "Visitors can read published gallery copies"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'project-gallery-photos'
  and exists (
    select 1 from public.published_projects as project
    where project.id::text = (storage.foldername(name))[1]
      and project.photo_manifest @> jsonb_build_array(jsonb_build_object('path', name))
  )
);

create policy "Draft owners can read their staged copies"
on storage.objects for select to authenticated
using (
  bucket_id = 'project-gallery-photos'
  and exists (
    select 1 from public.project_drafts as draft
    where draft.id::text = (storage.foldername(name))[1]
  )
);

create policy "Draft owners can remove unpublished copies"
on storage.objects for delete to authenticated
using (
  bucket_id = 'project-gallery-photos'
  and exists (
    select 1 from public.project_drafts as draft
    where draft.id::text = (storage.foldername(name))[1]
  )
  and not exists (
    select 1 from public.published_projects as project
    where project.id::text = (storage.foldername(name))[1]
      and project.photo_manifest @> jsonb_build_array(jsonb_build_object('path', name))
  )
);

create function public.publish_gallery_project(
  draft_id uuid, reviewed_draft jsonb, photos jsonb
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  draft public.project_drafts%rowtype;
begin
  select * into draft
  from public.project_drafts
  where id = draft_id and owner_id = (select auth.uid())
    and exists (select 1 from public.project_admins where user_id = (select auth.uid()))
  for update;

  if not found then
    raise exception 'Draft access denied';
  end if;

  if draft.longitude is null or draft.latitude is null then
    raise exception 'A map pin is required';
  end if;

  if reviewed_draft is distinct from jsonb_build_object(
    'title', draft.title, 'location', draft.location, 'serviceId', draft.service_id,
    'description', draft.description, 'coordinates', jsonb_build_array(draft.longitude, draft.latitude)
  ) then
    raise exception 'Saved draft changed. Reload the preview.';
  end if;

  if jsonb_typeof(photos) is distinct from 'array' then
    raise exception 'Invalid photo list';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(photos) as photo(path text, role text)
    where photo.role is null or photo.role not in ('gallery', 'before', 'after')
      or photo.path is null or split_part(photo.path, '/', 1) <> draft_id::text
      or not exists (
        select 1 from storage.objects as object
        where object.bucket_id = 'project-gallery-photos' and object.name = photo.path
      )
  ) or exists (
    select 1 from jsonb_to_recordset(photos) as photo(path text)
    group by photo.path having count(*) > 1
  ) or (select count(*) from jsonb_to_recordset(photos) as photo(role text) where photo.role = 'before') > 1
    or (select count(*) from jsonb_to_recordset(photos) as photo(role text) where photo.role = 'after') > 1
  then
    raise exception 'Invalid photo list';
  end if;

  insert into public.published_projects
    (id, title, location, service_id, description, longitude, latitude, photo_manifest)
  values
    (draft.id, draft.title, draft.location, draft.service_id, draft.description,
     draft.longitude, draft.latitude,
     (select coalesce(jsonb_agg(jsonb_build_object('path', photo.path, 'role', photo.role)), '[]'::jsonb)
      from jsonb_to_recordset(photos) as photo(path text, role text)))
  on conflict (id) do update set
    title = excluded.title, location = excluded.location, service_id = excluded.service_id,
    description = excluded.description, longitude = excluded.longitude,
    latitude = excluded.latitude, photo_manifest = excluded.photo_manifest, published_at = now();
end;
$$;

create function public.unpublish_gallery_project(draft_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.project_drafts
  where id = draft_id and owner_id = (select auth.uid())
    and exists (select 1 from public.project_admins where user_id = (select auth.uid()))
  for update;

  if not found then
    raise exception 'Draft access denied';
  end if;

  delete from public.published_projects where id = draft_id;
end;
$$;

revoke all on function public.publish_gallery_project(uuid, jsonb, jsonb),
  public.unpublish_gallery_project(uuid) from public, anon, authenticated;
grant execute on function public.publish_gallery_project(uuid, jsonb, jsonb),
  public.unpublish_gallery_project(uuid) to authenticated;

commit;
