-- Anonymous aggregate analytics. No IP, raw user agent, identifier, URL or visit record is stored.
begin;
create table if not exists public.site_analytics_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  started_at timestamptz not null default now()
);
insert into public.site_analytics_settings (singleton) values (true) on conflict do nothing;
create table if not exists public.site_analytics_daily (
  day date not null,
  device text not null check (device in ('iphone','android-phone','ipad','android-tablet','windows','mac','linux','other')),
  visits bigint not null default 0 check (visits >= 0),
  page_views bigint not null default 0 check (page_views >= visits),
  primary key (day, device)
);
alter table public.site_analytics_settings enable row level security;
alter table public.site_analytics_daily enable row level security;
revoke all on table public.site_analytics_settings, public.site_analytics_daily from public, anon, authenticated;
grant select, insert, update on table public.site_analytics_settings, public.site_analytics_daily to service_role;

create or replace function public.record_site_analytics(p_device text, p_visit boolean)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_device is null or p_device not in ('iphone','android-phone','ipad','android-tablet','windows','mac','linux','other') or p_visit is null then
    return false;
  end if;
  if not exists (select 1 from public.site_analytics_settings where singleton and enabled) then
    return false;
  end if;
  insert into public.site_analytics_daily(day,device,visits,page_views)
    values ((now() at time zone 'Asia/Phnom_Penh')::date,p_device,p_visit::int,1)
    on conflict (day,device) do update set
      visits = public.site_analytics_daily.visits + excluded.visits,
      page_views = public.site_analytics_daily.page_views + 1
      where public.site_analytics_daily.page_views < 100000;
  return found;
end;
$$;

create or replace function public.site_analytics_summary(p_days integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
 with clock as (select (now() at time zone 'Asia/Phnom_Penh')::date as today),
 chosen as (
   select d.* from public.site_analytics_daily d, clock
   where p_days=0 or d.day >= today - (case when p_days=7 then 6 else 29 end)
 ),
 daily as (
   select series::date as day, coalesce(sum(d.visits),0) as visits, coalesce(sum(d.page_views),0) as page_views
   from clock cross join lateral generate_series(today - (case when p_days=7 then 6 else 29 end),today,interval '1 day') series
   left join public.site_analytics_daily d on d.day=series::date
   group by series
 ),
 devices as (select device,sum(visits) as visits,sum(page_views) as page_views from chosen group by device)
 select jsonb_build_object(
   'enabled',s.enabled,'since',s.started_at,
   'visits',coalesce((select sum(visits) from chosen),0),
   'pageViews',coalesce((select sum(page_views) from chosen),0),
   'todayVisits',coalesce((select sum(visits) from public.site_analytics_daily,clock where day=today),0),
   'todayViews',coalesce((select sum(page_views) from public.site_analytics_daily,clock where day=today),0),
   'devices',coalesce((select jsonb_agg(jsonb_build_object('device',device,'visits',visits,'pageViews',page_views) order by page_views desc,device) from devices),'[]'::jsonb),
   'daily',coalesce((select jsonb_agg(jsonb_build_object('day',day,'visits',visits,'pageViews',page_views) order by day) from daily),'[]'::jsonb)
 ) from public.site_analytics_settings s where singleton;
$$;

create or replace function public.set_site_analytics_enabled(p_enabled boolean)
returns boolean language sql security invoker set search_path = '' as $$
 update public.site_analytics_settings set enabled=p_enabled where singleton returning enabled;
$$;
revoke all on function public.record_site_analytics(text,boolean), public.site_analytics_summary(integer), public.set_site_analytics_enabled(boolean) from public, anon, authenticated;
grant execute on function public.record_site_analytics(text,boolean), public.site_analytics_summary(integer), public.set_site_analytics_enabled(boolean) to service_role;
commit;
