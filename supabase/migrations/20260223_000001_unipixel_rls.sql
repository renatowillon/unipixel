-- uniPixel Supabase bootstrap
-- Creates core tables, bucket, and RLS policies for SaaS access control.

create extension if not exists pgcrypto;

-- Membership and role helpers
create or replace function public.current_uid()
returns uuid
language sql
stable
as $$
  select auth.uid()
$$;

create or replace function public.current_app_role()
returns text
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'app_role', '')
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
as $$
  select public.current_app_role() = 'ADMIN'
$$;

-- Organizations and members
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('OWNER', 'ADMIN', 'MEMBER')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create or replace function public.has_org_role(org_id uuid, allowed_roles text[])
returns boolean
language sql
stable
as $$
  select
    public.is_super_admin()
    or exists (
      select 1
      from public.organization_members m
      where m.organization_id = org_id
        and m.user_id = public.current_uid()
        and m.role = any(allowed_roles)
    )
$$;

create or replace function public.can_view_org(org_id uuid)
returns boolean
language sql
stable
as $$
  select public.has_org_role(org_id, array['OWNER', 'ADMIN', 'MEMBER'])
$$;

create or replace function public.can_manage_org(org_id uuid)
returns boolean
language sql
stable
as $$
  select public.has_org_role(org_id, array['OWNER', 'ADMIN'])
$$;

-- Product tables
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  slug text not null unique,
  is_public boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_albums_organization_id on public.albums (organization_id);
create index if not exists idx_albums_slug on public.albums (slug);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  storage_key text not null unique,
  public_url text,
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_photos_album_id on public.photos (album_id);

create table if not exists public.face_embeddings (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null unique references public.photos(id) on delete cascade,
  embedding double precision[] not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_face_embeddings_photo_id on public.face_embeddings (photo_id);

-- RLS
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;
alter table public.face_embeddings enable row level security;

drop policy if exists "organizations_select" on public.organizations;
create policy "organizations_select"
on public.organizations
for select
to authenticated
using (public.can_view_org(id));

drop policy if exists "organizations_insert_admin" on public.organizations;
create policy "organizations_insert_admin"
on public.organizations
for insert
to authenticated
with check (public.is_super_admin());

drop policy if exists "organizations_update_admin" on public.organizations;
create policy "organizations_update_admin"
on public.organizations
for update
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

drop policy if exists "organizations_delete_admin" on public.organizations;
create policy "organizations_delete_admin"
on public.organizations
for delete
to authenticated
using (public.is_super_admin());

drop policy if exists "members_select" on public.organization_members;
create policy "members_select"
on public.organization_members
for select
to authenticated
using (
  public.can_view_org(organization_id)
  or user_id = public.current_uid()
);

drop policy if exists "members_insert_manage_org" on public.organization_members;
create policy "members_insert_manage_org"
on public.organization_members
for insert
to authenticated
with check (public.can_manage_org(organization_id));

drop policy if exists "members_update_manage_org" on public.organization_members;
create policy "members_update_manage_org"
on public.organization_members
for update
to authenticated
using (public.can_manage_org(organization_id))
with check (public.can_manage_org(organization_id));

drop policy if exists "members_delete_manage_org" on public.organization_members;
create policy "members_delete_manage_org"
on public.organization_members
for delete
to authenticated
using (public.can_manage_org(organization_id));

drop policy if exists "albums_select" on public.albums;
create policy "albums_select"
on public.albums
for select
to anon, authenticated
using (
  is_public = true
  or public.can_view_org(organization_id)
);

drop policy if exists "albums_insert_manage_org" on public.albums;
create policy "albums_insert_manage_org"
on public.albums
for insert
to authenticated
with check (
  public.can_manage_org(organization_id)
  and created_by = public.current_uid()
);

drop policy if exists "albums_update_manage_org" on public.albums;
create policy "albums_update_manage_org"
on public.albums
for update
to authenticated
using (public.can_manage_org(organization_id))
with check (public.can_manage_org(organization_id));

drop policy if exists "albums_delete_manage_org" on public.albums;
create policy "albums_delete_manage_org"
on public.albums
for delete
to authenticated
using (public.can_manage_org(organization_id));

drop policy if exists "photos_select" on public.photos;
create policy "photos_select"
on public.photos
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.albums a
    where a.id = photos.album_id
      and (a.is_public = true or public.can_view_org(a.organization_id))
  )
);

drop policy if exists "photos_insert_manage_org" on public.photos;
create policy "photos_insert_manage_org"
on public.photos
for insert
to authenticated
with check (
  uploaded_by = public.current_uid()
  and exists (
    select 1
    from public.albums a
    where a.id = photos.album_id
      and public.can_manage_org(a.organization_id)
  )
);

drop policy if exists "photos_update_manage_org" on public.photos;
create policy "photos_update_manage_org"
on public.photos
for update
to authenticated
using (
  exists (
    select 1
    from public.albums a
    where a.id = photos.album_id
      and public.can_manage_org(a.organization_id)
  )
)
with check (
  exists (
    select 1
    from public.albums a
    where a.id = photos.album_id
      and public.can_manage_org(a.organization_id)
  )
);

drop policy if exists "photos_delete_manage_org" on public.photos;
create policy "photos_delete_manage_org"
on public.photos
for delete
to authenticated
using (
  exists (
    select 1
    from public.albums a
    where a.id = photos.album_id
      and public.can_manage_org(a.organization_id)
  )
);

drop policy if exists "embeddings_select_admin_only" on public.face_embeddings;
create policy "embeddings_select_admin_only"
on public.face_embeddings
for select
to authenticated
using (
  exists (
    select 1
    from public.photos p
    join public.albums a on a.id = p.album_id
    where p.id = face_embeddings.photo_id
      and public.can_manage_org(a.organization_id)
  )
);

drop policy if exists "embeddings_insert_admin_only" on public.face_embeddings;
create policy "embeddings_insert_admin_only"
on public.face_embeddings
for insert
to authenticated
with check (
  exists (
    select 1
    from public.photos p
    join public.albums a on a.id = p.album_id
    where p.id = face_embeddings.photo_id
      and public.can_manage_org(a.organization_id)
  )
);

drop policy if exists "embeddings_update_admin_only" on public.face_embeddings;
create policy "embeddings_update_admin_only"
on public.face_embeddings
for update
to authenticated
using (
  exists (
    select 1
    from public.photos p
    join public.albums a on a.id = p.album_id
    where p.id = face_embeddings.photo_id
      and public.can_manage_org(a.organization_id)
  )
)
with check (
  exists (
    select 1
    from public.photos p
    join public.albums a on a.id = p.album_id
    where p.id = face_embeddings.photo_id
      and public.can_manage_org(a.organization_id)
  )
);

drop policy if exists "embeddings_delete_admin_only" on public.face_embeddings;
create policy "embeddings_delete_admin_only"
on public.face_embeddings
for delete
to authenticated
using (
  exists (
    select 1
    from public.photos p
    join public.albums a on a.id = p.album_id
    where p.id = face_embeddings.photo_id
      and public.can_manage_org(a.organization_id)
  )
);

-- Storage bucket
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

-- Storage object RLS
drop policy if exists "unipixel_album_public_read" on storage.objects;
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

drop policy if exists "unipixel_album_insert_manage_org" on storage.objects;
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

drop policy if exists "unipixel_album_update_manage_org" on storage.objects;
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

drop policy if exists "unipixel_album_delete_manage_org" on storage.objects;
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
