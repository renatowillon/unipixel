-- Hotfix: align storage bucket and RLS policies with "unipixel_album"

-- Ensure bucket exists with expected config
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'unipixel_album',
  'unipixel_album',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- If old bucket exists, keep it but make private to avoid accidental writes
update storage.buckets
set public = false
where id = 'albums';

-- Replace storage RLS policies to the new bucket
drop policy if exists "albums_bucket_public_read" on storage.objects;
drop policy if exists "albums_bucket_insert_manage_org" on storage.objects;
drop policy if exists "albums_bucket_update_manage_org" on storage.objects;
drop policy if exists "albums_bucket_delete_manage_org" on storage.objects;

create policy "unipixel_album_public_read"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'unipixel_album'
  and exists (
    select 1
    from public.albums a
    where a.id::text = (storage.foldername(name))[1]
      and (a.is_public = true or public.can_view_org(a.organization_id))
  )
);

create policy "unipixel_album_insert_manage_org"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'unipixel_album'
  and exists (
    select 1
    from public.albums a
    where a.id::text = (storage.foldername(name))[1]
      and public.can_manage_org(a.organization_id)
  )
);

create policy "unipixel_album_update_manage_org"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'unipixel_album'
  and exists (
    select 1
    from public.albums a
    where a.id::text = (storage.foldername(name))[1]
      and public.can_manage_org(a.organization_id)
  )
)
with check (
  bucket_id = 'unipixel_album'
  and exists (
    select 1
    from public.albums a
    where a.id::text = (storage.foldername(name))[1]
      and public.can_manage_org(a.organization_id)
  )
);

create policy "unipixel_album_delete_manage_org"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'unipixel_album'
  and exists (
    select 1
    from public.albums a
    where a.id::text = (storage.foldername(name))[1]
      and public.can_manage_org(a.organization_id)
  )
);
