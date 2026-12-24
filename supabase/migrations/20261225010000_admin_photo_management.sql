do $$
begin
  if not exists (
    select 1
    from storage.buckets
    where id = 'memories'
      and public = false
  ) then
    raise exception 'The memories bucket must already exist and remain private.';
  end if;
end
$$;

create table if not exists public.memory_photos (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  title text not null check (char_length(btrim(title)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  memory_date date,
  category text not null check (category in ('trip', 'graduation', 'future', 'other')),
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size bigint not null check (file_size between 1 and 10485760),
  status text not null default 'pending' check (status in ('pending', 'ready')),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint memory_photos_storage_path_matches_id
    check (storage_path ~ ('^admin/' || id::text || '\.(jpg|png|webp)$'))
);

create index if not exists memory_photos_public_gallery_idx
  on public.memory_photos (visibility, status, memory_date desc);

create index if not exists memory_photos_admin_listing_idx
  on public.memory_photos (created_at desc);

alter table public.memory_photos enable row level security;

revoke all on table public.memory_photos from public, anon, authenticated;
grant select, insert, update, delete on table public.memory_photos to authenticated;
grant select on table public.memory_photos to service_role;

drop policy if exists our_memories_admin_photo_metadata
  on public.memory_photos;
create policy our_memories_admin_photo_metadata
  on public.memory_photos
  as permissive
  for all
  to authenticated
  using (
    (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
    and created_by = (select auth.uid())
  )
  with check (
    (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
    and created_by = (select auth.uid())
  );

drop policy if exists our_memories_private_bucket_admin_gate
  on storage.objects;
create policy our_memories_private_bucket_admin_gate
  on storage.objects
  as restrictive
  for all
  to public
  using (
    bucket_id <> 'memories'
    or (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
  )
  with check (
    bucket_id <> 'memories'
    or (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
  );

drop policy if exists our_memories_admin_storage_access
  on storage.objects;
create policy our_memories_admin_storage_access
  on storage.objects
  as permissive
  for all
  to authenticated
  using (
    bucket_id = 'memories'
    and (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
  )
  with check (
    bucket_id = 'memories'
    and (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
  );

drop policy if exists our_memories_pending_upload_validation
  on storage.objects;
create policy our_memories_pending_upload_validation
  on storage.objects
  as restrictive
  for insert
  to public
  with check (
    bucket_id <> 'memories'
    or (
      (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
      and case
        when metadata->>'size' ~ '^[0-9]+$'
          then (metadata->>'size')::bigint between 1 and 10485760
        else false
      end
      and exists (
        select 1
        from public.memory_photos as photo
        where photo.storage_path = storage.objects.name
          and photo.created_by = (select auth.uid())
          and photo.status = 'pending'
          and photo.file_size::text = storage.objects.metadata->>'size'
          and coalesce(storage.objects.metadata->>'mimetype', photo.content_type) =
            photo.content_type
      )
    )
  );

drop policy if exists our_memories_pending_update_validation
  on storage.objects;
create policy our_memories_pending_update_validation
  on storage.objects
  as restrictive
  for update
  to public
  using (
    bucket_id <> 'memories'
    or (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
  )
  with check (
    bucket_id <> 'memories'
    or (
      (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
      and case
        when metadata->>'size' ~ '^[0-9]+$'
          then (metadata->>'size')::bigint between 1 and 10485760
        else false
      end
      and exists (
        select 1
        from public.memory_photos as photo
        where photo.storage_path = storage.objects.name
          and photo.created_by = (select auth.uid())
          and photo.status = 'pending'
          and photo.file_size::text = storage.objects.metadata->>'size'
          and coalesce(storage.objects.metadata->>'mimetype', photo.content_type) =
            photo.content_type
      )
    )
  );
