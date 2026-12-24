create table if not exists public.memory_album_covers (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.memory_albums(id) on delete cascade,
  storage_path text not null unique,
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size bigint not null check (file_size between 1 and 10485760),
  status text not null default 'pending' check (status in ('pending', 'ready')),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint memory_album_covers_storage_path_matches_id
    check (storage_path ~ ('^admin/covers/' || id::text || '\.(jpg|png|webp)$'))
);

alter table public.memory_albums
  add column if not exists cover_upload_id uuid
  references public.memory_album_covers(id) on delete set null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'memory_albums_one_cover_source'
      and conrelid = 'public.memory_albums'::regclass
  ) then
    alter table public.memory_albums
      add constraint memory_albums_one_cover_source
      check (not (cover_photo_id is not null and cover_upload_id is not null));
  end if;
end
$$;

create index if not exists memory_album_covers_album_status_idx
  on public.memory_album_covers (album_id, status);

alter table public.memory_album_covers enable row level security;

revoke all on table public.memory_album_covers from public, anon, authenticated;
grant select, insert, update, delete on table public.memory_album_covers to authenticated;
grant select on table public.memory_album_covers to service_role;

drop policy if exists our_memories_admin_album_cover_access
  on public.memory_album_covers;
create policy our_memories_admin_album_cover_access
  on public.memory_album_covers
  as permissive
  for all
  to authenticated
  using (
    (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
    and created_by = (select auth.uid())
    and exists (
      select 1
      from public.memory_albums as album
      where album.id = memory_album_covers.album_id
    )
  )
  with check (
    (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
    and created_by = (select auth.uid())
    and exists (
      select 1
      from public.memory_albums as album
      where album.id = memory_album_covers.album_id
    )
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
      and (
        exists (
          select 1
          from public.memory_photos as photo
          where photo.storage_path = storage.objects.name
            and photo.created_by = (select auth.uid())
            and photo.status = 'pending'
        )
        or exists (
          select 1
          from public.memory_album_covers as cover
          where cover.storage_path = storage.objects.name
            and cover.created_by = (select auth.uid())
            and cover.status = 'pending'
        )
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
    or (
      (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
      and (
        exists (
          select 1
          from public.memory_photos as photo
          where photo.storage_path = storage.objects.name
            and photo.created_by = (select auth.uid())
            and photo.status = 'pending'
        )
        or exists (
          select 1
          from public.memory_album_covers as cover
          where cover.storage_path = storage.objects.name
            and cover.created_by = (select auth.uid())
            and cover.status = 'pending'
        )
      )
    )
  )
  with check (
    bucket_id <> 'memories'
    or (
      (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
      and (
        exists (
          select 1
          from public.memory_photos as photo
          where photo.storage_path = storage.objects.name
            and photo.created_by = (select auth.uid())
            and photo.status = 'pending'
        )
        or exists (
          select 1
          from public.memory_album_covers as cover
          where cover.storage_path = storage.objects.name
            and cover.created_by = (select auth.uid())
            and cover.status = 'pending'
        )
      )
    )
  );
