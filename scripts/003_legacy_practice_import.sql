begin;
create table if not exists public.legacy_practice_imports (
  user_id uuid not null references auth.users(id) on delete cascade,
  year integer not null,
  month integer not null,
  legacy_id text not null,
  primary key(user_id,year,month,legacy_id)
);
alter table public.legacy_practice_imports enable row level security;
revoke all on public.legacy_practice_imports from anon, authenticated;

create or replace function public.import_legacy_practices(p_year integer,p_month integer,p_items jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  item jsonb;
  day jsonb;
  new_id uuid;
  imported integer := 0;
  inserted integer;
begin
  if uid is null then raise exception 'Sign in required'; end if;
  if p_year is null or p_year not between 1900 and 2200 or p_month is null or p_month not between 1 and 12 then raise exception 'Invalid month'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)>500 then raise exception 'Invalid practices'; end if;
  for item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(item->'id') is distinct from 'string' or length(item->>'id') not between 1 and 200
       or jsonb_typeof(item->'text') is distinct from 'string' or length(btrim(item->>'text')) not between 1 and 10000
       or jsonb_typeof(item->'isPaused') is distinct from 'boolean'
       or jsonb_typeof(item->'completedDays') is distinct from 'array'
       or jsonb_array_length(item->'completedDays')>5000 then raise exception 'Invalid practice entry'; end if;
    insert into public.legacy_practice_imports values(uid,p_year,p_month,item->>'id') on conflict do nothing;
    get diagnostics inserted = row_count;
    if inserted=0 then continue; end if;
    insert into public.practices(user_id,year,month,name,is_paused)
      values(uid,p_year,p_month,item->>'text',(item->>'isPaused')::boolean) returning id into new_id;
    for day in select value from jsonb_array_elements(item->'completedDays') loop
      if jsonb_typeof(day) is distinct from 'string' or (day #>> '{}') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Invalid completion date'; end if;
      insert into public.practice_completions(practice_id,user_id,completed_date)
        values(new_id,uid,(day #>> '{}')::date) on conflict(practice_id,completed_date) do nothing;
    end loop;
    imported := imported+1;
  end loop;
  return imported;
end;
$$;
revoke all on function public.import_legacy_practices(integer,integer,jsonb) from public, anon;
grant execute on function public.import_legacy_practices(integer,integer,jsonb) to authenticated;
commit;
