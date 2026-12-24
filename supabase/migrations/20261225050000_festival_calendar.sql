create table if not exists public.festival_calendar_events (
  id uuid primary key default gen_random_uuid(),
  festival_id text not null check (festival_id in (
    'khmer-new-year',
    'pchum-ben',
    'visak-bochea',
    'meak-bochea',
    'water-festival',
    'royal-ploughing-ceremony',
    'valentines-day',
    'halloween',
    'christmas',
    'international-new-year'
  )),
  name_en text not null check (char_length(btrim(name_en)) between 1 and 120),
  name_km text not null check (char_length(btrim(name_km)) between 1 and 120),
  start_date date,
  end_date date,
  applicable_year integer not null check (applicable_year between 2000 and 2200),
  source_url text check (source_url is null or source_url ~ '^https://[^[:space:]]+$'),
  verification_status text not null default 'awaiting_confirmation'
    check (verification_status in ('awaiting_confirmation', 'verified')),
  last_verified_at timestamptz,
  theme_id text not null check (theme_id in (
    'khmer-new-year',
    'pchum-ben',
    'visak-bochea',
    'meak-bochea',
    'water-festival',
    'royal-ploughing-ceremony',
    'valentines-day',
    'halloween',
    'christmas',
    'international-new-year'
  )),
  priority integer not null default 50 check (priority between 0 and 1000),
  enabled boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (festival_id, applicable_year),
  check (theme_id = festival_id),
  check (
    (start_date is null and end_date is null)
    or (
      start_date is not null
      and end_date is not null
      and end_date >= start_date
      and extract(year from start_date)::integer = applicable_year
      and extract(year from end_date)::integer = applicable_year
    )
  ),
  check (
    not (verification_status = 'verified' and enabled)
    or (
      start_date is not null
      and source_url is not null
      and last_verified_at is not null
    )
  )
);

create index if not exists festival_calendar_public_year_idx
  on public.festival_calendar_events (applicable_year, enabled, priority desc);

alter table public.festival_calendar_events enable row level security;

revoke all on table public.festival_calendar_events from public, anon, authenticated;
grant select on table public.festival_calendar_events to anon, authenticated;
grant insert, update, delete on table public.festival_calendar_events to authenticated;

drop policy if exists festival_calendar_public_verified_read
  on public.festival_calendar_events;
create policy festival_calendar_public_verified_read
  on public.festival_calendar_events
  for select
  to anon, authenticated
  using (verification_status = 'verified');

drop policy if exists festival_calendar_authorized_admin_manage
  on public.festival_calendar_events;
create policy festival_calendar_authorized_admin_manage
  on public.festival_calendar_events
  for all
  to authenticated
  using ((select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid)
  with check (
    (select auth.uid()) = 'fd440c92-703d-4da5-8c0b-9dfd30ccd440'::uuid
    and created_by = (select auth.uid())
  );
