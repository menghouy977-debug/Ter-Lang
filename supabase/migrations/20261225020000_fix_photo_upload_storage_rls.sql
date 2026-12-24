do $$
begin
  if not exists (
    select 1
    from storage.buckets
    where id = 'memories'
      and public = false
  ) then
    raise exception 'The memories bucket must exist and remain private.';
  end if;
end
$$;

update storage.buckets
set
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']::text[]
where id = 'memories'
  and public = false;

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
      and exists (
        select 1
        from public.memory_photos as photo
        where photo.storage_path = storage.objects.name
          and photo.created_by = (select auth.uid())
          and photo.status = 'pending'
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
      and exists (
        select 1
        from public.memory_photos as photo
        where photo.storage_path = storage.objects.name
          and photo.created_by = (select auth.uid())
          and photo.status = 'pending'
      )
    )
  )
  with check (
    bucket_id <> 'memories'
    or (
      (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
      and exists (
        select 1
        from public.memory_photos as photo
        where photo.storage_path = storage.objects.name
          and photo.created_by = (select auth.uid())
          and photo.status = 'pending'
      )
    )
  );
