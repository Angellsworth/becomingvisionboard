-- Review and apply explicitly. No existing tables or records changed.
begin;
create function public.becoming_valid_rhythm(p jsonb)
returns boolean language plpgsql immutable set search_path='' as $$
declare d jsonb; k text; v jsonb;
begin
 if p is null or jsonb_typeof(p)<>'array' then return false; end if;
 if jsonb_array_length(p)<>7 then return false; end if;
 for d in select value from jsonb_array_elements(p) loop
  if jsonb_typeof(d)<>'object' then return false; end if;
  if (select count(*) from jsonb_object_keys(d))<>6 then return false; end if;
  foreach k in array array['sleep','work','care','transitions','recovery','intentions'] loop
   v:=d->k;
   if v is null or jsonb_typeof(v)<>'number' then return false; end if;
   if v::text !~ '^[0-9]{1,4}$' then return false; end if;
   if (v::text)::integer>1440 then return false; end if;
  end loop;
 end loop;
 return true;
end; $$;
create table public.becoming_weekly_rhythm(
 user_id uuid primary key references auth.users(id) on delete cascade,
 week jsonb not null check(public.becoming_valid_rhythm(week)),
 configured boolean not null,
 flexibility_minutes integer not null check(flexibility_minutes between 0 and 1440),
 revision uuid not null default gen_random_uuid()
);
alter table public.becoming_weekly_rhythm enable row level security;
revoke all on public.becoming_weekly_rhythm from public,anon,authenticated;
grant select on public.becoming_weekly_rhythm to authenticated;
create policy "Read own weekly rhythm" on public.becoming_weekly_rhythm for select to authenticated using(user_id=(select auth.uid()));
create function public.becoming_save_weekly_rhythm(p_week jsonb,p_configured boolean,p_floor integer,p_revision uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); next_revision uuid;
begin
 if uid is null then raise exception 'Sign in required'; end if;
 if p_revision is null then
  insert into public.becoming_weekly_rhythm(user_id,week,configured,flexibility_minutes)
  values(uid,p_week,p_configured,p_floor) on conflict(user_id) do nothing returning revision into next_revision;
 else
  update public.becoming_weekly_rhythm set week=p_week,configured=p_configured,flexibility_minutes=p_floor,revision=gen_random_uuid()
  where user_id=uid and revision=p_revision returning revision into next_revision;
 end if;
 return next_revision;
end; $$;
revoke all on function public.becoming_save_weekly_rhythm(jsonb,boolean,integer,uuid) from public,anon,authenticated;
grant execute on function public.becoming_save_weekly_rhythm(jsonb,boolean,integer,uuid) to authenticated;
commit;
