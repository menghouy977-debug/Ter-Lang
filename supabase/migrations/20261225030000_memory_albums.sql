create table if not exists public.memory_albums (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 2000),
  cover_photo_id uuid references public.memory_photos(id) on delete set null,
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.memory_photos
  add column if not exists album_id uuid
  references public.memory_albums(id) on delete restrict;

insert into public.memory_albums (name, slug, description, visibility, sort_order)
values
  ('Trips', 'trips', '', 'public', 0),
  ('Graduation', 'graduation', '', 'public', 1),
  ('Our Future', 'our-future', '', 'public', 2),
  ('Other Memories', 'other-memories', '', 'public', 3)
on conflict (slug) do nothing;

update public.memory_photos as photo
set album_id = album.id
from public.memory_albums as album
where photo.album_id is null
  and album.slug = case photo.category
    when 'trip' then 'trips'
    when 'graduation' then 'graduation'
    when 'future' then 'our-future'
    else 'other-memories'
  end;

alter table public.memory_photos
  alter column album_id set not null;

create index if not exists memory_albums_public_order_idx
  on public.memory_albums (visibility, sort_order, created_at);

create index if not exists memory_photos_album_gallery_idx
  on public.memory_photos (album_id, visibility, status, memory_date desc);

alter table public.memory_albums enable row level security;

revoke all on table public.memory_albums from public, anon, authenticated;
grant select, insert, update, delete on table public.memory_albums to authenticated;
grant select on table public.memory_albums to service_role;

drop policy if exists our_memories_admin_album_access
  on public.memory_albums;
create policy our_memories_admin_album_access
  on public.memory_albums
  as permissive
  for all
  to authenticated
  using ((select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid)
  with check ((select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid);

create or replace function public.admin_reorder_memory_albums(album_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  visible_count integer;
begin
  if (select auth.uid()) is distinct from 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid then
    raise exception 'Only the authorized administrator may reorder albums.'
      using errcode = '42501';
  end if;

  if album_ids is null then
    raise exception 'The album order cannot be empty or null.'
      using errcode = '22023';
  end if;

  if cardinality(album_ids) <> (
    select count(*) from public.memory_albums
  ) or cardinality(album_ids) <> (
    select count(distinct album_id) from unnest(album_ids) as items(album_id)
  ) then
    raise exception 'The album order must include each album exactly once.'
      using errcode = '22023';
  end if;

  select count(*) into visible_count
  from public.memory_albums
  where id = any(album_ids);

  if visible_count <> cardinality(album_ids) then
    raise exception 'The album order contains an unknown album.'
      using errcode = '22023';
  end if;

  update public.memory_albums as album
  set sort_order = ordered.ordinality - 1,
      updated_at = now()
  from unnest(album_ids) with ordinality as ordered(id, ordinality)
  where album.id = ordered.id;
end;
$$;

revoke all on function public.admin_reorder_memory_albums(uuid[]) from public, anon;
grant execute on function public.admin_reorder_memory_albums(uuid[]) to authenticated;
