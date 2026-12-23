begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-draft-photos', 'project-draft-photos', false, 8388608,
  array['image/jpeg', 'image/png', 'image/webp']
);

-- The draft table's row-level security limits this lookup to the
-- approved account that owns the draft.
create policy "Draft owners can read photos"
on storage.objects for select to authenticated
using (
  bucket_id = 'project-draft-photos'
  and array_length(storage.foldername(name), 1) = 1
  and exists (
    select 1 from public.project_drafts as draft
    where draft.id::text = (storage.foldername(name))[1]
  )
);

create policy "Draft owners can upload photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'project-draft-photos'
  and array_length(storage.foldername(name), 1) = 1
  and storage.filename(name) ~ '^(before|after|gallery-[0-9a-f-]{36})$'
  and exists (
    select 1 from public.project_drafts as draft
    where draft.id::text = (storage.foldername(name))[1]
  )
);

create policy "Draft owners can remove photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'project-draft-photos'
  and array_length(storage.foldername(name), 1) = 1
  and exists (
    select 1 from public.project_drafts as draft
    where draft.id::text = (storage.foldername(name))[1]
  )
);

commit;
